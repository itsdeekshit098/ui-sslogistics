"use client";

import { useState, type ReactNode } from "react";
import { addDays, addMonths } from "@/lib/dateOnly";
import { Badge } from "@ui/components/badge";
import { Button } from "@ui/components/button";
import { Calendar } from "@ui/components/datePicker";
import { MonthPicker } from "@ui/components/monthPicker";
import { PlainTableBody, PlainTableHead, PlainTableRow } from "@ui/components/plainTable";
import { Popover } from "@ui/components/popover";
import { Skeleton } from "@ui/components/skeleton";
import { LineBreak, Text } from "@ui/components/text";
import { CalendarIcon, CheckIcon, ChevronLeftIcon, ChevronRightIcon } from "@ui/icons";
import { FilterChips } from "@ui/mobile/filterChips";
import {
  type AttendanceDayDriver,
  type AttendanceFilter,
  type AttendanceMark,
  type AttendanceMonth,
  type AttendanceMonthDriver,
} from "./attendancePage.types";
import {
  EMPTY_MARK,
  OFF_LABEL,
  OFF_STATUSES,
  datesInMonth,
  dayTally,
  formatDayLabel,
  isFullDay,
  isMarked,
  isShiftlessPresent,
  markLabel,
  markLetters,
  markTone,
  shiftsToShow,
  toggleShift,
  weekday,
  withFullDay,
  withOff,
  withShiftlessPresent,
} from "./attendancePage.utils";
import {
  BodyCell,
  DateButton,
  DayLink,
  DayPick,
  DriverRow,
  Filters,
  Grow,
  HeadCell,
  Key,
  Legend,
  Mark,
  MarkButton,
  Marked,
  MarkedWords,
  Offs,
  Quiet,
  Register,
  RegisterScroll,
  Rows,
  Segment,
  Shifts,
  State,
  Strip,
  Strong,
  Sub,
  SubLink,
  Track,
  Who,
} from "./attendanceDesktop.styled";

/** Which day is on screen, and the days either side of it. */
export function DayPicker({ date, today, disabled, onPick }: { date: string; today: string; disabled: boolean; onPick: (date: string) => void }) {
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const isToday = date === today;
  return (
    <DayPick>
      <Button variant="outline" icon={<ChevronLeftIcon size={18} />} hiddenLabel disabled={disabled} onClick={() => onPick(addDays(date, -1))}>
        Previous day
      </Button>
      <DateButton
        ref={setAnchor}
        variant="outline"
        icon={<CalendarIcon size={16} />}
        data-testid="attendance-date-input"
        aria-label={`Choose date, ${formatDayLabel(date)} selected`}
        aria-haspopup="dialog"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen((was) => !was)}
      >
        {`${isToday ? "Today, " : ""}${formatDayLabel(date).replace(",", "")}`}
      </DateButton>
      <Popover open={open && !disabled} onOpenChange={setOpen} anchor={anchor} width={288} minRoom={320}>
        <Calendar
          value={date}
          today={today}
          max={today}
          autoFocus
          onSelect={(next) => {
            setOpen(false);
            onPick(next);
          }}
        />
      </Popover>
      <Button variant="outline" icon={<ChevronRightIcon size={18} />} hiddenLabel disabled={disabled || isToday} onClick={() => onPick(addDays(date, 1))}>
        Next day
      </Button>
      {!isToday && (
        <Button variant="ghost" disabled={disabled} onClick={() => onPick(today)}>
          Today
        </Button>
      )}
    </DayPick>
  );
}

/** "5 of 6 marked", and how the day went, as words and a bar. Only monthly drivers are counted as marked or not. */
export function DayProgress({ drivers, markOf, loading }: { drivers: AttendanceDayDriver[]; markOf: (id: number) => AttendanceMark; loading: boolean }) {
  const tally = dayTally(drivers, markOf);
  const words = [`${tally.present} present`, `${tally.absent} absent`, `${tally.leave} on leave`, tally.holiday > 0 && `${tally.holiday} holiday`].filter(Boolean).join(" · ");
  const share = (n: number) => (tally.monthly ? (n / tally.monthly) * 100 : 0);
  return (
    <Marked data-testid="attendance-roll-call" aria-busy={loading}>
      <MarkedWords>
        {loading ? (
          <Skeleton width="8rem" height="1.25rem" />
        ) : (
          <>
            <Strong>{tally.monthly > 0 ? `${tally.marked} of ${tally.monthly} marked` : "Everyone here is paid per trip"}</Strong>
            <Quiet>{words}</Quiet>
          </>
        )}
      </MarkedWords>
      <Track aria-hidden="true">
        {!loading && (
          <>
            <Segment $tone="good" $share={share(tally.monthlyPresent)} />
            <Segment $tone="bad" $share={share(tally.monthlyAbsent)} />
            <Segment $tone="warn" $share={share(tally.monthlyOff)} />
          </>
        )}
      </Track>
    </Marked>
  );
}

