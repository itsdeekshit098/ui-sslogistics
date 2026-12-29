import { spacedPlate } from "@ui/utils/spacedPlate";
import { statusLabel } from "@/lib/statusLabels";
import type { ConfirmPhoneWords } from "@ui/patterns/confirmModal";
import { CANT_UNDO } from "@/lib/confirmWords";
import { formatCurrency } from "@/lib/format";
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
  booked: statusLabel("trip", "upcoming", { phone: true }).label,
  on_road: statusLabel("trip", "on_road", { phone: true }).label,
  ended: statusLabel("trip", "to_close", { phone: true }).label,
  completed: statusLabel("trip", "completed", { phone: true }).label,
  cancelled: statusLabel("trip", "cancelled", { phone: true }).label,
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

/** What a trip without a driver needs, by where it stands. */
export function noDriverHint(phase: TripPhase): string {
  if (phase === "booked") return "Assign before the trip";
  return phase === "on_road" ? "Assign one now" : "None was recorded";
}

/** How many days a trip runs (one when it has no end or ends the day it starts). */
export function tripDays(start: string, end: string | null): number {
  return end && end > start ? daysBetween(start, end) : 1;
}

export type TripTone = "success" | "primary" | "warning" | "neutral" | "danger";

/** The coloured line on a trip card: what is happening next, in words. */
export function statusLine(
  b: Pick<TripBookingWithDetails, "status" | "start_date" | "end_date" | "completed_at" | "updated_at">,
  today: string,
): { text: string; tone: TripTone } {
  const phase = tripPhase(b, today);
  const last = b.end_date && b.end_date > b.start_date ? b.end_date : b.start_date;
  if (phase === "completed") {
    const at = (b.completed_at ?? b.updated_at)?.slice(0, 10);
    return { text: at ? `Closed ${fmt(at, { day: "numeric", month: "short" })}` : "Closed", tone: "neutral" };
  }
  if (phase === "cancelled") {
    const at = b.updated_at?.slice(0, 10);
    return { text: at ? `Cancelled ${fmt(at, { day: "numeric", month: "short" })}` : "Cancelled", tone: "danger" };
  }
  if (phase === "ended") {
    const ago = daysBetween(last, today) - 1;
    return { text: ago === 1 ? "Ended yesterday" : `Ended ${ago} days ago`, tone: "warning" };
  }
  if (phase === "on_road") {
    const total = tripDays(b.start_date, b.end_date);
    if (total === 1) return { text: "On the road now", tone: "success" };
    return { text: `On the road · day ${daysBetween(b.start_date, today)} of ${total}`, tone: "success" };
  }
  const away = daysBetween(today, b.start_date) - 1;
  return { text: away === 1 ? "Starts tomorrow" : `Starts in ${away} days`, tone: "neutral" };
}

/** Monday of the week a day falls in (weeks run Monday to Sunday). */
function weekStart(date: string): string {
  const d = utc(date);
  const back = (d.getUTCDay() + 6) % 7;
  return new Date(d.getTime() - back * DAY_MS).toISOString().slice(0, 10);
}

function monthName(date: string, today: string): string {
  return fmt(date, date.slice(0, 4) === today.slice(0, 4) ? { month: "long" } : { month: "long", year: "numeric" });
}

/**
 * The heading a trip sits under. Upcoming: Today, This week, Next week, then
 * the month. To close: Ended. Done (and anything else): the month it started.
 */
export function groupHeading(date: string, today: string, tab: TripTab | null): string {
  if (tab === "to_close") return "Ended";
  if (tab === "upcoming") {
    if (date <= today) return "Today";
    const thisWeek = weekStart(today);
    const week = weekStart(date);
    if (week === thisWeek) return "This week";
    if (daysBetween(thisWeek, week) === 8) return "Next week";
  }
  return monthName(date, today);
}

/** Trips under their headings, in the order the server sent them. */
export function groupTrips<T extends { start_date: string }>(rows: T[], today: string, tab: TripTab | null): { heading: string; rows: T[] }[] {
  const groups: { heading: string; rows: T[] }[] = [];
  for (const row of rows) {
    const heading = groupHeading(row.start_date, today, tab);
    const last = groups[groups.length - 1];
    if (last && last.heading === heading) last.rows.push(row);
    else groups.push({ heading, rows: [row] });
  }
  return groups;
}

/**
 * What a phone asks before a booking is cancelled. An advance already taken is
 * money the app does nothing about, so it is said.
 */
export function cancelBookingWords(
  b: Pick<TripBookingWithDetails, "customer_name" | "from_location" | "to_location" | "start_date" | "end_date" | "advance_amount" | "vehicles" | "drivers">,
): ConfirmPhoneWords {
  const days = b.end_date && b.end_date > b.start_date ? `${shortDay(b.start_date)} to ${shortDay(b.end_date)}` : shortDay(b.start_date);
  const plate = b.vehicles?.vehicle_number;
  return {
    title: "Cancel this booking?",
    name: `${b.from_location} → ${b.to_location}`,
    lines: [
      [days, b.customer_name].filter(Boolean).join(" · "),
      [plate ? spacedPlate(plate) : null, b.drivers?.name].filter(Boolean).join(" · ") || null,
    ],
    warning:
      b.advance_amount > 0
        ? `You received ${formatCurrency(b.advance_amount)} as advance. Cancelling does not return it. Settle that with the customer.`
        : null,
    text: `It moves to Cancelled in the trip filters. ${CANT_UNDO}`,
    wideText: `The trip moves to Cancelled. ${CANT_UNDO}`,
    confirmText: "Cancel booking",
    keepText: "Keep booking",
  };
}
