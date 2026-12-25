"use client";

import React from "react";
import { PhoneMonthList } from "./attendancePhone";
import {
  shiftsFor,
  type AttendanceMark,
  type AttendanceMonth,
  type AttendanceMonthDriver,
} from "./attendancePage.types";
import { EMPTY_MARK, datesInMonth, markLabel, weekday } from "./attendancePage.utils";
import type { ShiftCount } from "./attendancePage.types";
import { PlainTableBody, PlainTableHead, PlainTableRow } from "@ui/components/plainTable";
import { Box2, Box3, Row, Row2, Row3, Row4, Row5, Row6, Row7, StyledPlainTable, StyledPlainTableCell, StyledPlainTableCell2, StyledPlainTableCell3, StyledPlainTableCell4, StyledPlainTableCell5, StyledPlainTableCell6, StyledPlainTableHeaderCell, StyledPlainTableHeaderCell2, StyledPlainTableHeaderCell3, StyledPlainTableRow, Text2, Text3, Text4, Text5 } from "./attendanceMonthView.styled";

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

const WEEKDAY_INITIALS = ["S", "M", "T", "W", "T", "F", "S"];

/**
 * One day in the register: three bars for A, B and C, or a tinted A / L for
 * absent and leave. The same mark is used in the desktop grid and the phone
 * calendar so the two read identically.
 */
function MarkCell({
  mark,
  label,
  onClick,
  shiftCount,
}: {
  mark: AttendanceMark;
  label: string;
  onClick: () => void;
  /** This driver's shifts: a 2-shift driver shows two dots, not three. */
  shiftCount: ShiftCount;
}) {
  return (
    <Row
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      $statusABSENT={Boolean(mark.status === "ABSENT")}
      $statusHOLIDAY={Boolean((mark.status === "LEAVE" || mark.status === "HOLIDAY"))}
      $statusPRESENT={Boolean(mark.status === "PRESENT")}
    >
      {mark.status === "ABSENT" && "A"}
      {mark.status === "LEAVE" && "L"}
      {mark.status === "HOLIDAY" && "H"}
      {/* Shift-less present, for a PER_TRIP driver with no shifts to show. */}
      {mark.status === "PRESENT" && "P"}
      {!mark.status &&
        shiftsFor(shiftCount).map((shift) => (
          <Text2
            key={shift}
            $includesShift={Boolean(mark.shifts.includes(shift))}
          />
        ))}
    </Row>
  );
}

function Legend() {
  return (
    <Row2>
      <Row3>
        <Row4>
          <Text3 />
          <Text4 />
          <Text4 />
        </Row4>
        Shifts A · B · C
      </Row3>
      <Row3>
        <Row5>
          A
        </Row5>
        Absent
      </Row3>
      <Row3>
        <Row6>
          L
        </Row6>
        Leave
      </Row3>
      <Row3>
        <Row6>
          H
        </Row6>
        Holiday (paid)
      </Row3>
      <Row3>
        <Row7>
          P
        </Row7>
        Present (per-trip driver)
      </Row3>
    </Row2>
  );
}

export function AttendanceMonthView({ data, isMobile, canMark, onOpenDay, onEditShiftCount }: AttendanceMonthViewProps) {
  const dates = datesInMonth(data.month);
  return isMobile ? (
    <PhoneMonthList data={data} canMark={canMark} onOpenDay={onOpenDay} onEditShiftCount={onEditShiftCount} />
  ) : (
    <DesktopRegister data={data} dates={dates} onOpenDay={onOpenDay} />
  );
}

interface MonthLayoutProps {
  data: AttendanceMonth;
  dates: string[];
  onOpenDay: (date: string) => void;
}

// ─── Desktop: the muster roll — drivers down, days across ───

function DesktopRegister({ data, dates, onOpenDay }: MonthLayoutProps) {

  return (
    <Box2>
      <Legend />
      {/* Scrolls both ways inside its own box so, with 30–40 drivers, the day
          numbers stay on screen as well as the names. */}
      <Box3>
        <StyledPlainTable>
          <PlainTableHead>
            <PlainTableRow>
              <StyledPlainTableHeaderCell>
                Driver
              </StyledPlainTableHeaderCell>
              {dates.map((date) => (
                <StyledPlainTableHeaderCell2
                  key={date}
                  $weekdayDate={Boolean(weekday((date)) === 0)}
                  $dataToday={Boolean((date) === data.today)}
                >
                  {Number(date.slice(8))}
                  <Text5>
                    {WEEKDAY_INITIALS[weekday(date)]}
                  </Text5>
                </StyledPlainTableHeaderCell2>
              ))}
              {["Days", "Full", "Shifts", "Abs", "Lv", "Hol"].map((heading, i) => (
                <StyledPlainTableHeaderCell3
                  key={heading}
                  $i={Boolean(i === 0)}
                >
                  {heading}
                </StyledPlainTableHeaderCell3>
              ))}
            </PlainTableRow>
          </PlainTableHead>
          <PlainTableBody>
            {data.drivers.map((driver) => (
              <StyledPlainTableRow key={driver.driver_id} className="group">
                <StyledPlainTableCell>
                  {driver.name}
                </StyledPlainTableCell>
                {dates.map((date) => {
                  const mark = driver.days[date] ?? EMPTY_MARK;
                  return (
                    <StyledPlainTableCell2
                      key={date}
                      $weekdayDate={Boolean(weekday((date)) === 0)}
                      $dataToday={Boolean((date) === data.today)}
                    >
                      {date <= data.today && (
                        <MarkCell
                          mark={mark}
                          label={`${driver.name}, ${Number(date.slice(8))}: ${markLabel(mark, driver.shift_count)}`}
                          shiftCount={driver.shift_count}
                          onClick={() => onOpenDay(date)}
                        />
                      )}
                    </StyledPlainTableCell2>
                  );
                })}
                <StyledPlainTableCell3>
                  {driver.totals.days_present}
                </StyledPlainTableCell3>
                <StyledPlainTableCell4>
                  {driver.totals.full_days}
                </StyledPlainTableCell4>
                <StyledPlainTableCell5>
                  {driver.totals.shifts}
                </StyledPlainTableCell5>
                <StyledPlainTableCell6
                  $totalsAbsent={Boolean(driver.totals.absent >= 3)}
                >
                  {driver.totals.absent}
                </StyledPlainTableCell6>
                <StyledPlainTableCell4>
                  {driver.totals.leave}
                </StyledPlainTableCell4>
                <StyledPlainTableCell4>
                  {driver.totals.holiday}
                </StyledPlainTableCell4>
              </StyledPlainTableRow>
            ))}
          </PlainTableBody>
        </StyledPlainTable>
      </Box3>
    </Box2>
  );
}

// ─── Phone: a card per driver with the month as one strip ───
