import type { HomeSummary } from "@/app/api/home/summary/home-summary.types";
import type { Tone } from "@ui/styles/tone";
import { canEdit, isAdmin } from "@/lib/routePermissions";

/** "Dec" for a YYYY-MM-DD date. */
export function monthShort(date: string): string {
  const [y, m] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-IN", { month: "short", timeZone: "UTC" });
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

/**
 * The work waiting today, most urgent first, from the server's counts. A
 * count the role may not see is null and gives no row; so does zero.
 */
export function needsYouRows(s: HomeSummary["needs_you"]): NeedsYouRow[] {
  const rows: NeedsYouRow[] = [];
  const papers = (s.documents_expired ?? 0) + (s.documents_expiring ?? 0);
  if (papers > 0) {
    const expired = s.documents_expired ?? 0;
    rows.push({
      id: "papers",
      title: expired > 0 ? `${plural(expired, "paper", "papers")} expired` : `${plural(papers, "paper", "papers")} due`,
      line: expired > 0 && papers > expired ? `${papers - expired} more due in 30 days · insurance and FC` : "Insurance and FC, next 30 days",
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
      line: "Upcoming bookings",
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

export type TodayTileId = "trips" | "attendance" | "vehicles" | "papers" | "diesel";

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
 * admins: trips waiting to be closed, vehicles, and vehicles with insurance
 * or FC due; admins also attendance. Drivers see none of those, so they keep
 * the month's diesel.
 */
export function todayTiles(role: string | null, today: string, summary: Pick<HomeSummary, "today_stats" | "needs_you"> | null): TodayTile[] {
  const s = summary ? { ...summary.today_stats, trips_to_close: summary.needs_you.trips_to_close } : null;
  const tiles: TodayTile[] = [];
  const ops = canEdit(role);
  if (ops) {
    tiles.push({ id: "trips", label: "Trips", unit: "to close", value: s ? String(s.trips_to_close ?? 0) : null, tone: "info", href: "/admin/trip-bookings?tab=to_close" });
  }
  if (isAdmin(role)) {
    tiles.push({ id: "attendance", label: "Attendance", unit: "marked", value: s ? `${s.drivers_marked ?? 0}/${s.drivers_to_mark ?? 0}` : null, tone: "violet", href: "/admin/attendance" });
  }
  if (ops) {
    tiles.push({ id: "vehicles", label: "Vehicles", unit: "active", value: s ? `${s.vehicles_active ?? 0}/${s.vehicles_total ?? 0}` : null, tone: "primary", href: "/admin/vehicles" });
    const due = s?.vehicles_papers_due ?? 0;
    tiles.push({
      id: "papers",
      label: "Insurance / FC",
      unit: due === 1 ? "vehicle due" : "vehicles due",
      value: s ? String(due) : null,
      tone: due > 0 ? "danger" : "success",
      href: "/admin/vehicles?papers=due",
    });
    return tiles;
  }
  tiles.push({ id: "diesel", label: `Diesel in ${monthShort(today)}`, unit: "L", value: s ? s.diesel_litres_month.toLocaleString("en-IN") : null, tone: "orange", href: "/admin/diesel-records" });
  return tiles;
}
