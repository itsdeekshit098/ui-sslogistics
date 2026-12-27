"use client";

import React, { useState, type ReactNode } from "react";
import { Badge, type BadgeVariant } from "@ui/components/badge";
import { Menu } from "@ui/components/menu";
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, ChevronUpIcon, SettingsIcon } from "@ui/icons";
import { SegmentedControl } from "@ui/components/segmentedControl";
import { SpokenOnly } from "@/components/phoneList";
import { addDays } from "@/lib/dateOnly";
import { Skeleton } from "@ui/components/skeleton";
import type { Tone } from "@ui/styles/tone";
import type { AttendanceDayDriver, AttendanceFilter, AttendanceMark, AttendanceMonth, AttendanceMonthDriver, ShiftCount } from "./attendancePage.types";
import {
  EMPTY_MARK,
  datesInMonth,
  initials,
  weekday,
  fullDayFor,
  isFullDay,
  isMarked,
  isShiftlessPresent,
  markLabel,
  shiftsToShow,
  toggleShift,
} from "./attendancePage.utils";
import {
  Avatar,
  Bar,
  BulkButtons,
  BulkCard,
  BulkTitle,
  Controls,
  DayCard,
  DayHead,
  DriverBadges,
  DriverHead,
  DriverName,
  DriverNote,
  DriverRow,
  DriverText,
  List,
  Marked,
  OffButton,
  Progress,
  ProgressHead,
  Segment,
  Week,
  WeekDay,
  WeekName,
  WeekNum,
  ShiftCell,
  ShiftGroup as ShiftGroupBox,
  StepButton,
  TintButton,
  ToGo,
  WideButton,
  Calendar,
  CalendarDay,
  DayKey,
  DriverMonth,
  DriverMonthHead,
  ExpandButton,
  MonthCard,
  MonthHead,
  MonthLegend,
  MonthList,
  MonthTitle,
  RoundButton,
  Strip,
  StripDay,
  WeekdayHead,
} from "./attendancePhone.styled";

/* The phone Attendance day, drawn to the v2 design. The page keeps every rule
   (what is editable, what a full day is, saving); these parts only draw it. */

export interface PhoneDayCounts {
  total: number;
  unmarked: number;
  present: number;
  absent: number;
  leave: number;
  holiday: number;
}

const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** The seven days the strip shows: today's week ends on today; an older day sits near the middle. */
export function weekStrip(selected: string, today: string): string[] {
  let end = addDays(selected, 3);
  if (end > today) end = today;
  return Array.from({ length: 7 }, (_, i) => addDays(end, i - 6));
}

export function PhoneDayCard({
  dateControl,
  date,
  today,
  onPick,
  onPrevious,
  onNext,
  nextDisabled,
  disabled,
  counts,
  loading,
  own = false,
}: {
  /** The date and the line under it; it opens the calendar. */
  dateControl: ReactNode;
  date: string;
  today: string;
  onPick: (date: string) => void;
  onPrevious: () => void;
  onNext: () => void;
  nextDisabled: boolean;
  disabled: boolean;
  counts: PhoneDayCounts;
  loading: boolean;
  /** A driver looking at their own days: "1 of 1 marked" would say nothing. */
  own?: boolean;
}) {
  const marked = counts.total - counts.unmarked;
  const segments = [
    { kind: "present", count: counts.present },
    { kind: "absent", count: counts.absent },
    { kind: "leave", count: counts.leave },
    { kind: "holiday", count: counts.holiday },
    { kind: "unmarked", count: counts.unmarked },
  ].filter((s) => s.count > 0);
  return (
    <DayCard data-testid="attendance-day-card" aria-busy={loading}>
      <DayHead>
        {dateControl}
        <StepButton type="button" aria-label="Previous day" disabled={disabled} onClick={onPrevious}>
          <ChevronLeftIcon size={22} />
        </StepButton>
        <StepButton type="button" aria-label="Next day" disabled={disabled || nextDisabled} onClick={onNext}>
          <ChevronRightIcon size={22} />
        </StepButton>
      </DayHead>
      <Week role="group" aria-label="Days">
        {weekStrip(date, today).map((d) => (
          <WeekDay
            key={d}
            type="button"
            $selected={d === date}
            aria-current={d === date ? "date" : undefined}
            aria-label={d === today ? `${WEEKDAY_SHORT[weekday(d)]} ${Number(d.slice(8))}, today` : `${WEEKDAY_SHORT[weekday(d)]} ${Number(d.slice(8))}`}
            disabled={disabled}
            onClick={() => d !== date && onPick(d)}
          >
            <WeekName>{WEEKDAY_SHORT[weekday(d)]}</WeekName>
            <WeekNum>{Number(d.slice(8))}</WeekNum>
          </WeekDay>
        ))}
      </Week>
      {!own && <Progress>
        <ProgressHead>
          <Marked>
            {loading ? <Skeleton width="6rem" height="1rem" /> : `${marked} of ${counts.total} marked`}
          </Marked>
          {!loading && counts.total > 0 && (
            <ToGo $done={counts.unmarked === 0}>
              {counts.unmarked === 0 ? "All marked" : `${counts.unmarked} to go`}
            </ToGo>
          )}
        </ProgressHead>
        <Bar aria-hidden="true">
          {loading || segments.length === 0 ? (
            <Segment $kind="unmarked" $share={1} />
          ) : (
            segments.map((s) => <Segment key={s.kind} $kind={s.kind} $share={s.count} />)
          )}
        </Bar>
      </Progress>}
    </DayCard>
  );
}

