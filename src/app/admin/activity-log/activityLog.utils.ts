import { formatDate } from "@/lib/format";
export interface DetailRow {
  /** Unique within one entry: a field can be both a detail and a change. */
  key: string;
  label: string;
  value: string;
}

/** "vehicle_number" → "Vehicle Number" */
function formatDetailKey(key: string): string {
  return key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

/** Fields whose value is one of our stored codes ("TEMPO_TRAVELLER"). */
const CODE_KEY = /(^|_)(type|status|kind|direction|mode|basis|relationship|category|role)$/;

/** "TEMPO_TRAVELLER" → "Tempo traveller". Short names people write in capitals (UPI, NACH, LCV) stay. */
function codeWords(value: string): string {
  if (!/^[A-Z]+(_[A-Z]+)*$/.test(value) || /^(UPI|NACH|ECS|SI|PDC|OD|CC|LCV|MCV|HCV|EMI|CNG|LPG|LNG)$/.test(value)) return value;
  const words = value.toLowerCase().replace(/_/g, " ");
  return words[0].toUpperCase() + words.slice(1);
}

function formatDetailValue(value: unknown, key = ""): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "object") return JSON.stringify(value, null, 2);
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) return formatDate(value);
  if (typeof value === "string" && CODE_KEY.test(key)) return codeWords(value);
  return String(value);
}

function changesOf(details: Record<string, unknown>): Record<string, unknown> {
  const { changes } = details;
  return changes && typeof changes === "object" && !Array.isArray(changes)
    ? (changes as Record<string, unknown>)
    : {};
}

/** Fields that name the record an entry is about, best first. */
const SUBJECT_KEYS = ["vehicle_number", "name", "loan_number", "driver_name", "label"];

/**
 * What an entry is about, shown beside its title: a vehicle number or a name
 * when one was recorded, otherwise the record's number.
 */
