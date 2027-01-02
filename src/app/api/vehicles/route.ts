import * as Sentry from "@sentry/nextjs";
import { logger } from "@/lib/logger";
import { after } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { requireAdminAuth, requireStrictAdminAuth, requireUserAuth } from "@/lib/auth";
import { logActivity } from "@/lib/activityLog";
import { plateText } from "@ui/utils/spacedPlate";
import { changedWords } from "./changed-words.utils";
import { notifyRoles } from "@/lib/notifications";
import { apiSuccess, apiError, handleApiError, serverError, readJsonObject } from "@/lib/apiResponse";
import { VEHICLE_STATUSES } from "@/components/vehiclesPage/vehiclesPage.types";
import { computeExpiryStatus, getStatusDates, EXPIRY_STATUSES, type ExpiryStatus } from "@/utils/expiryStatus";
import { plateOrFilter, plateSpellings } from "@/lib/escapeLike";
import { isAdmin } from "@/lib/routePermissions";
import { isValidDateString, parseId } from "@/app/api/loans/loans.utils";
import {
  PAPER_DATE_FIELDS,
  changesOnlyPaperDates,
  DEFAULT_PAGE_SIZE,
  FUTURE_SERVICE_DATE_MESSAGE,
  isFutureServiceDate,
  MAX_VEHICLES,
  parseWholeNumber,
  validateVehicleChoices,
  validateVehicleNumbers,
  validateVehicleText,
  VEHICLE_SUMMARY_COLUMNS,
} from "./vehicles.utils";
import { DATED_PAPERS, type PaperInfo } from "@/lib/datedPapers";
import { FIRST_DATED_PAPERS, isMissingPaperDates, paperDatesNotReady } from "./paper-dates.utils";

/** Allowed columns for vehicle insert/update — prevents mass assignment */
const ALLOWED_VEHICLE_FIELDS = [
  "vehicle_number",
  "vehicle_type",
  "seating_capacity",
  "company",
  "model",
  "status",
  "last_service_date",
  "expected_kml",
  "tank_capacity",
  "fuel_type",
  "truck_type",
  "container_length",
  "axle_type",
  "container_body_type",
  "owner_type",
  "owner_name",
  "owner_entity_id",
  ...PAPER_DATE_FIELDS,
] as const;

const SEATING_CAPACITY_VEHICLE_TYPES = ["CAR", "BUS", "TEMPO_TRAVELLER"] as const;
const VALID_FUEL_TYPES = ["DIESEL", "PETROL", "CNG", "LPG", "ELECTRIC", "HYBRID", "LNG"] as const;
const VALID_OWNER_TYPES = ["OWN", "EXTERNAL"] as const;

/** A whole row; only the paper dates are read here. */
type VehicleRow = Record<string, unknown> & Partial<Record<PaperInfo["end"], string | null>>;

/** Rejects a status the vehicle_status column would refuse with a raw 500. */
function validateStatus(body: Record<string, unknown>): Response | null {
  const value = body.status;
  if (value === null || value === undefined || value === "") return null;
  if (!(VEHICLE_STATUSES as readonly string[]).includes(String(value))) {
    return apiError(`Invalid status. Allowed values: ${VEHICLE_STATUSES.join(", ")}`, 400);
  }
  return null;
}

/**
 * Owner fields are optional at the API level so older mobile builds and
 * legacy vehicle rows (NULL owner columns) keep working; the web/mobile forms
 * enforce them as required.
 *
 * Owners live in `entities` now (sql/28_add_entities.sql). The real link is
 * owner_entity_id — owner_name / owner_type remain only as mirrors kept in
 * step by the trg_vehicles_owner_mirror trigger, so callers may keep sending
 * a name (the mobile app does) and we resolve it to the id here. Setting
 * owner_type from the entity means the pair can never be persisted
 * inconsistently. Returns an error response or null, normalizing
 * body.owner_entity_id / owner_name / owner_type in place.
 */
