import type { BadgeVariant } from "@ui/components/badge";
import type { Tone } from "@ui/styles/tone";
import { addDays } from "@/lib/dateOnly";
import { statusLabel } from "@/lib/statusLabels";
import { getDefaultTripBookingFilters, type TripBookingFilters, type TripBookingWithDetails } from "./tripBookingsPage.types";
import { previousDay, statusLine, tripPhase, type TripPhase } from "./tripBookingsPhone.utils";

/** The desktop's tabs. "All" keeps every status in one list, for a search. */
export type DesktopTripTab = "to_close" | "upcoming" | "completed" | "cancelled" | "all";

export const DESKTOP_TABS: DesktopTripTab[] = ["to_close", "upcoming", "completed", "cancelled", "all"];

/** The list a tab shows, keeping the search and the dates. */
export function filtersForDesktopTab(tab: DesktopTripTab, today: string, keep: Partial<TripBookingFilters> = {}): TripBookingFilters {
  const base: TripBookingFilters = {
    ...getDefaultTripBookingFilters(),
    search: keep.search ?? "",
    daysFrom: keep.daysFrom,
    daysTo: keep.daysTo,
    pageSize: keep.pageSize ?? getDefaultTripBookingFilters().pageSize,
  };
  switch (tab) {
    case "to_close":
      // Confirmed trips that started before today, as the count on the tab.
      return { ...base, status: "confirmed", toDate: previousDay(today) };
    case "upcoming":
      return { ...base, status: "confirmed", upcoming: true };
    default:
      return { ...base, status: tab };
  }
}

/** The tab a trip is found under. */
export function desktopTabOf(b: Pick<TripBookingWithDetails, "status" | "start_date">, today: string): DesktopTripTab {
  if (b.status !== "confirmed") return b.status;
  return b.start_date < today ? "to_close" : "upcoming";
}

const DAY = (date: string, withMonth: boolean, withYear: boolean) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    ...(withMonth ? { month: "short" } : {}),
    ...(withYear ? { year: "numeric" } : {}),
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));

/** "12 – 14 Dec", "30 Nov – 2 Dec", "18 Dec"; the year only when it is not this one, or when asked for. */
export function shortSpan(start: string, end: string | null, today: string, alwaysYear = false): string {
  const last = end && end > start ? end : start;
  const year = alwaysYear || last.slice(0, 4) !== today.slice(0, 4) || start.slice(0, 4) !== today.slice(0, 4);
  if (last === start) return DAY(start, true, year);
  const sameMonth = start.slice(0, 7) === last.slice(0, 7);
  const sameYear = start.slice(0, 4) === last.slice(0, 4);
  return `${DAY(start, !sameMonth, year && !sameYear)} – ${DAY(last, true, year)}`;
}

/** The quiet line under a trip's dates, and its colour. */
export function dateNote(b: Pick<TripBookingWithDetails, "status" | "start_date" | "end_date" | "completed_at" | "updated_at">, today: string): { text: string; tone?: Tone } | null {
  if (b.status !== "confirmed") return null;
  const phase = tripPhase(b, today);
  const { text } = statusLine(b, today);
  return { text, tone: phase === "ended" ? "danger" : phase === "on_road" ? "success" : undefined };
}

const PHASE_STATE = { booked: "upcoming", on_road: "on_road", ended: "to_close", completed: "completed", cancelled: "cancelled" } as const satisfies Record<TripPhase, string>;

export function desktopPhase(phase: TripPhase): { label: string; variant: BadgeVariant } {
  return statusLabel("trip", PHASE_STATE[phase]);
}

export type QuickDates = "week" | "month" | "last_month" | "choose";

const firstOf = (date: string) => `${date.slice(0, 7)}-01`;

/** The two days a quick choice stands for. Weeks run Monday to Sunday. */
export function quickRange(choice: Exclude<QuickDates, "choose">, today: string): { from: string; to: string } {
  if (choice === "week") {
    const weekday = new Date(`${today}T00:00:00Z`).getUTCDay();
    const from = addDays(today, -((weekday + 6) % 7));
    return { from, to: addDays(from, 6) };
  }
  if (choice === "last_month") {
    const to = previousDay(firstOf(today));
    return { from: firstOf(to), to };
  }
  const from = firstOf(today);
  return { from, to: previousDay(firstOf(addDays(from, 32))) };
}

/** Which quick choice two days are, "choose" when none. */
export function quickChoiceOf(from: string, to: string, today: string): QuickDates {
  for (const choice of ["week", "month", "last_month"] as const) {
    const r = quickRange(choice, today);
    if (r.from === from && r.to === to) return choice;
  }
  return "choose";
}
