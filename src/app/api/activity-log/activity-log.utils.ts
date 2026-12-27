import { isValidDateString } from "@/app/api/loans/loans.utils";
import { supabaseAdmin } from "@/lib/supabase";
import { escapeLike, likeOrPattern, plateOrFilter, plateSpellings } from "@/lib/escapeLike";
import { logger } from "@/lib/logger";

/** The action verbs each filter choice covers. */
export const ACTION_KINDS = {
  create: ["CREATE_", "UPLOAD_"],
  update: ["UPDATE_", "SET_", "COMPLETE_", "MARK_"],
  delete: ["DELETE_", "REVERSE_", "UNSETTLE_", "PURGE_"],
} as const;

/** The part of the work each area covers, by the start of the table an entry is about. */
export const LOG_AREAS = {
  trips: ["trip_bookings", "external_trips"],
  vehicles: ["vehicle"],
  repairs: ["diesel", "repair", "part_options", "technician", "specialization", "vendor"],
  drivers: ["drivers"],
  attendance: ["driver_attendance", "driver_shift"],
  money: ["driver_salar", "driver_pay", "driver_trip", "loan", "lender", "funding", "client", "entities", "bank", "attachments"],
  signins: ["auth.", "driver_login"],
  settings: ["system_settings", "lookup", "activity_log"],
} as const;

export interface LogFilters {
  person: string;
  /** Who did it, or the vehicle, driver or client it was done to. */
  search?: string;
  area?: keyof typeof LOG_AREAS | null;
  kind: keyof typeof ACTION_KINDS | null;
  /** YYYY-MM-DD, India days, both inclusive. */
  from: string | null;
  to: string | null;
}

/** The filters on a request. A value that makes no sense is ignored. */
export function readLogFilters(params: URLSearchParams): LogFilters {
  const kind = params.get("kind") ?? "";
  const area = params.get("area") ?? "";
  const day = (value: string | null) => (isValidDateString(value) ? value : null);
  return {
    person: (params.get("person") ?? "").trim().slice(0, 100),
    search: (params.get("search") ?? "").trim().slice(0, 100),
    area: Object.hasOwn(LOG_AREAS, area) ? (area as LogFilters["area"]) : null,
    kind: kind in ACTION_KINDS ? (kind as LogFilters["kind"]) : null,
    from: day(params.get("from")),
    to: day(params.get("to")),
  };
}

/** Enough to cover any real search, without building an endless filter. */
const MOST_MATCHES = 100;

/**
 * The conditions that find an entry by the vehicle, driver or client it is
 * about. Many entries keep only an id, so the names are looked up first.
 */
export async function findSubjects(search: string): Promise<string[]> {
  const byName = await Promise.all(
    NAMED.map(async ({ table, column, key }) => {
      const query = supabaseAdmin.from(table).select("id");
      const { data, error } = await (table === "vehicles"
        ? query.or(plateOrFilter(column, search)).limit(MOST_MATCHES)
        : query.ilike(column, `%${escapeLike(search)}%`).limit(MOST_MATCHES));
      if (error) throw error;
      const ids = ((data ?? []) as { id: number }[]).map((row) => row.id);
      if (ids.length === 0) return [];
      const list = ids.join(",");
      return [`details->>${key}.in.(${list})`, `and(table_name.eq.${table},record_id.in.(${list}))`];
    }),
  );
  // A deleted record is only known by the name kept in the entry itself.
  const kept = ["vehicle_number", "name", "driver_name", "label", "targetEmail"].flatMap((key) =>
    (key === "vehicle_number" ? plateSpellings(search) : [search]).map((text) => `details->>${key}.ilike.${likeOrPattern(text)}`),
  );
  return [...kept, ...byName.flat()];
}

/** The same conditions for the count and for the page of rows. */
export function applyLogFilters<Q>(query: Q, filters: LogFilters, subjects: string[] = []): Q {
  /* eslint-disable @typescript-eslint/no-explicit-any */
  let q = query as any;
  if (filters.person) {
    const pattern = likeOrPattern(filters.person);
    q = q.or(`user_display_name.ilike.${pattern},user_email.ilike.${pattern}`);
  }
  if (filters.search) {
    const pattern = likeOrPattern(filters.search);
    q = q.or([`user_display_name.ilike.${pattern}`, `user_email.ilike.${pattern}`, ...subjects].join(","));
  }
  if (filters.area) {
    q = q.or(LOG_AREAS[filters.area].map((start) => `table_name.like.${start.replace(/_/g, "\\_")}%`).join(","));
  }
  if (filters.kind) {
    q = q.or(ACTION_KINDS[filters.kind].map((verb) => `action.like.${verb.replace("_", "\\_")}%`).join(","));
  }
  if (filters.from) q = q.gte("created_at", `${filters.from}T00:00:00+05:30`);
  if (filters.to) q = q.lte("created_at", `${filters.to}T23:59:59.999+05:30`);
  return q as Q;
}

interface LogRow {
  table_name?: string | null;
  record_id?: number | null;
  details?: Record<string, unknown> | null;
}

/** Records an entry can be named after: the table, its name column, and the detail key that points at it. */
const NAMED = [
  { table: "drivers", column: "name", key: "driver_id" },
  { table: "vehicles", column: "vehicle_number", key: "vehicle_id" },
  { table: "clients", column: "name", key: "client_id" },
] as const;

/** Which record of a nameable table an entry is about, if any. */
function pointsAt(row: LogRow): { table: string; id: number } | null {
  for (const { table, key } of NAMED) {
    const id = Number(row.details?.[key]);
    if (Number.isInteger(id) && id > 0) return { table, id };
  }
  const own = NAMED.find((n) => n.table === row.table_name);
  return own && row.record_id ? { table: own.table, id: row.record_id } : null;
}

/**
 * Adds `subject_name` ("Ramesh Kumar" rather than "Driver #107") to the rows
 * that point at a driver, vehicle or client. The log stores only ids, so names
 * are read now; a record since deleted, or a failed read, just stays unnamed.
 */
export async function withSubjectNames<T extends LogRow>(rows: T[]): Promise<(T & { subject_name?: string })[]> {
  const targets = rows.map(pointsAt);
  const names = new Map<string, string>();
  await Promise.all(
    NAMED.map(async ({ table, column }) => {
      const ids = [...new Set(targets.filter((t) => t?.table === table).map((t) => t!.id))];
      if (ids.length === 0) return;
      try {
        const { data, error } = await supabaseAdmin.from(table).select(`id, ${column}`).in("id", ids);
        if (error) throw error;
        for (const found of (data ?? []) as unknown as Record<string, unknown>[]) {
          names.set(`${table}:${found.id}`, String(found[column] ?? ""));
        }
      } catch (error) {
        logger.error("Could not name activity log subjects", { table, error: String(error) });
      }
    }),
  );
  return rows.map((row, i) => {
    const target = targets[i];
    const name = target ? names.get(`${target.table}:${target.id}`) : undefined;
    return name ? { ...row, subject_name: name } : row;
  });
}