async function validateOwnerFields(body: Record<string, unknown>): Promise<Response | null> {
  const hasEntityId = body.owner_entity_id !== undefined && body.owner_entity_id !== null;
  const hasName = body.owner_name !== undefined && body.owner_name !== null;

  if (hasEntityId || hasName) {
    let ownerName = "";
    if (hasName) {
      ownerName = String(body.owner_name).trim();
      if (ownerName === "" && !hasEntityId) {
        return apiError("Owner Name cannot be empty", 400);
      }
    }

    // Prefer the id when supplied; fall back to a name lookup for callers that
    // only know the name (older mobile builds, the legacy owner dropdowns).
    // parseId, not Number(): 1.5 and "" used to pass and reach the query.
    const entityId = hasEntityId ? parseId(body.owner_entity_id) : null;
    if (hasEntityId && entityId === null) {
      return apiError("Invalid owner", 400);
    }
    let ownerQuery = supabaseAdmin.from("entities").select("id, name, relationship");
    if (entityId !== null) {
      ownerQuery = ownerQuery.eq("id", entityId);
    } else {
      ownerQuery = ownerQuery.eq("name", ownerName);
    }

    const { data: owner, error } = await ownerQuery.maybeSingle();
    if (error) {
      return serverError(error);
    }
    if (!owner) {
      return apiError("Unknown Owner — add the owner first", 400);
    }

    const derivedOwnerType = owner.relationship === "INTERNAL" ? "OWN" : "EXTERNAL";
    if (body.owner_type != null && body.owner_type !== derivedOwnerType) {
      return apiError("Owner Type does not match the selected owner", 400);
    }

    body.owner_entity_id = owner.id;
    body.owner_name = owner.name;
    body.owner_type = derivedOwnerType;
  } else if (
    body.owner_type != null &&
    !(VALID_OWNER_TYPES as readonly string[]).includes(String(body.owner_type))
  ) {
    return apiError(`Invalid owner type. Allowed values: ${VALID_OWNER_TYPES.join(", ")}`, 400);
  }
  return null;
}

/**
 * Validates that each start/end document date pair is a well-formed date
 * and that end >= start when both are supplied. Returns an error response
 * or null.
 */
function validateDocumentDates(body: Record<string, unknown>): Response | null {

  for (const { start: startKey, end: endKey, name: label } of DATED_PAPERS) {
    const startValue = body[startKey];
    const endValue = body[endKey];

    for (const [key, value] of [[startKey, startValue], [endKey, endValue]] as const) {
      if (value === null || value === undefined || value === "") continue;
      const parsed = new Date(String(value));
      // A half-typed year ("0002-11-16") parses fine but is never a real date.
      if (
        isNaN(parsed.getTime()) ||
        // JavaScript reads "2027-02-31" as 3 March; the database refuses it. A time after the date is allowed.
        !isValidDateString(String(value).slice(0, 10)) ||
        parsed.getUTCFullYear() < 1900 ||
        parsed.getUTCFullYear() > 2100
      ) {
        return apiError(`Invalid date for ${key}`, 400);
      }
    }

    if (
      startValue !== null && startValue !== undefined && startValue !== "" &&
      endValue !== null && endValue !== undefined && endValue !== ""
    ) {
      if (new Date(String(endValue)).getTime() < new Date(String(startValue)).getTime()) {
        return apiError(`${label} end date must be on or after the start date`, 400);
      }
    }
  }

  return null;
}

/**
 * The document dialog saves one date at a time, so the pair check in
 * validateDocumentDates never sees both. When a request carries only one of a
 * start/end pair, compare it with the one already stored.
 */
async function validateDateOrderAgainstStored(
  body: Record<string, unknown>,
  vehicleId: number,
): Promise<Response | null> {
  const has = (v: unknown) => v !== null && v !== undefined && v !== "";

  for (const { start: startKey, end: endKey, name: label } of DATED_PAPERS) {
    const hasStart = startKey in body;
    const hasEnd = endKey in body;
    if (hasStart === hasEnd) continue; // neither, or both (already compared)
    const sentKey = hasStart ? startKey : endKey;
    if (!has(body[sentKey])) continue; // clearing a date can't break the order

    const otherKey = hasStart ? endKey : startKey;
    const { data, error } = await supabaseAdmin
      .from("vehicles")
      .select(otherKey)
      .eq("id", vehicleId)
      .maybeSingle();
    if (isMissingPaperDates(error)) return paperDatesNotReady();
    if (error) return serverError(error);
    const other = (data as Record<string, unknown> | null)?.[otherKey];
    if (!has(other)) continue;

    const start = new Date(String(hasStart ? body[startKey] : other)).getTime();
    const end = new Date(String(hasStart ? other : body[endKey])).getTime();
    if (end < start) {
      return apiError(`${label} end date must be on or after the start date`, 400);
    }
  }
  return null;
}

/**
 * Validity dates are meaningless without the document itself: a paper's dates
 * are refused unless its *_url is present either in this same request body or
 * already saved on the vehicle. `vehicleId` is null on
 * create, where the document can never already exist in the DB.
 */
