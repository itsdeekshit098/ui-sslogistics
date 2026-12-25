"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "../../icons";
import {
  addMonths,
  clampToRange,
  formatLong,
  formatMonthYear,
  isOutOfRange,
  keyTarget,
  monthGrid,
  parseISODate,
  weekdayNames,
} from "../../components/datePicker";
import { Day, DayCell, Grid, Header, Nav, NavButton, Root, Title, Weekday } from "./rangeCalendar.styles";
import type { RangeCalendarProps } from "./rangeCalendar.types";
import { nextRange } from "./rangeCalendar.utils";

const MONDAY = 1;

/**
 * One month to choose a first and a last day in: tap the first, then the last.
 * Both ends are filled and the days between tinted. Weeks start on Monday, and
 * days of the months either side are left out. The keyboard works as in
 * `Calendar`.
 */
export function RangeCalendar({ value, onValueChange, today, min, max, testId }: RangeCalendarProps) {
  const [focused, setFocused] = useState(() => clampToRange(value?.start ?? today, min, max));
  // Whether the next tap is the last day.
  const [ending, setEnding] = useState(false);
  const [moveFocus, setMoveFocus] = useState(false);
  const grid = useRef<HTMLDivElement>(null);

  const { y, m } = parseISODate(focused)!;
  const title = formatMonthYear(y, m);

  useEffect(() => {
    if (moveFocus) grid.current?.querySelector<HTMLButtonElement>('button[tabindex="0"]')?.focus();
  }, [focused, moveFocus]);

  const choose = (day: string) => {
    const next = nextRange(value, day, ending);
    setEnding(next.ending);
    setFocused(day);
    onValueChange(next.range);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const target = keyTarget(event.key, event.shiftKey, focused, MONDAY);
    if (!target) return;
    event.preventDefault();
    setFocused(clampToRange(target, min, max));
    setMoveFocus(true);
  };

  const turn = (months: number) => {
    setMoveFocus(false);
    setFocused(clampToRange(addMonths(focused, months), min, max));
  };

  return (
    <Root data-ui="range-calendar" data-testid={testId}>
      <Header>
        <Title aria-live="polite">{title}</Title>
        <Nav>
          <NavButton type="button" aria-label="Previous month" onClick={() => turn(-1)}>
            <ChevronLeftIcon size={20} />
          </NavButton>
          <NavButton type="button" aria-label="Next month" onClick={() => turn(1)}>
            <ChevronRightIcon size={20} />
          </NavButton>
        </Nav>
      </Header>
      <Grid ref={grid} role="grid" aria-label={title} aria-multiselectable="true" onKeyDown={onKeyDown}>
        {weekdayNames(MONDAY).map((name) => (
          <Weekday key={name} role="columnheader" aria-label={name}>
            {name.slice(0, 1)}
          </Weekday>
        ))}
        {monthGrid(y, m, MONDAY)
          // The sixth week, and sometimes the fifth, is all next month.
          .filter((week) => week.some((d) => d.inMonth))
          .flat()
          .map(({ iso, inMonth }) => {
            if (!inMonth) return <DayCell key={iso} role="gridcell" $between={false} $first={false} $last={false} />;
            const first = value?.start === iso;
            const last = value?.end === iso;
            const within = !!value && iso >= value.start && iso <= value.end;
            return (
              <DayCell key={iso} role="gridcell" $between={within && value.start !== value.end} $first={first} $last={last}>
                <Day
                  type="button"
                  tabIndex={iso === focused ? 0 : -1}
                  disabled={isOutOfRange(iso, min, max)}
                  aria-label={formatLong(iso)}
                  aria-pressed={within}
                  aria-current={iso === today ? "date" : undefined}
                  $end={first || last}
                  $today={iso === today}
                  onClick={() => choose(iso)}
                >
                  {parseISODate(iso)!.d}
                </Day>
              </DayCell>
            );
          })}
      </Grid>
    </Root>
  );
}