export function PhoneFilterChips({
  items,
  value,
  onChange,
  disabled,
}: {
  items: { key: AttendanceFilter; label: string; count?: number }[];
  value: AttendanceFilter;
  onChange: (key: AttendanceFilter) => void;
  disabled: boolean;
}) {
  return (
    <SegmentedControl
      idPrefix="attendance-filter"
      aria-label="Show"
      fullWidth
      items={items}
      value={value}
      onValueChange={(key) => onChange(key as AttendanceFilter)}
      disabled={disabled}
    />
  );
}

export function PhoneBulkCard({
  unmarked,
  disabled,
  yesterdayDisabled,
  onFullDay,
  onAbsent,
  onYesterday,
}: {
  unmarked: number;
  disabled: boolean;
  yesterdayDisabled: boolean;
  onFullDay: () => void;
  onAbsent: () => void;
  onYesterday: () => void;
}) {
  return (
    <BulkCard data-testid="attendance-bulk-card">
      <BulkTitle>{unmarked === 1 ? "1 not marked yet" : `${unmarked} not marked yet`}. Mark them as:</BulkTitle>
      <BulkButtons>
        <TintButton type="button" $tone="neutral" data-testid="attendance-fill-full-day" disabled={disabled} onClick={onFullDay}>
          Full day
        </TintButton>
        <TintButton type="button" $tone="neutral" disabled={disabled || yesterdayDisabled} onClick={onYesterday}>
          As yesterday
        </TintButton>
        <TintButton type="button" $tone="neutral" disabled={disabled} onClick={onAbsent}>
          Absent
        </TintButton>
      </BulkButtons>
    </BulkCard>
  );
}

// ─── Rows ───

const PRESENT_MARK: AttendanceMark = { shifts: [], status: "PRESENT" };
const OFF_STATUSES = [
  { status: "ABSENT", label: "Absent" },
  { status: "LEAVE", label: "Leave" },
  { status: "HOLIDAY", label: "Holiday" },
] as const;

/** What the badge and the avatar say about a driver's day. */
export function rowLook(
  mark: AttendanceMark,
  count: ShiftCount,
  tripBased: boolean,
): { label: string; badge: BadgeVariant; tone: Tone } {
  if (!isMarked(mark)) return { label: "Not marked", badge: "warning-subtle", tone: "neutral" };
  if (mark.status === "ABSENT") return { label: "Absent", badge: "destructive-subtle", tone: "danger" };
  if (mark.status === "LEAVE" || mark.status === "HOLIDAY")
    return { label: markLabel(mark, count), badge: "warning-subtle", tone: "warning" };
  if (tripBased || isFullDay(mark, count)) return { label: markLabel(mark, count), badge: "success-subtle", tone: "success" };
  return {
    label: mark.shifts.length > 1 ? `Shift ${mark.shifts.join(" + ")}` : `Shift ${mark.shifts[0]}`,
    badge: "secondary",
    tone: "primary",
  };
}