async function validateDateRequiresDocument(
  body: Record<string, unknown>,
  vehicleId: number | null,
): Promise<Response | null> {
  const hasValue = (v: unknown) => v !== null && v !== undefined && v !== "";

  for (const { start: startKey, end: endKey, url: urlKey, name: label } of DATED_PAPERS) {
    if (!hasValue(body[startKey]) && !hasValue(body[endKey])) continue;

    let hasDoc = hasValue(body[urlKey]);
    if (!hasDoc && !(urlKey in body) && vehicleId !== null) {
      const { data, error } = await supabaseAdmin
        .from("vehicles")
        .select(urlKey)
        .eq("id", vehicleId)
        .maybeSingle();
      if (error) {
        return serverError(error);
      }
      hasDoc = hasValue((data as Record<string, unknown> | null)?.[urlKey]);
    }

    if (!hasDoc) {
      return apiError(
        `Upload the ${label} document before setting its validity dates`,
        400,
      );
    }
  }

  return null;
}

function pickAllowedFields(body: Record<string, unknown>) {
  const picked: Record<string, unknown> = {};
  for (const key of ALLOWED_VEHICLE_FIELDS) {
    if (key in body) {
      const value = body[key];
      if (value === "" || value === undefined) {
        picked[key] = null;
      } else if (key === "seating_capacity" && value !== null) {
        // Coerce to integer — DB column is INTEGER
        const parsed = parseInt(String(value), 10);
        picked[key] = isNaN(parsed) ? null : parsed;
      } else if (key === "vehicle_number" && typeof value === "string") {
        // Trim so "AP02AB1234 " and "AP02AB1234" can't coexist as
        // near-duplicate rows that a uniqueness check would otherwise miss.
        picked[key] = value.trim();
      } else {
        picked[key] = value;
      }
    }
  }
  return picked;
}

/** Postgres unique_violation */
const PG_UNIQUE_VIOLATION = "23505";
/** Postgres check_violation */
const PG_CHECK_VIOLATION = "23514";
/** PostgREST: `.single()` found no row */
const PG_NO_ROWS = "PGRST116";

/**
 * The database backstop for the start <= end rule (sql/52, sql/56): two saves that
 * each passed the read-then-write check can still collide, and the CHECK
 * constraint is what refuses the second one.
 */
function dateOrderViolation(error: { code?: string; message?: string }): Response | null {
  if (error.code !== PG_CHECK_VIOLATION) return null;
  const paper = DATED_PAPERS.find((p) => error.message?.includes(`vehicles_${p.key}_dates_order`));
  if (paper) return apiError(`${paper.name} end date must be on or after the start date`, 400);
  return null;
}

/** Rows read for a list sorted by papers; far more than the fleet. */
const WHOLE_FLEET = 1000;

function withPaperStatuses(row: VehicleRow, today: string, cutoff: string): VehicleRow {
  return { ...row, ...Object.fromEntries(DATED_PAPERS.map((p) => [p.status, computeExpiryStatus(row[p.end], today, cutoff)])) } as VehicleRow;
}

/** Lower comes first: ended papers (more of them first), then ending soon, then the rest. The sort keeps newest first within each. */
function paperUrgency(row: VehicleRow): number {
  const count = (state: ExpiryStatus) => DATED_PAPERS.filter((p) => row[p.status] === state).length;
  const ended = count("expired");
  if (ended) return -100 - ended;
  return count("expiring_soon") ? -50 : 0;
}

