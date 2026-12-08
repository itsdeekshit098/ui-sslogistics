import type { AttendanceDayDriver } from "@/components/attendancePage/attendancePage.types";
import type { Driver } from "./driversPage.types";

export type TodayKind = "full" | "part" | "unmarked" | "absent" | "leave" | "holiday" | "present";

export interface DriverToday {
  kind: TodayKind;
  /** "Today: full day", "Today: shift A", "Today: not marked". */
  line: string;
  tone: "muted" | "danger" | "warning";
}

/**
 * What a driver's row says about today, from the attendance the server holds
 * for its own today (IST). Null when today hasn't loaded or the driver isn't
 * on the roll call (an inactive driver).
 */
export function driverToday(mark: AttendanceDayDriver | undefined): DriverToday | null {
  if (!mark) return null;
  if (mark.status === "ABSENT") return { kind: "absent", line: "Today: absent", tone: "danger" };
  if (mark.status === "LEAVE") return { kind: "leave", line: "Today: on leave", tone: "warning" };
  if (mark.status === "HOLIDAY") return { kind: "holiday", line: "Today: holiday", tone: "muted" };
  if (mark.status === "PRESENT") return { kind: "present", line: "Today: present", tone: "muted" };
  if (mark.shifts.length === 0) return { kind: "unmarked", line: "Today: not marked", tone: "warning" };
  if (mark.shifts.length >= mark.shift_count) return { kind: "full", line: "Today: full day", tone: "muted" };
  const shifts = [...mark.shifts].sort();
  return {
    kind: "part",
    line: `Today: ${shifts.length === 1 ? "shift" : "shifts"} ${shifts.join(", ")}`,
    tone: "muted",
  };
}

/**
 * The line under today: where the driver is from, then what is unusual about
 * them (fewer shifts, paid per trip) or else their licence number.
 */
export function driverFactsLine(driver: Pick<Driver, "place" | "dl_number">, mark: AttendanceDayDriver | undefined): string | null {
  let special: string | null = null;
  if (mark?.pay_type === "PER_TRIP") special = "paid per trip";
  else if (mark && mark.shift_count < 3) special = `runs ${mark.shift_count} ${mark.shift_count === 1 ? "shift" : "shifts"} a day`;
  const facts = [driver.place, special ?? (driver.dl_number ? `DL ${driver.dl_number}` : null)].filter(Boolean);
  return facts.length ? facts.join(" · ") : null;
}
