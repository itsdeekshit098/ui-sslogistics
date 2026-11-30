"use client";

import React, { useState } from "react";
import { Badge } from "@ui/components/badge";
import { CheckIcon, MoreHorizontalIcon, SettingsIcon, XIcon } from "@ui/icons";
import {
  type AttendanceDayDriver,
  type AttendanceMark,
  type OffStatus,
  type ShiftCount,
} from "./attendancePage.types";
import {
  EMPTY_MARK,
  fullDayFor,
  initials,
  isFullDay,
  isMarked,
  isShiftlessPresent,
  markLabel,
  shiftsToShow,
  toggleShift,
} from "./attendancePage.utils";
import { Text } from "@ui/components/text";
import { Box2, Box3, Box4, Box5, Box6, Box7, Pressable, Pressable2, Pressable3, Row, Row10, Row11, Row12, Row13, Row14, Row15, Row16, Row17, Row2, Row3, Row4, Row5, Row6, Row7, Row8, Row9, Stack, StyledList, Row18 } from "./attendanceDayList.styled";

export interface AttendanceDayListProps {
  drivers: AttendanceDayDriver[];
  marks: Record<number, AttendanceMark>;
  /** False for a date this role may not change — every control is disabled. */
  editable: boolean;
  isMobile: boolean;
  onChange: (driverId: number, mark: AttendanceMark) => void;
  /** Opens "shifts per day" for a driver. Omitted for roles that may not set it. */
  onEditShiftCount?: (driver: AttendanceDayDriver) => void;
}

const PRESENT_MARK: AttendanceMark = { shifts: [], status: "PRESENT" };

// Only the off-day statuses live in this record — "PRESENT" (shift-less, for
// a PER_TRIP driver) isn't an "off" state and has its own dedicated control,
// not a clear-labelled pill the way Absent/Leave/Holiday do.
const OFF_LABEL: Record<Exclude<OffStatus, "PRESENT">, string> = {
  ABSENT: "Absent",
  LEAVE: "Leave",
  HOLIDAY: "Holiday",
};
const OFF_STATUSES = ["ABSENT", "LEAVE", "HOLIDAY"] as const;

/** Absent/leave/holiday toggle off when tapped again, and always clear any shifts. */
function withOff(mark: AttendanceMark, status: (typeof OFF_STATUSES)[number]): AttendanceMark {
  return mark.status === status ? EMPTY_MARK : { shifts: [], status };
}

/** A full day is this driver's own shifts, so a 2-shift driver gets A + B. */
function withFullDay(mark: AttendanceMark, count: ShiftCount): AttendanceMark {
  return isFullDay(mark, count) ? EMPTY_MARK : fullDayFor(count);
}

/** Present (no shifts) toggles off when tapped again, for a PER_TRIP driver. */
function withShiftlessPresent(mark: AttendanceMark): AttendanceMark {
  return isShiftlessPresent(mark) ? EMPTY_MARK : PRESENT_MARK;
}

/**
 * Colour carries meaning here, not decoration: green is present (the tick and
 * the shifts worked), red is absent, amber is leave/holiday or not yet
 * marked. Blue is kept for things you act on — Save, the selected tab — so
 * it never means "status".
 *
 * One row per driver. Desktop spells every choice out (Full day · A B C ·
 * Absent · Leave · Holiday); phones fold the same choices into a tick, a
 * three-cell shift block and a "more" menu so a row stays one line tall and
 * roughly twice as many drivers fit on screen. A PER_TRIP driver (paid by
 * trip count, set on the Salaries page) gets no shift controls at all —
 * just Present / Absent / Leave / Holiday, since which shift they drove
 * doesn't affect their pay.
 */
export function AttendanceDayList(props: AttendanceDayListProps) {
  return props.isMobile ? <PhoneList {...props} /> : <DesktopList {...props} />;
}