/** What is left to mark, with buttons that fill only those drivers. */
export function QuickMarks({
  unmarked,
  disabled,
  yesterdayDisabled,
  onFullDay,
  onYesterday,
  onAbsent,
}: {
  unmarked: number;
  disabled: boolean;
  yesterdayDisabled: boolean;
  onFullDay: () => void;
  onYesterday: () => void;
  onAbsent: () => void;
}) {
  if (unmarked === 0) {
    return (
      <Strip $tone="good" role="status">
        <CheckIcon size={18} />
        Everyone is marked
      </Strip>
    );
  }
  return (
    <Strip $tone="warn">
      <Grow>
        {unmarked} not marked yet. Mark them as:
      </Grow>
      <Button variant="outline" size="sm" data-testid="attendance-fill-full-day" disabled={disabled} onClick={onFullDay}>
        Full day
      </Button>
      <Button
        variant="outline"
        size="sm"
        disabled={disabled || yesterdayDisabled}
        title={yesterdayDisabled ? "The day before has nothing to copy for them" : undefined}
        onClick={onYesterday}
      >
        As yesterday
      </Button>
      <Button variant="outline" size="sm" disabled={disabled} onClick={onAbsent}>
        Absent
      </Button>
    </Strip>
  );
}

export function DayFilters({
  items,
  value,
  onChange,
  disabled,
  search,
}: {
  items: { key: AttendanceFilter; label: string; count?: number }[];
  value: AttendanceFilter;
  onChange: (filter: AttendanceFilter) => void;
  disabled: boolean;
  search: ReactNode;
}) {
  return (
    <Filters>
      <FilterChips label="Show" testIdPrefix="attendance-filter" items={items} value={value} onChange={onChange} disabled={disabled} />
      {search}
    </Filters>
  );
}

const shiftsADay = (count: number) => (count === 1 ? "1 shift a day" : `${count} shifts a day`);

/** One row per driver: who they are, then every choice spelled out. A role that never marks sees the mark in words. */
export function DesktopDayList({
  drivers,
  marks,
  editable,
  readOnly,
  onChange,
  onEditShiftCount,
}: {
  drivers: AttendanceDayDriver[];
  marks: Record<number, AttendanceMark>;
  editable: boolean;
  readOnly?: boolean;
  onChange: (driverId: number, mark: AttendanceMark) => void;
  onEditShiftCount?: (driver: AttendanceDayDriver) => void;
}) {
  return (
    <Rows>
      {drivers.map((driver) => {
        const mark = marks[driver.driver_id] ?? EMPTY_MARK;
        const set = (next: AttendanceMark) => onChange(driver.driver_id, next);
        const perTrip = driver.pay_type === "PER_TRIP";
        const full = isFullDay(mark, driver.shift_count);
        const tone = markTone(mark);
        const shifts = shiftsADay(driver.shift_count);
        return (
          <DriverRow key={driver.driver_id} data-testid={`attendance-row-${driver.driver_id}`} $edge={tone ?? "none"}>
            <Who>
              <Strong>{driver.name}</Strong>
              <Sub>
                {[driver.place, !driver.is_active && "not active"].filter(Boolean).map((part) => `${part} · `)}
                {perTrip ? (
                  "paid per trip"
                ) : onEditShiftCount ? (
                  <SubLink type="button" disabled={!editable} aria-label={`Shifts per day for ${driver.name}: ${driver.shift_count}`} onClick={() => onEditShiftCount(driver)}>
                    {shifts}
                  </SubLink>
                ) : (
                  shifts
                )}
              </Sub>
            </Who>
            {readOnly ? (
              <Badge variant={tone === "good" ? "success-subtle" : tone === "bad" ? "destructive-subtle" : tone === "warn" ? "warning-subtle" : "secondary"}>
                {markLabel(mark, driver.shift_count)}
              </Badge>
            ) : (
              <>
                <State>{!perTrip && !isMarked(mark) && "Not marked"}</State>
                <Shifts role="group" aria-label={`Worked, ${driver.name}`}>
                  {perTrip ? (
                    <MarkButton type="button" $tone="good" $wide="day" $on={isShiftlessPresent(mark)} aria-pressed={isShiftlessPresent(mark)} disabled={!editable} onClick={() => set(withShiftlessPresent(mark))}>
                      Present
                    </MarkButton>
                  ) : (
                    <>
                      <MarkButton type="button" $tone="good" $wide="day" $on={full} aria-pressed={full} disabled={!editable} onClick={() => set(withFullDay(mark, driver.shift_count))}>
                        Full day
                      </MarkButton>
                      {shiftsToShow(driver.shift_count, mark).map((shift) => {
                        const on = mark.shifts.includes(shift);
                        return (
                          <MarkButton key={shift} type="button" $tone="good" $on={on} aria-pressed={on} aria-label={`Shift ${shift}`} disabled={!editable} onClick={() => set(toggleShift(mark, shift))}>
                            {shift}
                          </MarkButton>
                        );
                      })}
                    </>
                  )}
                </Shifts>
                <Offs role="group" aria-label={`Off, ${driver.name}`}>
                  {OFF_STATUSES.map((status) => {
                    const on = mark.status === status;
                    return (
                      <MarkButton key={status} type="button" $tone={status === "ABSENT" ? "bad" : "warn"} $wide="off" $on={on} aria-pressed={on} disabled={!editable} onClick={() => set(withOff(mark, status))}>
                        {OFF_LABEL[status]}
                      </MarkButton>
                    );
                  })}
                </Offs>
              </>
            )}
          </DriverRow>
        );
      })}
    </Rows>
  );
}