export function entrySubject(
  details: Record<string, unknown>,
  recordId: number | null,
  /** The server's current name for the driver, vehicle or client, when it has one. */
  subjectName?: string | null,
): string | null {
  const changes = changesOf(details);
  for (const key of SUBJECT_KEYS) {
    const value = details[key] ?? changes[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  if (subjectName) return subjectName;
  for (const [key, noun] of PARENT_KEYS) {
    const value = details[key];
    if (typeof value === "number" || (typeof value === "string" && value)) return `${noun} #${value}`;
  }
  return recordId ? `#${recordId}` : null;
}

/** For entries on a child row (a payment, a shift count), the record it belongs to. */
const PARENT_KEYS: [string, string][] = [
  ["driver_id", "Driver"],
  ["loan_id", "Loan"],
  ["funding_id", "Funding"],
  ["client_id", "Client"],
  ["vehicle_id", "Vehicle"],
];

/** Every recorded field of an entry: its details first, then what was changed. */
export function detailRows(details: Record<string, unknown>): DetailRow[] {
  const changes = changesOf(details);
  const hasChanges = Object.keys(changes).length > 0;
  const own = Object.entries(details)
    // `deleted: true` repeats the title ("Deleted driver").
    .filter(([key, value]) => !(key === "changes" && hasChanges) && !(key === "deleted" && value === true))
    .map(([key, value]) => ({ key, label: formatDetailKey(key), value: formatDetailValue(value, key) }));
  const changed = Object.entries(changes)
    // The user's id; the row already names who did it.
    .filter(([key]) => key !== "updated_by")
    .map(([key, value]) => ({
      key: `changes.${key}`,
      label: formatDetailKey(key),
      value: formatDetailValue(value, key),
    }));
  return [...own, ...changed];
}

// ─── What an action was ──────────────────────────────────────────────────────

export type ActionTone = "success" | "info" | "warning" | "destructive" | "neutral";

/** Names that read badly when built from the action's words. */
const LABELS: Record<string, string> = {
  MARK_DRIVER_ATTENDANCE: "Marked attendance",
  SETTLE_DRIVER_SALARY: "Settled salary",
  UNSETTLE_DRIVER_SALARY: "Undid salary settlement",
  CREATE_DRIVER_SALARY_ENTRY: "Recorded salary entry",
  REVERSE_DRIVER_SALARY_ENTRY: "Reversed salary entry",
  CREATE_LOAN_PAYMENT: "Recorded loan payment",
  CREATE_FUNDING_ENTRY: "Recorded funding entry",
  CREATE_FUNDING_RATE_CHANGE: "Changed funding rate",
  CREATE_CLIENT_LEDGER_ENTRY: "Recorded client entry",
  REVERSE_CLIENT_LEDGER_ENTRY: "Reversed client entry",
  COMPLETE_TRIP_BOOKING: "Completed trip",
  CREATE_TRIP_BOOKING: "Booked trip",
  UPDATE_TRIP_BOOKING: "Updated trip",
  DELETE_TRIP_BOOKING: "Deleted trip",
  REVOKE_SESSIONS: "Signed a user out",
  CREATE_DRIVER_LOGIN: "Made a driver's app login",
  LINK_DRIVER_LOGIN: "Linked a driver's app login",
  RESET_DRIVER_LOGIN: "Made a new password for a driver",
  REMOVE_DRIVER_LOGIN: "Removed a driver's app login",
  ENABLE_MAINTENANCE_MODE: "Turned on maintenance mode",
  DISABLE_MAINTENANCE_MODE: "Turned off maintenance mode",
  SET_MIN_APP_VERSION: "Set minimum app version",
  PURGE_ACTIVITY_LOG: "Cleared old activity log",
};

const PAST: Record<string, string> = {
  CREATE: "Created",
  UPDATE: "Updated",
  DELETE: "Deleted",
  UPLOAD: "Uploaded",
  SET: "Set",
  REVERSE: "Reversed",
  BAN: "Banned",
  UNBAN: "Unbanned",
  RESET: "Reset",
  COMPLETE: "Completed",
};

const TONE_BY_VERB: Record<string, ActionTone> = {
  CREATE: "success",
  UPLOAD: "success",
  COMPLETE: "success",
  SETTLE: "success",
  UNBAN: "success",
  UPDATE: "info",
  SET: "info",
  MARK: "info",
  DISABLE: "info",
  REVERSE: "warning",
  UNSETTLE: "warning",
  REVOKE: "warning",
  RESET: "warning",
  ENABLE: "warning",
  DELETE: "destructive",
  PURGE: "destructive",
  BAN: "destructive",
};

/** "UPDATE_VEHICLE_OWNER" → "Updated vehicle owner" */
export function actionLabel(action: string): string {
  if (LABELS[action]) return LABELS[action];
  const [verb, ...rest] = action.split("_");
  const subject = rest.join(" ").toLowerCase();
  const past = PAST[verb];
  if (past) return subject ? `${past} ${subject}` : past;
  const words = action.toLowerCase().replace(/_/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** Green for adding, blue for changing, amber for undoing, red for removing. */
export function actionTone(action: string): ActionTone {
  return TONE_BY_VERB[action.split("_")[0]] ?? "neutral";
}

export type ActionArea =
  | "vehicle"
  | "document"
  | "diesel"
  | "repair"
  | "technician"
  | "driver"
  | "attendance"
  | "salary"
  | "loan"
  | "funding"
  | "client"
  | "people"
  | "bank"
  | "trip"
  | "vendor"
  | "lookup"
  | "account"
  | "settings"
  | "log"
  | "other";

/** Which part of the system an action belongs to; it picks the icon. */
export function actionArea(action: string, tableName: string): ActionArea {
  if (action.endsWith("_DOCUMENT") || action.endsWith("_ATTACHMENT")) return "document";
  if (["BAN_USER", "UNBAN_USER", "REVOKE_SESSIONS", "RESET_PASSWORD"].includes(action) || action.endsWith("_DRIVER_LOGIN")) return "account";
  const table = tableName.toLowerCase();
  const byTable: [string, ActionArea][] = [
    ["diesel", "diesel"],
    ["repair", "repair"],
    ["part_options", "repair"],
    ["technician", "technician"],
    ["specialization", "technician"],
    ["driver_attendance", "attendance"],
    ["driver_shift", "attendance"],
    ["driver_salary", "salary"],
    ["driver_pay", "salary"],
    ["driver_trip", "salary"],
    ["driver", "driver"],
    ["vehicle", "vehicle"],
    ["loan", "loan"],
    ["funding", "funding"],
    ["client", "client"],
    ["entities", "people"],
    ["lender", "people"],
    ["bank", "bank"],
    ["trip", "trip"],
    ["vendor", "vendor"],
    ["lookup", "lookup"],
    ["system_settings", "settings"],
    ["activity_log", "log"],
  ];
  return byTable.find(([prefix]) => table.startsWith(prefix))?.[1] ?? "other";
}

// ─── When ────────────────────────────────────────────────────────────────────

const IST = "Asia/Kolkata";

/** The India date of a timestamp, as YYYY-MM-DD. */
export function indiaDay(timestamp: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: IST }).format(new Date(timestamp));
}

/** "Today", "Yesterday", "Fri, 27 Nov", or with the year when it isn't this year. */
export function dayHeading(day: string, today: string): string {
  if (day === today) return "Today";
  const [y, m, d] = day.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  const [ty, tm, td] = today.split("-").map(Number);
  if (Date.UTC(ty, tm - 1, td) - date.getTime() === 86_400_000) return "Yesterday";
  return date.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: y === ty ? undefined : "numeric",
    timeZone: "UTC",
  });
}

