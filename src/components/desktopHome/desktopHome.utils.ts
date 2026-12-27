import type { ReactNode } from "react";
import type { HomeDetails } from "@/app/api/home/details/home-details.types";
import type { HomeSummary } from "@/app/api/home/summary/home-summary.types";
import { isMarked, markLabel } from "@/components/attendancePage/attendancePage.utils";
import { type AttendanceMark, type AttendanceMonthDriver } from "@/components/attendancePage/attendancePage.types";
import { needsYouRows } from "@/components/mobileDashboard/mobileDashboard.utils";
import { addDays, parseDate } from "@/lib/dateOnly";
import { canEdit, isAdmin } from "@/lib/routePermissions";
import { formatCurrency } from "@ui/utils/formatCurrency";
import { plateText } from "@ui/utils/spacedPlate";
import type { Tone } from "@ui/styles/tone";

const SMALL = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const inWords = (n: number) => SMALL[n] ?? String(n);
const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** "A", "A and B", "A, B and C". */
export function joinNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/** The same, naming three at most: "A, B, C and 4 more". */
export function shortNames(names: string[]): string {
  return names.length > 4 ? `${names.slice(0, 3).join(", ")} and ${names.length - 3} more` : joinNames(names);
}

/** "Thursday, 24 December 2026" for a YYYY-MM-DD date. */
export function longDate(date: string): string {
  const part = (o: Intl.DateTimeFormatOptions) => parseDate(date).toLocaleDateString("en-IN", { ...o, timeZone: "UTC" });
  return `${part({ weekday: "long" })}, ${part({ day: "numeric" })} ${part({ month: "long" })} ${part({ year: "numeric" })}`;
}

/** Which vehicles have papers that ended: "TS 09 UD 0456 has two, TS 08 UA 7733 and TS 09 UC 1187 one each". */
export function papersEndedLine(list: HomeDetails["papers_ended"]): string {
  if (list.length > 4) return shortNames(list.map((v) => plateText(v.vehicle_number)));
  const counts = [...new Set(list.map((v) => v.count))].sort((a, b) => b - a);
  return counts
    .map((n, i) => {
      const plates = list.filter((v) => v.count === n).map((v) => plateText(v.vehicle_number));
      const each = plates.length > 1;
      return `${joinNames(plates)}${i === 0 ? (each ? " have" : " has") : ""} ${inWords(n)}${each ? " each" : ""}`;
    })
    .join(", ");
}

export type HomeRowId = "emis" | "papers" | "close" | "attendance" | "driver" | "interest" | "repairs";

/** One line of "Needs you today" on desktop. */
export interface HomeRow {
  id: HomeRowId;
  title: string;
  line: string;
  href: string;
  action: string;
  tone: Tone;
}

const TONE: Record<HomeRowId, Tone> = { emis: "danger", papers: "danger", close: "warning", attendance: "warning", driver: "warning", interest: "warning", repairs: "warning" };

/**
 * What waits today, with the names behind each count. The counts come from the
 * same summary the phone's Home and the menu use; `details` adds the names, and
 * when it has not arrived (or failed) each row keeps the phone's shorter line.
 */
