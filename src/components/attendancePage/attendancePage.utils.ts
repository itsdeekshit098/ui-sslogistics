import { addMonths, parseDate } from "@/lib/dateOnly";
import {
  DEFAULT_SHIFT_COUNT,
  SHIFTS,
  shiftsFor,
  type AttendanceDayDriver,
  type AttendanceFilter,
  type AttendanceMark,
  type AttendanceMonth,
  type OffStatus,
  type Shift,
  type ShiftCount,
} from "./attendancePage.types";

export const EMPTY_MARK: AttendanceMark = { shifts: [], status: null };

/** A full day for a driver who runs [count] shifts: all of theirs. */
export function fullDayFor(count: ShiftCount = DEFAULT_SHIFT_COUNT): AttendanceMark {
  return { shifts: shiftsFor(count), status: null };
}

/** A three-shift full day, for callers with no driver in hand. */
export const FULL_DAY: AttendanceMark = fullDayFor(DEFAULT_SHIFT_COUNT);

/**
 * The shift buttons to offer for one driver: their own shifts, plus any shift
 * already stored on the mark. A count cut part-way through a month leaves the
 * month's earlier marks on shifts the driver no longer runs; without this the
 * extra shift would be counted but have no button to see or clear it.
 */
export function shiftsToShow(count: ShiftCount, mark: AttendanceMark): Shift[] {
  const own = shiftsFor(count);
  return SHIFTS.filter((s) => own.includes(s) || mark.shifts.includes(s));
}

export function isMarked(mark: AttendanceMark): boolean {
  return mark.shifts.length > 0 || mark.status !== null;
}

/** True for a PER_TRIP driver's shift-less "Present" mark. */
export function isShiftlessPresent(mark: AttendanceMark): boolean {
  return mark.status === "PRESENT" && mark.shifts.length === 0;
}

/**
 * A full day is all of *this driver's* shifts, so a two-shift driver on
 * A + B is a full day, exactly as a three-shift driver on A + B + C.
 */
export function isFullDay(
  mark: AttendanceMark,
  count: ShiftCount = DEFAULT_SHIFT_COUNT,
): boolean {
  return mark.shifts.length === count;
}

export function sameMark(a: AttendanceMark, b: AttendanceMark): boolean {
  return a.status === b.status && a.shifts.join("") === b.shifts.join("");
}

/** Adds or removes one shift; picking a shift always clears absent/leave. */
export function toggleShift(mark: AttendanceMark, shift: Shift): AttendanceMark {
  const has = mark.shifts.includes(shift);
  return {
    shifts: SHIFTS.filter((s) => (s === shift ? !has : mark.shifts.includes(s))),
    status: null,
  };
}

export function markLabel(
  mark: AttendanceMark,
  count: ShiftCount = DEFAULT_SHIFT_COUNT,
): string {
  if (mark.status === "ABSENT") return "Absent";
  if (mark.status === "LEAVE") return "On leave";
  if (mark.status === "HOLIDAY") return "Holiday";
  // Shifts first: a day with shifts is described by them, whatever the status says.
  if (mark.shifts.length > 0 && isFullDay(mark, count)) return "Full day";
  if (mark.shifts.length > 1) return `Shifts ${mark.shifts.join(" + ")}`;
  if (mark.shifts.length === 1) return `Shift ${mark.shifts[0]}`;
  if (mark.status === "PRESENT") return "Present";
  return "Not marked";
}

export function matchesFilter(mark: AttendanceMark, filter: AttendanceFilter): boolean {
  if (filter === "all") return true;
  if (filter === "unmarked") return !isMarked(mark);
  if (filter === "present") return mark.shifts.length > 0 || mark.status === "PRESENT";
  // "Off" means a day the driver didn't work and wasn't paid full salary
  // for by default — Holiday is excluded, since it's a paid non-working day,
  // not a gap in the roster the way Absent/Leave are.
  if (filter === "off") return mark.status === "ABSENT" || mark.status === "LEAVE";
  if (filter === "holiday") return mark.status === "HOLIDAY";
  return mark.shifts.includes(filter);
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}

// Shared with the Salaries page, so it lives in lib; re-exported to keep
// this module's existing imports working.
export { addMonths };

