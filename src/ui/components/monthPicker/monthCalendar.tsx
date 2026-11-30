"use client";

import { useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "../../icons";
import { Footer, FooterButton, Header, NavButton, Title } from "../datePicker/calendar.styles";
import { monthName, parseISOMonth, toISOMonth } from "../datePicker/datePicker.utils";
import { MonthButton, MonthGrid, Panel } from "./monthPicker.styles";

export interface MonthCalendarProps {
  /** The chosen month as "YYYY-MM", or null. */
  value: string | null;
  /** A month, or null from the Clear shortcut. */
  onSelect: (month: string | null) => void;
  /** The current month "YYYY-MM": marked in the grid and used by "This month". */
  currentMonth: string;
  min?: string;
  max?: string;
  clearable?: boolean;
}

/**
 * A year of months to choose one from: the panel the MonthPicker opens, for
 * screens that need their own trigger. It opens on the year of `value`.
 */
export function MonthCalendar({ value, onSelect, currentMonth, min, max, clearable = false }: MonthCalendarProps) {
  const selected = parseISOMonth(value) ? value : null;
  const [year, setYear] = useState(() => (parseISOMonth(selected) ?? parseISOMonth(currentMonth))?.y ?? 1970);
  const outOfRange = (iso: string) => (!!min && iso < min) || (!!max && iso > max);

  return (
    <Panel data-ui="month-panel">
      <Header>
        <NavButton type="button" aria-label="Previous year" onClick={() => setYear((y) => y - 1)}>
          <ChevronLeftIcon size={16} />
        </NavButton>
        <Title aria-live="polite">{year}</Title>
        <NavButton type="button" aria-label="Next year" onClick={() => setYear((y) => y + 1)}>
          <ChevronRightIcon size={16} />
        </NavButton>
      </Header>
      <MonthGrid role="group" aria-label={`Months of ${year}`}>
        {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => {
          const iso = toISOMonth(year, m);
          return (
            <MonthButton
              key={iso}
              type="button"
              aria-pressed={iso === selected}
              aria-label={`${monthName(m)} ${year}`}
              disabled={outOfRange(iso)}
              $selected={iso === selected}
              $current={iso === currentMonth}
              onClick={() => onSelect(iso)}
            >
              {monthName(m)}
            </MonthButton>
          );
        })}
      </MonthGrid>
      <Footer>
        <FooterButton type="button" disabled={outOfRange(currentMonth)} onClick={() => onSelect(currentMonth)}>
          This month
        </FooterButton>
        {clearable && (
          <FooterButton type="button" disabled={!selected} onClick={() => onSelect(null)}>
            Clear
          </FooterButton>
        )}
      </Footer>
    </Panel>
  );
}