export function homeRows(summary: HomeSummary, details: HomeDetails | null, role: string | null): HomeRow[] {
  const need = summary.needs_you;
  const short = new Map(needsYouRows(need, summary.next_without_driver).map((r) => [r.id as string, r]));
  const rows: HomeRow[] = [];
  const add = (id: HomeRowId, title: string, line: string, extra?: Partial<HomeRow>) =>
    rows.push({ id, title, line, href: short.get(id)?.href ?? "/admin", action: short.get(id)?.action ?? "Open", tone: TONE[id], ...extra });

  if (need.emis_overdue) {
    const oldest = details?.money?.oldest_overdue_emi;
    const amount = summary.money ? formatCurrency(summary.money.emis_overdue_amount) : "";
    add(
      "emis",
      need.emis_overdue === 1 ? "1 EMI is overdue" : `${need.emis_overdue} EMIs are overdue`,
      [amount, oldest ? `${need.emis_overdue === 1 ? "" : "oldest is "}${oldest.lender}, ${count(oldest.days_late, "day", "days")} late` : ""].filter(Boolean).join(" · "),
      { href: "/admin/loans?tab=calendar" },
    );
  }
  const ended = need.documents_expired ?? 0;
  const ending = need.documents_expiring ?? 0;
  if (ended > 0) {
    add("papers", ended === 1 ? "1 paper has ended" : `${ended} papers have ended`, details?.papers_ended.length ? papersEndedLine(details.papers_ended) : (short.get("papers")?.line ?? ""));
  } else if (ending > 0) {
    add("papers", ending === 1 ? "1 paper ends soon" : `${ending} papers end soon`, "In the next 30 days", { tone: "warning" });
  }
  if (need.trips_to_close) {
    const close = details?.to_close;
    const names = close ? shortNames(close.customers) : "";
    add(
      "close",
      need.trips_to_close === 1 ? "1 trip is waiting to be closed" : `${need.trips_to_close} trips are waiting to be closed`,
      !names ? "Started before today" : close?.to_collect ? `${formatCurrency(close.to_collect)} still to collect from ${names}` : names,
      { href: "/admin/trip-bookings?tab=to_close" },
    );
  }
  if (need.bookings_without_driver) {
    add("driver", need.bookings_without_driver === 1 ? "A trip needs a driver" : `${need.bookings_without_driver} trips need a driver`, short.get("driver")?.line ?? "", {
      href: summary.next_without_driver ? `/admin/trip-bookings?booking_id=${summary.next_without_driver.id}` : "/admin/trip-bookings",
    });
  }
  if (need.drivers_unmarked) {
    const { drivers_marked, drivers_to_mark } = summary.today_stats;
    add(
      "attendance",
      need.drivers_unmarked === 1 ? "1 driver is not marked today" : `${need.drivers_unmarked} drivers are not marked today`,
      `${drivers_marked ?? 0} of ${drivers_to_mark ?? 0} done. Per-trip drivers are not counted`,
    );
  }
  const interest = details?.money?.interest_due;
  if (interest) {
    add("interest", `${formatCurrency(interest.amount)} interest is due`, interest.count === 1 ? `${interest.name}, private loan` : `${interest.name} and ${count(interest.count - 1, "other private loan", "other private loans")}`, {
      href: interest.count === 1 ? `/admin/fundings/${interest.funding_id}` : "/admin/loans?tab=fundings",
      action: "Pay",
    });
  }
  // The office's own list is shorter, so open repairs get a line; admins see the count under Vehicles.
  const repairs = details?.repairs;
  if (repairs?.oldest && canEdit(role) && !isAdmin(role)) {
    const { issue, vehicle_number, days_open } = repairs.oldest;
    const since = days_open === 0 ? "since today" : `for ${count(days_open, "day", "days")}`;
    add(
      "repairs",
      repairs.open === 1 ? `1 repair has been open ${since}` : `${repairs.open} repairs are open`,
      [repairs.open === 1 ? "" : "Oldest:", [issue, vehicle_number && plateText(vehicle_number)].filter(Boolean).join(", ")].filter(Boolean).join(" "),
      { href: "/admin/repair-records" },
    );
  }
  return rows;
}

/** The label and value pairs of a side card; a null value is still loading. */
export interface Figure {
  label: string;
  value: ReactNode | null;
  href?: string;
}

/** Monday to today, YYYY-MM-DD each. */
export function weekSoFar(today: string): string[] {
  const weekday = (parseDate(today).getUTCDay() + 6) % 7;
  return Array.from({ length: weekday + 1 }, (_, i) => addDays(today, i - weekday));
}

export interface WeekDay {
  date: string;
  day: string;
  label: string;
  tone: Tone;
}

/** One box of the driver's week: "Mon 21 / Full day". */
export function weekDay(date: string, today: string, driver: Pick<AttendanceMonthDriver, "shift_count" | "pay_type">, mark: AttendanceMark | undefined): WeekDay {
  const day = date === today ? "Today" : `${parseDate(date).toLocaleDateString("en-IN", { weekday: "short", timeZone: "UTC" })} ${Number(date.slice(8))}`;
  if (!mark || !isMarked(mark)) return { date, day, label: "Not marked", tone: "neutral" };
  if (mark.status === "ABSENT") return { date, day, label: "Absent", tone: "danger" };
  if (mark.status === "LEAVE" || mark.status === "HOLIDAY") return { date, day, label: mark.status === "LEAVE" ? "Leave" : "Holiday", tone: "warning" };
  const full = driver.pay_type === "PER_TRIP" || mark.shifts.length >= driver.shift_count;
  return { date, day, label: full ? markLabel(mark, driver.shift_count) : joinNames(mark.shifts), tone: "success" };
}