export function PhoneDayList({
  drivers,
  marks,
  editable,
  readOnly = false,
  onChange,
  onEditShiftCount,
}: {
  drivers: AttendanceDayDriver[];
  marks: Record<number, AttendanceMark>;
  editable: boolean;
  /** This role only looks: the badge says the mark, so no buttons are drawn. */
  readOnly?: boolean;
  onChange: (driverId: number, mark: AttendanceMark) => void;
  onEditShiftCount?: (driver: AttendanceDayDriver) => void;
}) {
  return (
    <List>
      {drivers.map((driver) => {
        const mark = marks[driver.driver_id] ?? EMPTY_MARK;
        const set = (next: AttendanceMark) => onChange(driver.driver_id, next);
        const tripBased = driver.pay_type === "PER_TRIP";
        const shifts = tripBased ? [] : shiftsToShow(driver.shift_count, mark);
        const full = isFullDay(mark, driver.shift_count);
        const off = mark.status && mark.status !== "PRESENT" ? mark.status : null;
        const look = rowLook(mark, driver.shift_count, tripBased);
        const notes = [
          !tripBased && driver.shift_count !== 3
            ? driver.shift_count === 1
              ? "1 shift a day"
              : `${driver.shift_count} shifts a day`
            : null,
          !driver.is_active ? "Inactive" : null,
        ].filter(Boolean);
        // The buttons below already show the mark, so only a gap and a different
        // way of being paid get a badge; the mark is still read out. A role that
        // sees no buttons keeps the badge, the only place its mark shows.
        const showsMark = readOnly || !isMarked(mark);
        const offLabel = OFF_STATUSES.find((o) => o.status === off)?.label;

        return (
          <DriverRow key={driver.driver_id} data-testid={`attendance-row-${driver.driver_id}`}>
            <DriverHead>
              <Avatar $tone={look.tone} aria-hidden="true">
                {initials(driver.name)}
              </Avatar>
              <DriverText>
                <DriverName>{driver.name}</DriverName>
                {notes.length > 0 && <DriverNote>{notes.join(" · ")}</DriverNote>}
              </DriverText>
              <DriverBadges>
                {tripBased && <Badge variant="secondary">Paid per trip</Badge>}
                {showsMark ? <Badge variant={look.badge}>{look.label}</Badge> : <SpokenOnly>{look.label}</SpokenOnly>}
              </DriverBadges>
            </DriverHead>
            {!readOnly && <Controls role="group" aria-label={driver.name}>
              {off ? (
                <WideButton
                  type="button"
                  $tone={off === "ABSENT" ? "danger" : "warning"}
                  disabled={!editable}
                  aria-label={`Clear ${offLabel}, ${driver.name}`}
                  onClick={() => set(EMPTY_MARK)}
                >
                  {editable ? `${offLabel} · undo` : offLabel}
                </WideButton>
              ) : tripBased ? (
                <WideButton
                  type="button"
                  $tone={isShiftlessPresent(mark) ? "on" : "plain"}
                  disabled={!editable}
                  aria-pressed={isShiftlessPresent(mark)}
                  onClick={() => set(isShiftlessPresent(mark) ? EMPTY_MARK : PRESENT_MARK)}
                >
                  Present
                </WideButton>
              ) : (
                <ShiftGroupCells
                  full={full}
                  shifts={shifts}
                  mark={mark}
                  editable={editable}
                  name={driver.name}
                  onFullDay={() => set(full ? EMPTY_MARK : fullDayFor(driver.shift_count))}
                  onShift={(s) => set(toggleShift(mark, s))}
                />
              )}
              <Menu
                label={`${driver.name}: off or other`}
                placement="bottom-end"
                trigger={(props) => (
                  <OffButton
                    {...(props as React.ComponentProps<typeof OffButton>)}
                    type="button"
                    disabled={!editable && !onEditShiftCount}
                    aria-label={`Off and more for ${driver.name}`}
                  >
                    Off <ChevronDownIcon size={14} />
                  </OffButton>
                )}
                items={[
                  ...OFF_STATUSES.map(({ status, label }) => ({
                    key: status,
                    label,
                    disabled: !editable || mark.status === status,
                    onSelect: () => set({ shifts: [], status }),
                  })),
                  {
                    key: "clear",
                    label: "Clear the mark",
                    disabled: !editable || !isMarked(mark),
                    onSelect: () => set(EMPTY_MARK),
                  },
                  ...(onEditShiftCount && !tripBased
                    ? [
                        {
                          key: "shifts",
                          label: "Shifts per day",
                          separatorBefore: true,
                          disabled: !editable,
                          onSelect: () => onEditShiftCount(driver),
                        },
                      ]
                    : []),
                ]}
              />
            </Controls>}
          </DriverRow>
        );
      })}
    </List>
  );
}