function DesktopList({
  drivers,
  marks,
  editable,
  onChange,
  onEditShiftCount,
}: AttendanceDayListProps) {
  return (
    <StyledList>
      {drivers.map((driver) => {
        const mark = marks[driver.driver_id] ?? EMPTY_MARK;
        const set = (next: AttendanceMark) => onChange(driver.driver_id, next);
        const tripBased = driver.pay_type === "PER_TRIP";
        // Only the shifts this driver runs are offered; the rest never existed
        // for them, so showing a greyed-out C would only invite a question.
        const shifts = tripBased ? [] : shiftsToShow(driver.shift_count, mark);
        const full = isFullDay(mark, driver.shift_count);
        const present = tripBased ? isShiftlessPresent(mark) : full;
        return (
          <Row18
            key={driver.driver_id}
            data-testid={`attendance-row-${driver.driver_id}`}
            $statusABSENT={Boolean((mark).status === "ABSENT")}
            $statusHOLIDAY={Boolean(!((mark).status === "ABSENT") && ((mark).status === "LEAVE" || (mark).status === "HOLIDAY"))}
            $statusPRESENT={Boolean(!((mark).status === "ABSENT") && !((mark).status === "LEAVE" || (mark).status === "HOLIDAY") && ((mark).shifts.length > 0 || (mark).status === "PRESENT"))}
            $notIsMarkedMark={Boolean(!isMarked(mark))}
          >
            <Row>
              {initials(driver.name)}
            </Row>
            <Box2>
              <Box3>{driver.name}</Box3>
              <Row2>
                {driver.place && <Text>{driver.place}</Text>}
                {!driver.is_active && <Badge variant="outline">Inactive</Badge>}
                {tripBased ? (
                  <Badge variant="outline">Per trip</Badge>
                ) : (
                  // Only worth saying when it is not the usual three.
                  driver.shift_count !== 3 && (
                    <Badge variant="outline">
                      {driver.shift_count === 1 ? "1 shift/day" : `${driver.shift_count} shifts/day`}
                    </Badge>
                  )
                )}
                {mark.status === "HOLIDAY" ? (
                  <Badge variant="warning-subtle">Holiday</Badge>
                ) : tripBased ? (
                  present ? (
                    <Badge variant="success-subtle">Present</Badge>
                  ) : !isMarked(mark) ? (
                    <Badge variant="warning-subtle">Not marked</Badge>
                  ) : null
                ) : full ? (
                  <Badge variant="success-subtle">Full day</Badge>
                ) : mark.shifts.length > 1 ? (
                  <Badge variant="success-subtle">Double shift</Badge>
                ) : !isMarked(mark) ? (
                  <Badge variant="warning-subtle">Not marked</Badge>
                ) : null}
              </Row2>
            </Box2>

            <Row3 role="group" aria-label={driver.name}>
              {tripBased ? (
                <Row4
                  type="button"
                  disabled={!editable}
                  aria-pressed={present}
                  onClick={() => set(withShiftlessPresent(mark))}
                  $present={Boolean(present)}
                >
                  Present
                </Row4>
              ) : (
                <Row5>
                  <Row6
                    type="button"
                    disabled={!editable}
                    aria-pressed={full}
                    onClick={() => set(withFullDay(mark, driver.shift_count))}
                    $full={Boolean(full)}
                  >
                    Full day
                  </Row6>
                  {shifts.map((shift) => {
                    const on = mark.shifts.includes(shift);
                    return (
                      <Row7
                        key={shift}
                        type="button"
                        disabled={!editable}
                        aria-pressed={on}
                        aria-label={`Shift ${shift}`}
                        onClick={() => set(toggleShift(mark, shift))}
                        $on={Boolean(on)}
                      >
                        {shift}
                      </Row7>
                    );
                  })}
                </Row5>
              )}
              {onEditShiftCount && !tripBased && (
                <Row8
                  type="button"
                  disabled={!editable}
                  title={`Shifts per day for ${driver.name}`}
                  aria-label={`Shifts per day for ${driver.name}`}
                  onClick={() => onEditShiftCount(driver)}
                >
                  <SettingsIcon size={16} />
                </Row8>
              )}
              <Row5>
                {OFF_STATUSES.map((status) => (
                  <Row9
                    key={status}
                    type="button"
                    disabled={!editable}
                    aria-pressed={mark.status === status}
                    onClick={() => set(withOff(mark, status))}
                    $statusHOLIDAY={Boolean(status === "HOLIDAY")}
                    $statusStatus={Boolean(mark.status === status)}
                    $statusABSENT={Boolean((mark.status === status) && (status === "ABSENT"))}
                  >
                    {OFF_LABEL[status]}
                  </Row9>
                ))}
              </Row5>
            </Row3>
          </Row18>
        );
      })}
    </StyledList>
  );
}

// ─── Phone ───