export async function GET(req: Request) {
  try {
    const authUser = await requireUserAuth();

    const { searchParams } = new URL(req.url);
    const page = parseWholeNumber(searchParams.get("page"), 1);
    const pageSize = Math.min(
      MAX_VEHICLES,
      parseWholeNumber(searchParams.get("pageSize"), DEFAULT_PAGE_SIZE),
    );
    const search = searchParams.get("search")?.trim() ?? "";
    const type = searchParams.get("type")?.trim() ?? "";
    const status = searchParams.get("status")?.trim() ?? "";
    const ownerType = searchParams.get("ownerType")?.trim() ?? "";
    const ownerName = searchParams.get("ownerName")?.trim() ?? "";
    const fuelType = searchParams.get("fuelType")?.trim() ?? "";
    // One vehicle, for its own page.
    const rawId = searchParams.get("id");
    const onlyId = rawId === null ? null : parseId(rawId);
    if (rawId !== null && onlyId === null) return apiError("Invalid vehicle id", 400);

    // An unknown value used to be ignored, quietly returning the whole fleet.
    // "missing" is a paper with no file, whatever its dates say.
    const expiryFilter = (name: string): ExpiryStatus | "missing" | null | Response => {
      const value = searchParams.get(name)?.trim();
      if (!value) return null;
      if (value === "missing") return value;
      if (!(EXPIRY_STATUSES as readonly string[]).includes(value)) {
        return apiError(`Invalid ${name}. Allowed values: ${[...EXPIRY_STATUSES, "missing"].join(", ")}`, 400);
      }
      return value as ExpiryStatus;
    };
    const paperFilters: { paper: PaperInfo; status: ExpiryStatus | "missing" }[] = [];
    for (const paper of DATED_PAPERS) {
      const wanted = expiryFilter(paper.filter);
      if (wanted instanceof Response) return wanted;
      if (wanted) paperFilters.push({ paper, status: wanted });
    }
    // "papers=due": vehicles with a paper that has ended or ends soon, the
    // same papers the home summary counts as needing attention.
    const papers = searchParams.get("papers")?.trim() ?? "";
    if (papers && papers !== "due") return apiError("Invalid papers. Allowed value: due", 400);

    // A driver picks a vehicle for a diesel fill and sees no more of it: not who
    // owns it, not its papers, and no filter that would tell them either.
    const pickerOnly = authUser.role === "driver";
    if (pickerOnly && (ownerType || ownerName || paperFilters.length > 0 || papers)) {
      return apiError("You can’t filter vehicles by owner or papers", 403);
    }

    // The desktop list: the most urgent papers first, and a count for each of its chips.
    const byUrgency = searchParams.get("sort") === "papers" && !pickerOnly;

    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;
    const { today, cutoff } = getStatusDates();

    // "whole": the fleet before the status and "due" choices. "statuses": only
    // the status of every vehicle the list would show, to count the tiles.
    const listQuery = (duePapers: readonly PaperInfo[], read: "page" | "whole" | "statuses" = "page") => {
      const whole = read === "whole";
      let query = supabaseAdmin
        .from("vehicles")
        .select(read === "statuses" ? "status" : pickerOnly ? VEHICLE_SUMMARY_COLUMNS : "*", { count: "exact" })
        .order("id", { ascending: false });

      if (onlyId !== null) query = query.eq("id", onlyId);
      if (search) {
        query = query.or(plateOrFilter("vehicle_number", search));
      }
      if (type) {
        query = query.eq("vehicle_type", type);
      }
      if (status && !whole) {
        query = query.eq("status", status);
      }
      if (ownerType) {
        query = query.eq("owner_type", ownerType);
      }
      if (ownerName) {
        query = query.eq("owner_name", ownerName);
      }
      if (fuelType) {
        query = query.eq("fuel_type", fuelType);
      }
      for (const { paper, status: wanted } of paperFilters) {
        if (wanted === "missing") query = query.is(paper.url, null);
        else if (wanted === "expired") query = query.lt(paper.end, today);
        else if (wanted === "expiring_soon") query = query.gte(paper.end, today).lte(paper.end, cutoff);
        else query = query.gt(paper.end, cutoff);
      }
      if (papers === "due" && !whole) {
        // The cutoff is the server's own (YYYY-MM-DD), never user text.
        query = query.or(duePapers.map((p) => `${p.end}.lte.${cutoff}`).join(","));
      }

      return read === "page" ? query.range(from, to) : query.range(0, WHOLE_FLEET - 1);
    };

    if (byUrgency) {
      const { data, error } = await listQuery(DATED_PAPERS, "whole");
      if (isMissingPaperDates(error)) return paperDatesNotReady();
      if (error) return serverError(error);
      const fleet = ((data ?? []) as unknown as VehicleRow[]).map((row) => withPaperStatuses(row, today, cutoff));
      const due = (row: VehicleRow) => DATED_PAPERS.some((p) => row[p.status] === "expired" || row[p.status] === "expiring_soon");
      const inState = (state: string) => fleet.filter((row) => row.status === state).length;
      const chips = { all: fleet.length, papers_due: fleet.filter(due).length, active: inState("Active"), idle: inState("Idle"), maintenance: inState("Maintenance") };
      const shown = fleet
        .filter((row) => (!status || row.status === status) && (papers !== "due" || due(row)))
        .sort((a, b) => paperUrgency(a) - paperUrgency(b));
      return apiSuccess({
        data: shown.slice(from, to + 1),
        total: shown.length,
        stats: { total: shown.length, active: 0, maintenance: 0, idle: 0, ...Object.fromEntries(VEHICLE_STATUSES.map((s) => [s.toLowerCase(), shown.filter((r) => r.status === s).length])) },
        chips,
      });
    }

    // The list and the stats tiles don't depend on each other, so they run
    // together rather than one after the other.
    // Stats — get aggregated counts via RPC for optimization. Requires
    // sql/18_extend_get_vehicles_summary_filters.sql applied in
    // Supabase (adds p_owner_type/p_owner_name/p_fuel_type, all optional)
    // so the tiles reflect every active filter, not just search/type/status.
    // The function knows nothing of papers, so with one of those filters on the
    // tiles are counted from the list's own query instead.
    const byPapers = paperFilters.length > 0 || papers === "due";
    const [listed, ...counted] = await Promise.all([
      listQuery(DATED_PAPERS),
      // The function looks for one spelling at a time. A plate is saved in one
      // of them, so the counts add up without counting a vehicle twice.
      ...(byPapers ? [] : search ? plateSpellings(search) : [null]).map((plate) =>
        supabaseAdmin.rpc("get_vehicles_summary", {
          p_search: plate,
          p_type: type || null,
          p_status: status || null,
          p_owner_type: ownerType || null,
          p_owner_name: ownerName || null,
          p_fuel_type: fuelType || null,
        }),
      ),
    ]);
    // Before sql/56 is applied, "due" can only look at the two older papers.
    const papersRead = isMissingPaperDates(listed.error) ? FIRST_DATED_PAPERS : DATED_PAPERS;
    const { data, error, count } = papersRead === FIRST_DATED_PAPERS ? await listQuery(FIRST_DATED_PAPERS) : listed;
    if (isMissingPaperDates(error)) return paperDatesNotReady();
    if (error) {
      return serverError(error);
    }

    // The list query above already succeeded — don't fail the whole request
    // over a broken/unapplied stats RPC. Degrade to zeroed stat tiles instead
    // of a hard error so the vehicle list itself stays usable.
    const stats = { total: 0, active: 0, maintenance: 0, idle: 0 };
    const states = byPapers ? await listQuery(papersRead, "statuses") : null;
    const statsError = states?.error ?? counted.find((result) => result.error)?.error;
    if (statsError) {
      // Capture-only: the list already succeeded, so we degrade to zeroed
      // tiles rather than return 500 — but a broken/unapplied stats RPC is a
      // real defect worth seeing in Sentry, not just the logs.
      logger.error("Database error fetching vehicle stats", { error: statsError.message, code: statsError?.code, hint: statsError?.hint });
      Sentry.captureException(new Error(statsError.message), {
        extra: { error: statsError.message, code: statsError?.code, hint: statsError?.hint },
      });
    } else if (states) {
      const rows = (states.data ?? []) as unknown as { status: string | null }[];
      const inState = (state: string) => rows.filter((row) => row.status === state).length;
      Object.assign(stats, { total: states.count ?? rows.length, active: inState("Active"), maintenance: inState("Maintenance"), idle: inState("Idle") });
    } else {
      for (const { data: rows } of counted) {
        const row = rows?.[0];
        stats.total += Number(row?.total_count || 0);
        stats.active += Number(row?.active_count || 0);
        stats.maintenance += Number(row?.maintenance_count || 0);
        stats.idle += Number(row?.idle_count || 0);
      }
    }

    if (pickerOnly) return apiSuccess({ data: data ?? [], total: count ?? 0, stats });

    const rows = ((data ?? []) as unknown as VehicleRow[]).map((row) => withPaperStatuses(row, today, cutoff));

    return apiSuccess({ data: rows, total: count ?? 0, stats });
  } catch (err: unknown) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const authUser = await requireAdminAuth();
    const body = await readJsonObject(req);
    if (!body) return apiError("Invalid request body", 400);

    const textError = validateVehicleText(body);
    if (textError) return textError;
    const numberError = validateVehicleNumbers(body);
    if (numberError) return numberError;
    const choiceError = validateVehicleChoices(body);
    if (choiceError) return choiceError;
    if (isFutureServiceDate(body.last_service_date)) {
      return apiError(FUTURE_SERVICE_DATE_MESSAGE, 400);
    }
    if (typeof body.vehicle_number !== "string" || body.vehicle_number.trim() === "") {
      return apiError("Vehicle Number is required", 400);
    }

    // Server-side validation for conditional required sub-fields
    if (body.vehicle_type === "TRUCK" && !body.truck_type) {
      return apiError("Truck Type is required for TRUCK vehicle type", 400);
    }
    if (body.vehicle_type === "CONTAINER") {
      if (!body.container_length) {
        return apiError("Container Length is required for CONTAINER vehicle type", 400);
      }
      if (!body.axle_type) {
        return apiError("Axle Type is required for CONTAINER vehicle type", 400);
      }
      if (!body.container_body_type) {
        return apiError("Body Type is required for CONTAINER vehicle type", 400);
      }
    }
    if (
      (SEATING_CAPACITY_VEHICLE_TYPES as readonly string[]).includes(String(body.vehicle_type)) &&
      (body.seating_capacity === null || body.seating_capacity === undefined || body.seating_capacity === "")
    ) {
      return apiError("Seating Capacity is required for this vehicle type", 400);
    }
    if (body.fuel_type && !(VALID_FUEL_TYPES as readonly string[]).includes(String(body.fuel_type))) {
      return apiError(`Invalid fuel type. Allowed values: ${VALID_FUEL_TYPES.join(", ")}`, 400);
    }
    const statusError = validateStatus(body);
    if (statusError) return statusError;
    const dateError = validateDocumentDates(body);
    if (dateError) return dateError;
    const docPrereqError = await validateDateRequiresDocument(body, null);
    if (docPrereqError) return docPrereqError;
    const ownerError = await validateOwnerFields(body);
    if (ownerError) return ownerError;

    const payload = pickAllowedFields(body);

    // Attach who created this record
    payload.created_by = authUser.id;
    payload.updated_by = authUser.id;

    const { data, error } = await supabaseAdmin
      .from("vehicles")
      .insert([payload])
      .select("id")
      .single();

    if (error) {
      if (error.code === PG_UNIQUE_VIOLATION) {
        return apiError("A vehicle with this number already exists", 409);
      }
      const orderError = dateOrderViolation(error);
      if (orderError) return orderError;
      if (isMissingPaperDates(error)) return paperDatesNotReady();
      return serverError(error);
    }

    after(() =>
      logActivity({
        action: "CREATE_VEHICLE",
        userId: authUser.id,
        userEmail: authUser.email,
        userDisplayName: authUser.displayName,
        tableName: "vehicles",
        recordId: data?.id || null,
        details: {
          vehicle_number: payload.vehicle_number,
          vehicle_type: payload.vehicle_type,
          company: payload.company,
          model: payload.model,
        },
      }),
    );

    after(() =>
      notifyRoles({
        roles: ["superadmin", "admin", "staff"],
        type: "vehicle_created",
        title: `${authUser.displayName} added ${plateText(String(payload.vehicle_number))}`,
        body: "New vehicle",
        linkPath: `/admin/vehicles/${data?.id}`,
        tag: `vehicle-${data?.id}`,
        metadata: { vehicle_id: data?.id, vehicle_number: payload.vehicle_number, actor: authUser.displayName, actor_id: authUser.id },
        excludeUserId: authUser.id,
      }),
    );

    return apiSuccess({ id: data?.id }, "Vehicle created successfully", 201);
  } catch (err: unknown) {
    return handleApiError(err);
  }
}