/** "2:32 pm", India time. */
export function timeOfDay(timestamp: string): string {
  return new Date(timestamp).toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: IST,
  });
}

/** Splits newest-first entries into runs of the same India day, keeping order. */
export function groupByDay<T extends { created_at: string }>(entries: T[]): { day: string; entries: T[] }[] {
  const groups: { day: string; entries: T[] }[] = [];
  for (const entry of entries) {
    const day = indiaDay(entry.created_at);
    const last = groups.at(-1);
    if (last?.day === day) last.entries.push(entry);
    else groups.push({ day, entries: [entry] });
  }
  return groups;
}

// ─── Repeated entries (wide screens) ─────────────────────────────────────────

/** What happened, in the words the wide screen uses: "Added", "Edited", "paper". */
export function plainAction(action: string): string {
  return actionLabel(action)
    .replace(/^Created /, "Added ")
    .replace(/^(Updated|Set) /, "Edited ")
    .replace(/\bdocument\b/, "paper")
    .replace(/\battachment\b/, "paper")
    .replace(/\btechnician\b/, "mechanic")
    .replace(/\b(entity|vehicle owner)\b/, "firm or person");
}

/** The whole line: "Edited driver Kiran Kumar", "Deleted paper of TS11UB3090". */
export function changeTitle(action: string, subject: string | null): string {
  const what = plainAction(action);
  if (!subject) return what;
  if (action === "RESET_DRIVER_LOGIN") return `Made a new password for ${subject}`;
  if (action.endsWith("_DRIVER_LOGIN")) return `${what.replace("a driver's app login", "the app login")} of ${subject}`;
  return /\bpaper$/.test(what) ? `${what} of ${subject}` : `${what} ${subject}`;
}

interface Repeatable {
  id: number;
  action: string;
  created_at: string;
  user_id: string | null;
  user_email: string | null;
  record_id: number | null;
  details: Record<string, unknown> | null;
  subject_name?: string;
}

/** What a line is about. A trip goes by its own number: two trips can have the same driver or vehicle. */
export function lineSubject(entry: Repeatable): string | null {
  if (/TRIP_BOOKING|EXTERNAL_TRIP/.test(entry.action) && entry.record_id) return `#${entry.record_id}`;
  return entrySubject(entry.details ?? {}, entry.record_id, entry.subject_name);
}

/**
 * One day's entries with the repeats put together: the same change, to the
 * same thing, by the same person. Each group sits where its newest entry was.
 * Display only: every entry is still inside its group.
 */
export function groupRepeats<T extends Repeatable>(entries: T[]): T[][] {
  const groups = new Map<string, T[]>();
  for (const entry of entries) {
    const subject = lineSubject(entry);
    // With nothing to say what it was about, two entries can't be called the same,
    // except attendance, which is always about a day.
    const about = subject ?? (entry.action === "MARK_DRIVER_ATTENDANCE" ? "attendance" : `entry ${entry.id}`);
    const key = [entry.action, about, entry.user_id ?? entry.user_email ?? ""].join("|");
    const group = groups.get(key);
    if (group) group.push(entry);
    else groups.set(key, [entry]);
  }
  return [...groups.values()];
}

/** The days a group of attendance entries was about: "24, 23, 22 and 21 December". */
export function markedDays(entries: { details: Record<string, unknown> | null }[]): string | null {
  const days = [...new Set(entries.map((e) => e.details?.date).filter((d): d is string => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d)))]
    .sort()
    .reverse();
  if (days.length === 0) return null;
  const month = (day: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-IN", { month: "long", timeZone: "UTC" });
  const sameMonth = days.every((day) => day.slice(0, 7) === days[0].slice(0, 7));
  const words = days.map((day, i) => `${Number(day.slice(8))}${!sameMonth || i === days.length - 1 ? ` ${month(day)}` : ""}`);
  return words.length === 1 ? words[0] : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`;
}

/** The first day of "this week" (from Monday) or "this month", for a filter. */
export function periodStart(period: "today" | "week" | "month", today: string): string {
  if (period === "today") return today;
  if (period === "month") return `${today.slice(0, 7)}-01`;
  const date = new Date(`${today}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));
  return date.toISOString().slice(0, 10);
}