/** Which month is on screen; its name opens the month picker. */
export function MonthStepper({ month, currentMonth, disabled, onPick }: { month: string; currentMonth: string; disabled: boolean; onPick: (month: string) => void }) {
  return (
    <DayPick>
      <Button variant="outline" icon={<ChevronLeftIcon size={18} />} hiddenLabel disabled={disabled} onClick={() => onPick(addMonths(month, -1))}>
        Previous month
      </Button>
      <MonthPicker data-testid="attendance-month-input" aria-label="Choose month" value={month} currentMonth={currentMonth} max={currentMonth} disabled={disabled} onValueChange={(next) => next && onPick(next)} />
      <Button variant="outline" icon={<ChevronRightIcon size={18} />} hiddenLabel disabled={disabled || month >= currentMonth} onClick={() => onPick(addMonths(month, 1))}>
        Next month
      </Button>
    </DayPick>
  );
}

const WEEKDAY = ["S", "M", "T", "W", "T", "F", "S"];

function MarkBox({ driver, date, onOpen }: { driver: AttendanceMonthDriver; date: string; onOpen: () => void }) {
  const mark = driver.days[date] ?? EMPTY_MARK;
  const letters = markLetters(mark, driver.shift_count);
  const label = `${driver.name}, ${Number(date.slice(8))}: ${markLabel(mark, driver.shift_count)}`;
  return (
    <Mark type="button" title={label} aria-label={label} onClick={onOpen} $tone={markTone(mark) ?? undefined} $wide={letters.length > 1}>
      {letters}
    </Mark>
  );
}

/** The muster roll. It scrolls inside its own card, with the names and the days staying in view. */
export function DesktopRegister({ data, onOpenDay }: { data: AttendanceMonth; onOpenDay: (date: string) => void }) {
  const dates = datesInMonth(data.month);
  return (
    <RegisterScroll>
      <Register>
        <PlainTableHead>
          <PlainTableRow>
            <HeadCell scope="col" $first>
              Driver
            </HeadCell>
            {dates.map((date) => (
              <HeadCell key={date} scope="col" $sunday={weekday(date) === 0} $today={date === data.today}>
                {date <= data.today ? (
                  <DayLink type="button" aria-label={`Open ${formatDayLabel(date)}`} onClick={() => onOpenDay(date)}>
                    {Number(date.slice(8))}
                    <LineBreak />
                    {WEEKDAY[weekday(date)]}
                  </DayLink>
                ) : (
                  <>
                    {Number(date.slice(8))}
                    <LineBreak />
                    {WEEKDAY[weekday(date)]}
                  </>
                )}
              </HeadCell>
            ))}
            {["Days", "Full", "Shifts", "Absent", "Leave", "Holiday"].map((heading) => (
              <HeadCell key={heading} scope="col">
                {heading}
              </HeadCell>
            ))}
          </PlainTableRow>
        </PlainTableHead>
        <PlainTableBody>
          {data.drivers.map((driver) => (
            <PlainTableRow key={driver.driver_id}>
              <BodyCell $name>{driver.name}</BodyCell>
              {dates.map((date) => (
                <BodyCell key={date} $sunday={weekday(date) === 0} $today={date === data.today}>
                  {date <= data.today && <MarkBox driver={driver} date={date} onOpen={() => onOpenDay(date)} />}
                </BodyCell>
              ))}
              {[driver.totals.days_present, driver.totals.full_days, driver.totals.shifts, driver.totals.absent, driver.totals.leave, driver.totals.holiday].map((total, i) => (
                <BodyCell key={i}>{total}</BodyCell>
              ))}
            </PlainTableRow>
          ))}
        </PlainTableBody>
      </Register>
    </RegisterScroll>
  );
}

const KEYS: [string, "good" | "bad" | "warn" | undefined, string][] = [
  ["✓", "good", "Full day"],
  ["AB", "good", "Shifts worked"],
  ["P", "good", "Present, paid per trip"],
  ["A", "bad", "Absent"],
  ["L", "warn", "Leave"],
  ["H", "warn", "Holiday"],
  ["·", undefined, "Not marked"],
];

export function RegisterLegend() {
  return (
    <Legend>
      {KEYS.map(([letters, tone, words]) => (
        <Key key={words}>
          <Mark as="span" $tone={tone} $wide={letters.length > 1}>
            {letters}
          </Mark>
          {words}
        </Key>
      ))}
      <Text>Click a date to open that day</Text>
    </Legend>
  );
}