export async function PUT(req: Request) {
  try {
    const authUser = await requireAdminAuth();
    const body = await readJsonObject(req);
    if (!body) return apiError("Invalid request body", 400);

    // Staff renew papers, so they may save a paper's dates and nothing else (decision 0037).
    if (!isAdmin(authUser.role) && !changesOnlyPaperDates(body)) {
      return apiError("Only an admin can change a vehicle's details", 403);
    }

    if (body.id === undefined || body.id === null || body.id === "") {
      return apiError("Missing vehicle ID", 400);
    }
    const id = parseId(body.id);
    if (id === null) {
      return apiError("Invalid vehicle ID", 400);
    }

    const textError = validateVehicleText(body);
    if (textError) return textError;
    const numberError = validateVehicleNumbers(body);
    if (numberError) return numberError;
    const choiceError = validateVehicleChoices(body);
    if (choiceError) return choiceError;
    // An edit form sends every field back, so a future date already stored must not
    // block other edits; only a new one is refused.
    if (isFutureServiceDate(body.last_service_date)) {
      const { data: stored, error: storedError } = await supabaseAdmin
        .from("vehicles")
        .select("last_service_date")
        .eq("id", id)
        .maybeSingle();
      if (storedError) return serverError(storedError);
      if (stored?.last_service_date !== body.last_service_date) {
        return apiError(FUTURE_SERVICE_DATE_MESSAGE, 400);
      }
    }
    if (
      "vehicle_number" in body &&
      (typeof body.vehicle_number !== "string" || body.vehicle_number.trim() === "")
    ) {
      return apiError("Vehicle Number cannot be empty", 400);
    }

    // Server-side validation for conditional required sub-fields
    if (body.vehicle_type === "TRUCK" && !body.truck_type) {
      return apiError("Truck Type is required for TRUCK vehicle type", 400);
    }
    if (body.vehicle_type === "CONTAINER") {
      if (!body.container_length) {
        return apiError("Container Length is required for CONTAINER vehicle type", 400);
      }
      if (!body.axle_type) {
        return apiError("Axle Type is required for CONTAINER vehicle type", 400);
      }
      if (!body.container_body_type) {
        return apiError("Body Type is required for CONTAINER vehicle type", 400);
      }
    }
    if (
      (SEATING_CAPACITY_VEHICLE_TYPES as readonly string[]).includes(String(body.vehicle_type)) &&
      (body.seating_capacity === null || body.seating_capacity === undefined || body.seating_capacity === "")
    ) {
      return apiError("Seating Capacity is required for this vehicle type", 400);
    }
    if (body.fuel_type && !(VALID_FUEL_TYPES as readonly string[]).includes(String(body.fuel_type))) {
      return apiError(`Invalid fuel type. Allowed values: ${VALID_FUEL_TYPES.join(", ")}`, 400);
    }
    const statusError = validateStatus(body);
    if (statusError) return statusError;
    const dateError = validateDocumentDates(body);
    if (dateError) return dateError;
    const docPrereqError = await validateDateRequiresDocument(body, id);
    if (docPrereqError) return docPrereqError;
    const dateOrderError = await validateDateOrderAgainstStored(body, id);
    if (dateOrderError) return dateOrderError;
    const ownerError = await validateOwnerFields(body);
    if (ownerError) return ownerError;

    const updatePayload = pickAllowedFields(body);
    // An edit form sends every field back, so what changed is found against the
    // row as it was. Only the alert's words need it: a failed read is no reason
    // to refuse the save.
    const { data: before } = await supabaseAdmin.from("vehicles").select("*").eq("id", id).maybeSingle();
    updatePayload.updated_by = authUser.id;

    const { data: updated, error } = await supabaseAdmin
      .from("vehicles")
      .update(updatePayload)
      .eq("id", id)
      .select("vehicle_number")
      .single();

    if (error) {
      if (error.code === PG_UNIQUE_VIOLATION) {
        return apiError("A vehicle with this number already exists", 409);
      }
      const orderError = dateOrderViolation(error);
      if (orderError) return orderError;
      if (isMissingPaperDates(error)) return paperDatesNotReady();
      // `.single()` on an update that matched no row: the vehicle isn't there.
      if (error.code === PG_NO_ROWS) {
        return apiError("Vehicle not found", 404);
      }
      return serverError(error);
    }

    after(() =>
      logActivity({
        action: "UPDATE_VEHICLE",
        userId: authUser.id,
        userEmail: authUser.email,
        userDisplayName: authUser.displayName,
        tableName: "vehicles",
        recordId: id,
        details: {
          changes: updatePayload,
        },
      }),
    );

    after(() =>
      notifyRoles({
        roles: ["superadmin", "admin", "staff"],
        type: "vehicle_updated",
        title: `${authUser.displayName} changed ${updated?.vehicle_number ? plateText(updated.vehicle_number) : "a vehicle"}`,
        body: changedWords(before, updatePayload),
        linkPath: `/admin/vehicles/${id}`,
        tag: `vehicle-${id}`,
        metadata: { vehicle_id: id, vehicle_number: updated?.vehicle_number, actor: authUser.displayName, actor_id: authUser.id, changes: updatePayload },
        excludeUserId: authUser.id,
      }),
    );

    return apiSuccess(null, "Vehicle updated successfully");
  } catch (err: unknown) {
    return handleApiError(err);
  }
}

