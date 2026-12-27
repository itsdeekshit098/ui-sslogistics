"use client";

import { DesktopDayList } from "./attendanceDesktop";
import { PhoneDayList } from "./attendancePhone";
import type { AttendanceDayDriver, AttendanceMark } from "./attendancePage.types";

export interface AttendanceDayListProps {
  drivers: AttendanceDayDriver[];
  marks: Record<number, AttendanceMark>;
  /** False for a date this role may not change — every control is disabled. */
  editable: boolean;
  /** True for a role that never marks; it then sees each mark in words, with no buttons. */
  readOnly?: boolean;
  isMobile: boolean;
  onChange: (driverId: number, mark: AttendanceMark) => void;
  /** Opens "shifts per day" for a driver. Omitted for roles that may not set it. */
  onEditShiftCount?: (driver: AttendanceDayDriver) => void;
}

/**
 * One row per driver. Colour carries meaning here, not decoration: green is
 * present, red is absent, amber is leave, a holiday or not yet marked. Blue is
 * kept for things you act on. A PER_TRIP driver gets no shift controls, just
 * Present / Absent / Leave / Holiday, since which shift they drove doesn't
 * affect their pay.
 */
export function AttendanceDayList({ isMobile, ...props }: AttendanceDayListProps) {
  return isMobile ? <PhoneDayList {...props} /> : <DesktopDayList {...props} />;
}
