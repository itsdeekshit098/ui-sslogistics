import type { TripBookingWithDetails } from "./tripBookingsPage.types";

/** Where a booking stands on a given day (YYYY-MM-DD, India). */
export type TripPhase = "booked" | "on_road" | "ended" | "completed" | "cancelled";

/** The three phone tabs; Cancelled is reached through Filters. */
export type TripTab = "upcoming" | "to_close" | "completed";

const DAY_MS = 86_400_000;

/** A date-only string as a UTC midnight, so no time zone shifts the day. */
function utc(date: string): Date {
  return new Date(`${date}T00:00:00Z`);
}

function fmt(date: string, opts: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("en-IN", { ...opts, timeZone: "UTC" }).format(utc(date));
}

/** The day before `date`. */
export function previousDay(date: string): string {
  return new Date(utc(date).getTime() - DAY_MS).toISOString().slice(0, 10);
}

/** Days from `from` to `to`, counting both. */
export function daysBetween(from: string, to: string): number {
  return Math.round((utc(to).getTime() - utc(from).getTime()) / DAY_MS) + 1;
}

/** "Fri 4 Dec". */
export function shortDay(date: string): string {
  const weekday = fmt(date, { weekday: "short" });
  return `${weekday} ${fmt(date, { day: "numeric", month: "short" })}`;
}

/** A list heading: "Today · Fri 4 Dec", "Tomorrow · Sat 5 Dec", "Yesterday · …" or "Mon 7 Dec". */
export function dayHeading(date: string, today: string): string {
  const label = shortDay(date);
  if (date === today) return `Today · ${label}`;
  if (date === previousDay(today)) return `Yesterday · ${label}`;
  if (previousDay(date) === today) return `Tomorrow · ${label}`;
  return label;
}

/** "Fri 4 Dec → Sat 5 Dec · 2 days" or "Sat 5 Dec · 1 day". */
export function dateRange(start: string, end: string | null): string {
  const last = end && end > start ? end : start;
  const days = daysBetween(start, last);
  const span = last === start ? shortDay(start) : `${shortDay(start)} → ${shortDay(last)}`;
  return `${span} · ${days} ${days === 1 ? "day" : "days"}`;
}

export function tripPhase(b: Pick<TripBookingWithDetails, "status" | "start_date" | "end_date">, today: string): TripPhase {
  if (b.status === "completed") return "completed";
  if (b.status === "cancelled") return "cancelled";
  const last = b.end_date && b.end_date > b.start_date ? b.end_date : b.start_date;
  if (last < today) return "ended";
  if (b.start_date <= today) return "on_road";
  return "booked";
}

export const PHASE_LABEL: Record<TripPhase, string> = {
  booked: "Confirmed",
  on_road: "On the road",
  ended: "Ended",
  completed: "Completed",
  cancelled: "Cancelled",
};

/** Bookings grouped under their start day, in the order the server sent them. */
export function groupByDay<T extends { start_date: string }>(rows: T[]): { date: string; rows: T[] }[] {
  const groups: { date: string; rows: T[] }[] = [];
  for (const row of rows) {
    const last = groups[groups.length - 1];
    if (last && last.date === row.start_date) last.rows.push(row);
    else groups.push({ date: row.start_date, rows: [row] });
  }
  return groups;
}

/** What is still to collect before closing: the quote less the advance, never below zero. */
export function balanceDue(b: Pick<TripBookingWithDetails, "quoted_amount" | "advance_amount">): number | null {
  if (b.quoted_amount == null) return null;
  return Math.max(b.quoted_amount - (b.advance_amount || 0), 0);
}

export { telHref } from "@/lib/format";
