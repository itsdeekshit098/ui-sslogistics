"use client";

import { DesktopRegister } from "./attendanceDesktop";
import { PhoneMonthList } from "./attendancePhone";
import type { AttendanceMonth, AttendanceMonthDriver } from "./attendancePage.types";

export interface AttendanceMonthViewProps {
  data: AttendanceMonth;
  isMobile: boolean;
  /** Whether this role may change marks; only the wording under a calendar changes. */
  canMark: boolean;
  /** Opens a date in the daily view for marking. */
  onOpenDay: (date: string) => void;
  /** Phones: opens "shifts per day" from a driver's card. Omitted for roles that may not set it. */
  onEditShiftCount?: (driver: AttendanceMonthDriver) => void;
}

export function AttendanceMonthView({ data, isMobile, canMark, onOpenDay, onEditShiftCount }: AttendanceMonthViewProps) {
  return isMobile ? (
    <PhoneMonthList data={data} canMark={canMark} onOpenDay={onOpenDay} onEditShiftCount={onEditShiftCount} />
  ) : (
    <DesktopRegister data={data} onOpenDay={onOpenDay} />
  );
}