export async function DELETE(req: Request) {
  try {
    const authUser = await requireStrictAdminAuth();

    const { searchParams } = new URL(req.url);
    const rawId = searchParams.get("id");

    if (!rawId) {
      return apiError("Missing vehicle ID", 400);
    }
    const id = parseId(rawId);
    if (id === null) {
      return apiError("Invalid vehicle ID", 400);
    }

    // Fetch vehicle details before deleting (for the audit log, and the
    // document columns so their storage objects can be cleaned up below).
    const { data: vehicle, error: fetchErr } = await supabaseAdmin
      .from("vehicles")
      .select(
        "vehicle_number, vehicle_type, company, model, rc_url, fc_url, insurance_url, permit_url, pollution_url, tax_url",
      )
      .eq("id", id)
      .single();

    if (fetchErr || !vehicle) {
      return apiError("Vehicle not found", 404);
    }

    // Block hard-deletion while other records still reference this vehicle —
    // mirrors the in-use check in vehicle-owners/route.ts and drivers/route.ts.
    // Without this, deleting a vehicle either orphans rows (if there's no FK)
    // or surfaces as an opaque FK-violation 500 (if there is one).
    // Every list is checked, not just the first that blocks: stopping at
    // "6 repair records" sent the user off to clear those, only to be told
    // about the trip bookings on the next attempt.
    const dependentChecks: [string, string, string][] = [
      ["repair_records", "repair record", "repair records"],
      ["warranty", "warranty claim", "warranty claims"],
      // Parts logged against the vehicle (the Warranty page's rows).
      ["repair_parts", "warranty part", "warranty parts"],
      ["external_trips", "external trip", "external trips"],
      ["diesel_records", "diesel record", "diesel records"],
      ["trip_bookings", "trip booking", "trip bookings"],
      // loans.vehicle_id is a plain FK (the collateral), so a vehicle on a
      // loan would otherwise fail the delete with an opaque FK error.
      ["loans", "loan", "loans"],
    ];

    const counts = await Promise.all(
      dependentChecks.map(([table]) =>
        supabaseAdmin
          .from(table)
          .select("id", { count: "exact", head: true })
          .eq("vehicle_id", id),
      ),
    );

    const blocking: string[] = [];
    for (const [i, { count, error: countErr }] of counts.entries()) {
      const [table, one, many] = dependentChecks[i];
      if (countErr) {
        // A table that isn't there (the early schema isn't in sql/, and
        // external_trips is slated to be dropped) can't be holding any
        // rows — skip it rather than turning every vehicle delete into a 500.
        if (countErr.code === "PGRST205" || countErr.code === "42P01") continue;
        return serverError(countErr, { table });
      }
      if ((count ?? 0) > 0) blocking.push(`${count} ${count === 1 ? one : many}`);
    }

    if (blocking.length > 0) {
      const list =
        blocking.length > 1
          ? `${blocking.slice(0, -1).join(", ")} and ${blocking[blocking.length - 1]}`
          : blocking[0];
      return apiError(
        `Cannot delete "${vehicle.vehicle_number}" because it still has ${list}. Remove those first.`,
        400,
      );
    }

    // The database itself refuses to delete a vehicle unless its
    // `allow_permanent_delete` flag is true — a deliberate second lock that
    // can only be opened in SQL (see CLAUDE.md, "Deleting a vehicle").
    // Without this check that refusal surfaced as a bare "Internal server
    // error". Read separately and tolerantly: if the flag can't be read, the
    // database still has the final say below.
    const { data: lock } = await supabaseAdmin
      .from("vehicles")
      .select("allow_permanent_delete")
      .eq("id", id)
      .maybeSingle();
    if (lock && lock.allow_permanent_delete !== true) {
      return apiError(
        `"${vehicle.vehicle_number}" is locked against permanent deletion. An admin has to enable it in the database first.`,
        400,
        "VEHICLE_DELETE_LOCKED",
      );
    }

    // Deleting the row cascades the `attachments` rows via their FK, but the
    // storage objects themselves are not touched by a cascade — they must be
    // removed explicitly, in both buckets, or they orphan in storage forever.
    const documentPaths = [
      vehicle.rc_url,
      vehicle.fc_url,
      vehicle.insurance_url,
      vehicle.permit_url,
      vehicle.pollution_url,
      vehicle.tax_url,
    ].filter((path): path is string => !!path);

    const { data: images } = await supabaseAdmin
      .from("attachments")
      .select("storage_path")
      .eq("vehicle_id", id);
    const imagePaths = (images ?? []).map((row) => row.storage_path as string);

    const { error } = await supabaseAdmin
      .from("vehicles")
      .delete()
      .eq("id", id);

    if (error) {
      return serverError(error);
    }

    // Only once the row is really gone. These ran before the delete, so a
    // delete the database refused (the permanent-delete lock, an unlisted
    // FK) still wiped every document and photo of a vehicle that survived.
    if (documentPaths.length > 0) {
      await supabaseAdmin.storage.from("vehicle-documents").remove(documentPaths);
    }
    if (imagePaths.length > 0) {
      await supabaseAdmin.storage.from("attachments").remove(imagePaths);
    }

    after(() =>
      logActivity({
        action: "DELETE_VEHICLE",
        userId: authUser.id,
        userEmail: authUser.email,
        userDisplayName: authUser.displayName,
        tableName: "vehicles",
        recordId: Number(id),
        details: {
          vehicle_number: vehicle.vehicle_number,
          vehicle_type: vehicle.vehicle_type,
          company: vehicle.company,
          model: vehicle.model,
        },
      }),
    );

    after(() =>
      notifyRoles({
        roles: ["superadmin", "admin", "staff"],
        type: "vehicle_deleted",
        title: `${authUser.displayName} deleted ${plateText(vehicle.vehicle_number)}`,
        body: "Vehicle deleted",
        tag: `vehicle-${id}`,
        metadata: { vehicle_id: Number(id), vehicle_number: vehicle.vehicle_number, actor: authUser.displayName, actor_id: authUser.id },
        excludeUserId: authUser.id,
      }),
    );

    return apiSuccess(null, "Vehicle deleted successfully");
  } catch (err: unknown) {
    return handleApiError(err);
  }
}