/** Full day | A | B | C: one bordered group, a cell green once it is on. */
function ShiftGroupCells({
  full,
  shifts,
  mark,
  editable,
  name,
  onFullDay,
  onShift,
}: {
  full: boolean;
  shifts: ReturnType<typeof shiftsToShow>;
  mark: AttendanceMark;
  editable: boolean;
  name: string;
  onFullDay: () => void;
  onShift: (shift: ReturnType<typeof shiftsToShow>[number]) => void;
}) {
  return (
    <ShiftGroupBox aria-label={`Shifts, ${name}`}>
      <ShiftCell
        type="button"
        $wide
        $on={full}
        disabled={!editable}
        aria-pressed={full}
        aria-label={`Full day, ${name}`}
        onClick={onFullDay}
      >
        Full day
      </ShiftCell>
      {shifts.map((shift) => {
        const on = mark.shifts.includes(shift);
        return (
          <ShiftCell
            key={shift}
            type="button"
            $on={on}
            disabled={!editable}
            aria-pressed={on}
            aria-label={`Shift ${shift}`}
            onClick={() => onShift(shift)}
          >
            {shift}
          </ShiftCell>
        );
      })}
    </ShiftGroupBox>
  );
}

// ─── Month ───

/** How one day of the month is drawn: a colour, never a figure. */
export function dayKind(mark: AttendanceMark | undefined, date: string, today: string, count: ShiftCount): string {
  if (date > today) return "future";
  if (!mark || !isMarked(mark)) return "unmarked";
  if (mark.status === "ABSENT") return "absent";
  if (mark.status === "LEAVE") return "leave";
  if (mark.status === "HOLIDAY") return "holiday";
  if (mark.status === "PRESENT" || isFullDay(mark, count)) return "full";
  return "part";
}

/** "2 absent · 1 leave · 81 shifts", from the server's totals. */
export function monthSummary(driver: AttendanceMonthDriver, unmarked: number): string {
  const t = driver.totals;
  const parts = [
    t.absent > 0 ? `${t.absent} absent` : null,
    t.leave > 0 ? `${t.leave} leave` : null,
    t.holiday > 0 ? `${t.holiday} holiday` : null,
    unmarked > 0 ? `${unmarked} not marked` : null,
  ].filter(Boolean);
  if (t.absent === 0 && t.leave === 0) parts.unshift("No absences");
  if (driver.pay_type === "PER_TRIP") parts.push("paid per trip");
  else {
    if (driver.shift_count !== 3) parts.push(driver.shift_count === 1 ? "1 shift a day" : `${driver.shift_count} shifts a day`);
    parts.push(`${t.shifts} ${t.shifts === 1 ? "shift" : "shifts"}`);
  }
  return parts.join(" · ");
}

const DAY_KEYS: [string, string][] = [
  ["full", "Full day"],
  ["part", "Part day"],
  ["absent", "Absent"],
  ["leave", "Leave"],
  ["holiday", "Holiday"],
];