function PhoneList({
  drivers,
  marks,
  editable,
  onChange,
  onEditShiftCount,
}: AttendanceDayListProps) {
  // Only one row's Absent / Leave / Holiday / Clear menu is open at a time.
  const [menuFor, setMenuFor] = useState<number | null>(null);

  return (
    // One card per driver, as in the Flutter app; an unmarked driver's card
    // carries an amber edge so the gaps stand out.
    <Stack>
      {drivers.map((driver) => {
        const mark = marks[driver.driver_id] ?? EMPTY_MARK;
        const set = (next: AttendanceMark) => {
          onChange(driver.driver_id, next);
          setMenuFor(null);
        };
        const tripBased = driver.pay_type === "PER_TRIP";
        const shifts = tripBased ? [] : shiftsToShow(driver.shift_count, mark);
        const full = isFullDay(mark, driver.shift_count);
        const partial = !tripBased && !full && mark.shifts.length > 0;
        const present = tripBased ? isShiftlessPresent(mark) : full;
        const menuOpen = menuFor === driver.driver_id;

        return (
          <Row10
            key={driver.driver_id}
            data-testid={`attendance-row-${driver.driver_id}`}
            $isMarkedMark={Boolean(isMarked(mark))}
          >
            {/* The tick is the one-tap "present all day"; for a shift-based
                driver it reads as a tri-state checkbox over the shifts
                beside it, for a PER_TRIP driver it's simply Present. */}
            <Row11
              type="button"
              disabled={!editable}
              aria-pressed={present}
              aria-label={`${tripBased ? "Present" : "Full day"}, ${driver.name}`}
              onClick={() =>
                set(tripBased ? withShiftlessPresent(mark) : withFullDay(mark, driver.shift_count))
              }
            >
              <Row12
                $statusPRESENT={Boolean(mark.status && mark.status !== "PRESENT")}
                $notPresentPartial={Boolean(!present && !partial)}
                $present={Boolean(present)}
                $partial={Boolean(partial)}
              >
                {partial ? "–" : <CheckIcon size={15} />}
              </Row12>
            </Row11>

            <Box4>
              <Box5>{driver.name}</Box5>
              <Box6
                $isMarkedMark={Boolean(isMarked(mark))}
              >
                {markLabel(mark, driver.shift_count)}
                {!tripBased &&
                  driver.shift_count !== 3 &&
                  mark.status !== null &&
                  ` · ${driver.shift_count === 1 ? "1 shift" : `${driver.shift_count} shifts`}`}
                {tripBased && !isMarked(mark) && " · Per trip"}
                {!driver.is_active && " · Inactive"}
              </Box6>
            </Box4>

            {mark.status && mark.status !== "PRESENT" ? (
              <Row13
                type="button"
                disabled={!editable}
                aria-label={`Clear ${OFF_LABEL[mark.status]}, ${driver.name}`}
                onClick={() => set(EMPTY_MARK)}
                $statusABSENT={Boolean(mark.status === "ABSENT")}
              >
                {OFF_LABEL[mark.status]}
                {editable && <XIcon size={14} />}
              </Row13>
            ) : tripBased ? (
              // A PER_TRIP driver has no shift cells to show in this slot —
              // the tick on the left already is their only "present" control,
              // so this space stays empty rather than showing an empty group.
              <Box7 />
            ) : (
              <Row14
                role="group"
                aria-label={`Shifts, ${driver.name}`}
                $markShifts={Boolean(mark.shifts.length > 0)}
              >
                {shifts.map((shift) => {
                  const on = mark.shifts.includes(shift);
                  return (
                    <Pressable
                      key={shift}
                      type="button"
                      disabled={!editable}
                      aria-pressed={on}
                      aria-label={`Shift ${shift}`}
                      onClick={() => set(toggleShift(mark, shift))}
                      $on={Boolean(on)}
                    >
                      {shift}
                    </Pressable>
                  );
                })}
              </Row14>
            )}

            <Row15
              type="button"
              disabled={!editable}
              aria-expanded={menuOpen}
              aria-label={`More for ${driver.name}`}
              onClick={() => setMenuFor(menuOpen ? null : driver.driver_id)}
              $menuOpen={Boolean(menuOpen)}
            >
              <MoreHorizontalIcon size={18} />
            </Row15>

            {menuOpen && (
              <Row16>
                {OFF_STATUSES.map((status) => (
                  <Pressable2
                    key={status}
                    type="button"
                    onClick={() => set({ shifts: [], status })}
                  >
                    {OFF_LABEL[status]}
                  </Pressable2>
                ))}
                <Pressable3
                  type="button"
                  disabled={!isMarked(mark)}
                  onClick={() => set(EMPTY_MARK)}
                >
                  Clear
                </Pressable3>
                {onEditShiftCount && !tripBased && (
                  <Row17
                    type="button"
                    disabled={!editable}
                    aria-label={`Shifts per day for ${driver.name}`}
                    onClick={() => {
                      setMenuFor(null);
                      onEditShiftCount(driver);
                    }}
                  >
                    <SettingsIcon size={16} />
                  </Row17>
                )}
              </Row16>
            )}
          </Row10>
        );
      })}
    </Stack>
  );
}
