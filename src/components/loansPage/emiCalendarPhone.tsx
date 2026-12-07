"use client";

import { useMemo, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@ui/icons";
import { Badge } from "@ui/components/badge";
import { Money } from "@ui/components/money";
import { Skeleton } from "@ui/components/skeleton";
import { ErrorState } from "@ui/patterns/errorState";
import { formatDayMonth, labelFromCode } from "@/lib/format";
import { Amount, Line, Main, Side, Title } from "@/components/phoneDetail";
import type { CalendarDay } from "./loansPage.types";
import { dayMark, emiBadge, monthCells } from "./emiCalendarPhone.utils";
import {
  Arrow,
  Blank,
  Card,
  Day,
  DayButton,
  Dot,
  Empty,
  Grid,
  Item,
  ListHead,
  ListTitle,
  MonthBar,
  MonthName,
  RowButton,
  Rows,
  ShowAll,
  Stack,
  Total,
  Weekday,
} from "./emiCalendarPhone.styled";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export interface EmiCalendarPhoneProps {
  /** First day of the month shown, YYYY-MM-DD. */
  month: string;
  monthName: string;
  days: CalendarDay[];
  totalDue: number | null;
  loading: boolean;
  error: string | null;
  today: string;
  onRetry: () => void;
  onShift: (delta: number) => void;
  onOpenLoan: (loanId: number) => void;
}

/**
 * The EMI calendar on a phone: the month as a grid of dates, a dot under each
 * date with an EMI (red overdue, amber within three days), then that month's
 * EMIs in one list, overdue first. Tapping a date narrows the list to it.
 */
export function EmiCalendarPhone({
  month,
  monthName,
  days,
  totalDue,
  loading,
  error,
  today,
  onRetry,
  onShift,
  onOpenLoan,
}: EmiCalendarPhoneProps) {
  const [picked, setPicked] = useState<string | null>(null);
  const byDate = useMemo(() => new Map(days.map((d) => [d.date.slice(0, 10), d])), [days]);
  const shift = (delta: number) => {
    setPicked(null);
    onShift(delta);
  };

  // Overdue days come first whatever their date, so what needs attention
  // isn't buried mid-month.
  const ordered = [...days].sort((a, b) => {
    if (a.is_overdue !== b.is_overdue) return a.is_overdue ? -1 : 1;
    return a.date.localeCompare(b.date);
  });
  const shown = picked ? ordered.filter((d) => d.date.slice(0, 10) === picked) : ordered;
  const rows = shown.flatMap((d) => d.installments.map((installment) => ({ day: d, installment })));
  const short = monthName.split(" ")[0];

  return (
    <Stack>
      <Card>
        <MonthBar>
          <Arrow type="button" aria-label="Previous month" onClick={() => shift(-1)}>
            <ChevronLeftIcon size={20} />
          </Arrow>
          <MonthName>{monthName}</MonthName>
          <Arrow type="button" aria-label="Next month" onClick={() => shift(1)}>
            <ChevronRightIcon size={20} />
          </Arrow>
        </MonthBar>
        <Grid role="grid" aria-label={`EMIs in ${monthName}`} aria-busy={loading || undefined}>
          {WEEKDAYS.map((w) => (
            <Weekday key={w}>{w}</Weekday>
          ))}
          {monthCells(month).map((date, i) => {
            if (!date) return <Blank key={`blank-${i}`} />;
            const day = byDate.get(date);
            const mark = loading ? null : dayMark(day, today);
            const n = Number(date.slice(8));
            if (!mark) {
              return (
                <Day key={date} $today={date === today}>
                  {n}
                  <Dot $mark={null} />
                </Day>
              );
            }
            const count = day?.installments.length ?? 0;
            return (
              <DayButton
                key={date}
                type="button"
                $today={date === today}
                $selected={picked === date}
                aria-pressed={picked === date}
                aria-label={`${formatDayMonth(date)}, ${count} ${count === 1 ? "EMI" : "EMIs"}${mark === "overdue" ? ", overdue" : ""}`}
                onClick={() => setPicked(picked === date ? null : date)}
              >
                {n}
                <Dot $mark={mark} />
              </DayButton>
            );
          })}
        </Grid>
      </Card>

      {error ? (
        <ErrorState title="Couldn't load the calendar" description={error} onRetry={onRetry} />
      ) : (
        <Card data-testid="loans-calendar-list">
          <ListHead>
            <ListTitle>{picked ? `Due on ${formatDayMonth(picked)}` : `Due in ${short}`}</ListTitle>
            {picked ? (
              <ShowAll type="button" onClick={() => setPicked(null)}>
                Show all
              </ShowAll>
            ) : (
              <Total>{loading || totalDue == null ? "—" : <Money value={totalDue} />}</Total>
            )}
          </ListHead>
          {loading ? (
            <Rows role="status" aria-label="Loading EMI calendar" data-testid="loans-calendar-loading">
              {[0, 1, 2].map((i) => (
                <Item key={i}>
                  <RowButton type="button" disabled>
                    <Main>
                      <Skeleton width="8rem" height="1rem" />
                      <Skeleton width="6rem" height="0.875rem" />
                    </Main>
                    <Side>
                      <Skeleton width="4.5rem" height="1rem" />
                    </Side>
                  </RowButton>
                </Item>
              ))}
            </Rows>
          ) : rows.length === 0 ? (
            <Empty>No EMIs fall in this month, and nothing is overdue.</Empty>
          ) : (
            <Rows>
              {rows.map(({ day, installment }) => {
                const loan = installment.loan;
                const badge = emiBadge(installment, day, today);
                const name = loan?.lenders?.name ?? (loan ? labelFromCode(loan.loan_type) : "Loan");
                return (
                  <Item key={installment.id}>
                    <RowButton
                      type="button"
                      data-testid={`calendar-emi-${installment.id}`}
                      disabled={!loan}
                      onClick={() => loan && onOpenLoan(loan.id)}
                    >
                      <Main>
                        <Title>{name}</Title>
                        <Line>
                          {[
                            formatDayMonth(day.date),
                            `EMI ${installment.installment_no}`,
                            loan?.vehicles?.vehicle_number,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </Line>
                      </Main>
                      <Side>
                        <Amount>
                          <Money value={installment.amount_remaining} />
                        </Amount>
                        {badge && <Badge variant={badge.variant}>{badge.label}</Badge>}
                      </Side>
                    </RowButton>
                  </Item>
                );
              })}
            </Rows>
          )}
        </Card>
      )}
    </Stack>
  );
}
