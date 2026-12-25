import type { HomeSummary } from "@/app/api/home/summary/home-summary.types";
import type { AttendanceMonthDriver } from "@/components/attendancePage/attendancePage.types";
import type { Tone } from "@ui/styles/tone";
import { canEdit, isAdmin } from "@/lib/routePermissions";

const utcDate = (date: string) => {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};

/** "December" for a YYYY-MM-DD date. */
export function monthLong(date: string): string {
  return utcDate(date).toLocaleDateString("en-IN", { month: "long", timeZone: "UTC" });
}

/** "Tue, 8 Dec" for a YYYY-MM-DD date. */
export function dayLine(date: string): string {
  const part = (options: Intl.DateTimeFormatOptions) => utcDate(date).toLocaleDateString("en-IN", { ...options, timeZone: "UTC" });
  return `${part({ weekday: "short" })}, ${part({ day: "numeric" })} ${part({ month: "short" })}`;
}

/**
 * A driver's month so far, from the server's totals. Someone paid per trip has
 * no shifts, so no full days: their days worked stand in. Values are null while loading.
 */
export function driverMonthFigures(driver: AttendanceMonthDriver | undefined): { label: string; value: number | null }[] {
  const totals = driver?.totals;
  const perTrip = driver?.pay_type === "PER_TRIP";
  return [
    { label: perTrip ? "days worked" : "full days", value: totals ? (perTrip ? totals.days_present : totals.full_days) : null },
    { label: "absent", value: totals?.absent ?? null },
    { label: "leave", value: totals?.leave ?? null },
  ];
}

/** "Hi, Srinivas" from a full name; plain "Hi" when all we have is an email address. */
export function greeting(name: string | null): string {
  const first = name?.trim().split(/\s+/)[0];
  return first && !first.includes("@") ? `Hi, ${first}` : "Hi";
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export type NeedsYouKind = "papers" | "emis" | "close" | "attendance" | "driver";

/** One line of "Needs you today": what, where it is done, and the word on its button. */
export interface NeedsYouRow {
  id: NeedsYouKind;
  title: string;
  line: string;
  href: string;
  action: string;
  tone: Tone;
}

function papersLine(expired: number, ending: number): string {
  if (expired === 0) return "Ending in the next 30 days";
  return ending > 0 ? `${ending} more due in 30 days` : "Past the end date";
}

/**
 * The work waiting today, most urgent first, from the server's counts. A
 * count the role may not see is null and gives no row; so does zero.
 */
export function needsYouRows(s: HomeSummary["needs_you"], next?: HomeSummary["next_without_driver"]): NeedsYouRow[] {
  const rows: NeedsYouRow[] = [];
  const papers = (s.documents_expired ?? 0) + (s.documents_expiring ?? 0);
  if (papers > 0) {
    const expired = s.documents_expired ?? 0;
    rows.push({
      id: "papers",
      title: expired > 0 ? `${plural(expired, "paper", "papers")} expired` : `${plural(papers, "paper", "papers")} due`,
      line: papersLine(expired, papers - expired),
      href: "/admin/vehicles",
      action: "Renew",
      tone: expired > 0 ? "danger" : "warning",
    });
  }
  if (s.emis_overdue) {
    rows.push({ id: "emis", title: `${plural(s.emis_overdue, "EMI", "EMIs")} overdue`, line: "Loans", href: "/admin/loans", action: "Pay", tone: "danger" });
  }
  if (s.trips_to_close) {
    rows.push({ id: "close", title: `${plural(s.trips_to_close, "trip", "trips")} to close`, line: "Started before today", href: "/admin/trip-bookings", action: "Close", tone: "warning" });
  }
  if (s.drivers_unmarked) {
    rows.push({ id: "attendance", title: `${s.drivers_unmarked} not marked`, line: "Today’s attendance", href: "/admin/attendance", action: "Mark", tone: "violet" });
  }
  if (s.bookings_without_driver) {
    rows.push({
      id: "driver",
      title: s.bookings_without_driver === 1 ? "A trip needs a driver" : `${s.bookings_without_driver} trips need a driver`,
      line: next ? `${s.bookings_without_driver > 1 ? "Next: " : ""}${tripDates(next.start_date, next.end_date)} · ${next.from_location} → ${next.to_location}` : "Upcoming bookings",
      href: "/admin/trip-bookings",
      action: "Assign",
      tone: "info",
    });
  }
  return rows;
}

/** Red counts for the bottom bar and More tiles, by page href. */
export function homeCounts(s: HomeSummary["needs_you"]): Record<string, number> {
  const counts: Record<string, number> = {};
  const add = (href: string, n: number | null) => {
    if (n) counts[href] = (counts[href] ?? 0) + n;
  };
  add("/admin/trip-bookings", s.trips_to_close);
  add("/admin/attendance", s.drivers_unmarked);
  add("/admin/vehicles", s.documents_expired);
  add("/admin/loans", s.emis_overdue);
  return counts;
}

/** "12–14 Dec" or "18 Dec" for a booking's dates. */
export function tripDates(start: string, end: string | null): string {
  const fmt = (d: string, withMonth: boolean) => {
    const [y, m, day] = d.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, day)).toLocaleDateString("en-IN", {
      day: "numeric",
      ...(withMonth ? { month: "short" } : {}),
      timeZone: "UTC",
    });
  };
  if (!end || end === start) return fmt(start, true);
  if (start.slice(0, 7) === end.slice(0, 7)) return `${fmt(start, false)}–${fmt(end, true)}`;
  return `${fmt(start, true)} – ${fmt(end, true)}`;
}

export type TodayTileId = "trips" | "attendance" | "vehicles" | "papers";

/** One Today tile: what it counts and where it goes; `value` is null until the figures arrive. */
export interface TodayTile {
  id: TodayTileId;
  label: string;
  unit: string;
  value: string | null;
  tone: Tone;
  href: string;
}

/**
 * The Today tiles a role gets, known before the figures arrive so the card
 * keeps its shape while loading (the same rule as the server). Staff and
 * admins: trips waiting to be closed, vehicles, and vehicles with a
 * paper due; admins also attendance. Drivers see none of those: they have
 * their own Home (`DriverHome`).
 */
export function todayTiles(role: string | null, summary: Pick<HomeSummary, "today_stats" | "needs_you"> | null): TodayTile[] {
  if (!canEdit(role)) return [];
  const s = summary ? { ...summary.today_stats, trips_to_close: summary.needs_you.trips_to_close } : null;
  const due = s?.vehicles_papers_due ?? 0;
  const tiles: TodayTile[] = [
    { id: "trips", label: "Trips", unit: "to close", value: s ? String(s.trips_to_close ?? 0) : null, tone: "info", href: "/admin/trip-bookings?tab=to_close" },
  ];
  if (isAdmin(role)) {
    tiles.push({ id: "attendance", label: "Attendance", unit: "marked", value: s ? `${s.drivers_marked ?? 0}/${s.drivers_to_mark ?? 0}` : null, tone: "violet", href: "/admin/attendance" });
  }
  tiles.push(
    { id: "vehicles", label: "Vehicles", unit: "active", value: s ? `${s.vehicles_active ?? 0}/${s.vehicles_total ?? 0}` : null, tone: "primary", href: "/admin/vehicles" },
    {
      id: "papers",
      label: "Papers",
      unit: due === 1 ? "vehicle due" : "vehicles due",
      value: s ? String(due) : null,
      tone: due > 0 ? "danger" : "success",
      href: "/admin/vehicles?papers=due",
    },
  );
  return tiles;
}