/** Every date in a YYYY-MM month, in order. */
export function datesInMonth(month: string): string[] {
  const [year, m] = month.split("-").map(Number);
  const count = new Date(Date.UTC(year, m, 0)).getUTCDate();
  return Array.from({ length: count }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`);
}

/** 0 = Sunday. */
export function weekday(date: string): number {
  return parseDate(date).getUTCDay();
}

/** "Sun, 11 Oct" — the year is left to the month heading and date picker. */
export function formatDayLabel(date: string): string {
  return parseDate(date).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

/** "Sunday" */
export function formatWeekday(date: string): string {
  return parseDate(date).toLocaleDateString("en-IN", { weekday: "long", timeZone: "UTC" });
}

/** "Oct 2026" — the phone header has no room for the full month name. */
export function formatMonthShort(month: string): string {
  return parseDate(`${month}-01`).toLocaleDateString("en-IN", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Under the date on a phone: "Today", "Yesterday" or "3 days ago". */
export function daysAgoLabel(date: string, today: string): string {
  const days = Math.round((parseDate(today).getTime() - parseDate(date).getTime()) / 86_400_000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  return `${days} days ago`;
}

// ─── What each button does to a mark ───

export const OFF_STATUSES = ["ABSENT", "LEAVE", "HOLIDAY"] as const;
export const OFF_LABEL: Record<Exclude<OffStatus, "PRESENT">, string> = { ABSENT: "Absent", LEAVE: "Leave", HOLIDAY: "Holiday" };

/** Absent, leave and holiday toggle off when pressed again, and always clear any shifts. */
export function withOff(mark: AttendanceMark, status: (typeof OFF_STATUSES)[number]): AttendanceMark {
  return mark.status === status ? EMPTY_MARK : { shifts: [], status };
}

/** A full day is this driver's own shifts, so a 2-shift driver gets A + B. */
export function withFullDay(mark: AttendanceMark, count: ShiftCount): AttendanceMark {
  return isFullDay(mark, count) ? EMPTY_MARK : fullDayFor(count);
}

/** Present (no shifts) toggles off when pressed again, for a PER_TRIP driver. */
export function withShiftlessPresent(mark: AttendanceMark): AttendanceMark {
  return isShiftlessPresent(mark) ? EMPTY_MARK : { shifts: [], status: "PRESENT" };
}

/** Green for worked, red for absent, amber for leave or a holiday; null when nothing is marked. */
export function markTone(mark: AttendanceMark): "good" | "bad" | "warn" | null {
  if (mark.status === "ABSENT") return "bad";
  if (mark.status === "LEAVE" || mark.status === "HOLIDAY") return "warn";
  return isMarked(mark) ? "good" : null;
}

/** One day in the desktop register: "✓" a full day, "AB" some shifts, or a letter. */
export function markLetters(mark: AttendanceMark, count: ShiftCount): string {
  if (mark.status) return { ABSENT: "A", LEAVE: "L", HOLIDAY: "H", PRESENT: "P" }[mark.status];
  if (mark.shifts.length === 0) return "·";
  return isFullDay(mark, count) ? "✓" : mark.shifts.join("");
}

/**
 * The figures over the desktop's day. Only monthly drivers count as marked or
 * not marked, since nothing is lost by leaving a per-trip driver blank.
 */
export function dayTally(drivers: Pick<AttendanceDayDriver, "driver_id" | "pay_type">[], markOf: (id: number) => AttendanceMark) {
  const all = drivers.map((d) => ({ mark: markOf(d.driver_id), monthly: d.pay_type !== "PER_TRIP" }));
  const count = (test: (mark: AttendanceMark) => boolean, monthlyOnly = false) => all.filter((d) => (d.monthly || !monthlyOnly) && test(d.mark)).length;
  const present = (m: AttendanceMark) => markTone(m) === "good";
  const absent = (m: AttendanceMark) => m.status === "ABSENT";
  return {
    monthly: all.filter((d) => d.monthly).length,
    marked: count(isMarked, true),
    monthlyPresent: count(present, true),
    monthlyAbsent: count(absent, true),
    monthlyOff: count((m) => markTone(m) === "warn", true),
    present: count(present),
    absent: count(absent),
    leave: count((m) => m.status === "LEAVE"),
    holiday: count((m) => m.status === "HOLIDAY"),
  };
}

/** True when more than half the days so far, across active monthly drivers, have no mark. */
export function mostlyUnmarked(data: AttendanceMonth): boolean {
  const days = datesInMonth(data.month).filter((date) => date <= data.today);
  const drivers = data.drivers.filter((d) => d.is_active && d.pay_type !== "PER_TRIP");
  const blank = drivers.reduce((sum, d) => sum + days.filter((date) => !isMarked(d.days[date] ?? EMPTY_MARK)).length, 0);
  return blank * 2 > days.length * drivers.length;
}