export function PhoneMonthHead({
  label,
  onPrevious,
  onNext,
  nextDisabled,
  disabled,
  action,
}: {
  label: string;
  onPrevious: () => void;
  onNext: () => void;
  nextDisabled: boolean;
  disabled: boolean;
  action?: ReactNode;
}) {
  return (
    <MonthCard>
      <MonthHead>
        <RoundButton type="button" aria-label="Previous month" disabled={disabled} onClick={onPrevious}>
          <ChevronLeftIcon size={20} />
        </RoundButton>
        <MonthTitle>{label}</MonthTitle>
        <RoundButton type="button" aria-label="Next month" disabled={disabled || nextDisabled} onClick={onNext}>
          <ChevronRightIcon size={20} />
        </RoundButton>
      </MonthHead>
      <MonthLegend>
        {DAY_KEYS.map(([kind, label]) => (
          <DayKey key={kind} $kind={kind}>
            {label}
          </DayKey>
        ))}
      </MonthLegend>
      {action}
    </MonthCard>
  );
}

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];

export function PhoneMonthList({
  data,
  canMark,
  onOpenDay,
  onEditShiftCount,
}: {
  data: AttendanceMonth;
  canMark: boolean;
  onOpenDay: (date: string) => void;
  onEditShiftCount?: (driver: AttendanceMonthDriver) => void;
}) {
  const [openId, setOpenId] = useState<number | null>(data.drivers[0]?.driver_id ?? null);
  const dates = datesInMonth(data.month);
  // Monday first, as the design's calendar.
  const pad = (weekday(dates[0]) + 6) % 7;
  return (
    <MonthList>
      {data.drivers.map((driver) => {
        const open = openId === driver.driver_id;
        const unmarked = dates.filter((d) => d <= data.today && !isMarked(driver.days[d] ?? EMPTY_MARK)).length;
        const kinds = dates.map((d) => dayKind(driver.days[d], d, data.today, driver.shift_count));
        return (
          <DriverMonth key={driver.driver_id} data-testid={`attendance-month-${driver.driver_id}`}>
            <DriverMonthHead>
              <ExpandButton type="button" aria-expanded={open} onClick={() => setOpenId(open ? null : driver.driver_id)}>
                <DriverText>
                  <DriverName>{driver.name}</DriverName>
                  <DriverNote>{monthSummary(driver, unmarked)}</DriverNote>
                </DriverText>
              </ExpandButton>
              {onEditShiftCount && driver.pay_type !== "PER_TRIP" && (
                <RoundButton
                  type="button"
                  aria-label={`Shifts per day for ${driver.name}`}
                  onClick={() => onEditShiftCount(driver)}
                >
                  <SettingsIcon size={18} />
                </RoundButton>
              )}
              <StepButton
                type="button"
                aria-label={open ? `Close ${driver.name}` : `Open ${driver.name}`}
                aria-expanded={open}
                onClick={() => setOpenId(open ? null : driver.driver_id)}
              >
                {open ? <ChevronUpIcon size={18} /> : <ChevronDownIcon size={18} />}
              </StepButton>
            </DriverMonthHead>
            {!open && (
              <Strip aria-hidden="true">
                {kinds.map((kind, i) => (
                  <StripDay key={dates[i]} $kind={kind} />
                ))}
              </Strip>
            )}
            {open && (
              <>
                <Calendar>
                  {WEEKDAYS.map((w, i) => (
                    <WeekdayHead key={i}>{w}</WeekdayHead>
                  ))}
                  {Array.from({ length: pad }, (_, i) => (
                    <WeekdayHead key={`pad-${i}`} aria-hidden="true" />
                  ))}
                  {dates.map((date, i) => (
                    <CalendarDay
                      key={date}
                      type="button"
                      $kind={kinds[i]}
                      $today={date === data.today}
                      disabled={date > data.today}
                      aria-label={`${driver.name}, ${Number(date.slice(8))}: ${markLabel(driver.days[date] ?? EMPTY_MARK, driver.shift_count)}`}
                      onClick={() => onOpenDay(date)}
                    >
                      {Number(date.slice(8))}
                    </CalendarDay>
                  ))}
                </Calendar>
                <DriverNote>{canMark ? "Tap a day to change it" : "Tap a day to open it"}</DriverNote>
              </>
            )}
          </DriverMonth>
        );
      })}
    </MonthList>
  );
}
