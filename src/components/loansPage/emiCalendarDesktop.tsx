"use client";

import { formatCurrency, formatDate, formatDayMonth, formatMonth } from "@/lib/format";
import { Alert } from "@ui/components/alert";
import { Box } from "@ui/components/box";
import { Button } from "@ui/components/button";
import { MonthPicker } from "@ui/components/monthPicker";
import { Skeleton } from "@ui/components/skeleton";
import { TwoLine } from "@ui/components/twoLine";
import { ChevronLeftIcon, ChevronRightIcon } from "@ui/icons";
import { ErrorState } from "@ui/patterns/errorState";
import { ListCard } from "@ui/patterns/listCard";
import { calendarCells, comingEmis, emiName, lateWords, overdueEmis } from "./loansDesktop.utils";
import type { CalendarDay, CalendarInstallment } from "./loansPage.types";
import { CalendarLayout, Day, DayNumber, EmiChip, LateTotal, MonthBar, MonthBox, MonthDue, MonthSlot, PlainList, Quiet, Side, SideHead, SideRow, SideTitle, Strong, Week, WeekDay } from "./loansDesktop.styled";

const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export interface EmiCalendarDesktopProps {
  /** YYYY-MM-01 */
  month: string;
  today: string;
  days: CalendarDay[];
  totalDue: number | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onMonth: (month: string) => void;
  onShift: (months: number) => void;
  /** What is late, and what comes next, whatever month is on screen. */
  soon: CalendarDay[] | undefined;
  overdueAmount: number | null;
  onPay?: (emi: CalendarInstallment) => void;
}

/** A month of EMI dates from 768px, with what is late and what comes next beside it. */
export function EmiCalendarDesktop(p: EmiCalendarDesktopProps) {
  const late = overdueEmis(p.soon);
  const next = comingEmis(p.soon, 5);
  const cells = calendarCells(p.month, p.days);
  const inMonth = cells.some((c) => c.emis.length > 0);

  return (
    <ListCard>
      <CalendarLayout>
        <MonthBox>
          <MonthBar aria-busy={p.loading}>
            <Button variant="outline" icon={<ChevronLeftIcon size={18} />} hiddenLabel onClick={() => p.onShift(-1)}>
              Previous month
            </Button>
            <MonthSlot>
              <MonthPicker
                data-testid="loans-calendar-month-input"
                aria-label="Month"
                currentMonth={p.today.slice(0, 7)}
                value={p.month.slice(0, 7)}
                onValueChange={(month) => month && p.onMonth(`${month}-01`)}
              />
            </MonthSlot>
            <Button variant="outline" icon={<ChevronRightIcon size={18} />} hiddenLabel onClick={() => p.onShift(1)}>
              Next month
            </Button>
            <MonthDue>
              {p.loading ? (
                <Skeleton width="9rem" height="1rem" />
              ) : (
                p.totalDue != null &&
                !p.error && (
                  <>
                    <Strong>{formatCurrency(p.totalDue)}</Strong> to pay{late.length > 0 ? ", overdue ones included" : ""}
                  </>
                )
              )}
            </MonthDue>
          </MonthBar>
          {p.error ? (
            <ErrorState title="The EMI dates did not load" description={p.error} onRetry={p.onRetry} retrying={p.loading} />
          ) : (
            <Week data-testid={p.loading ? "loans-calendar-loading" : "loans-calendar"} role="group" aria-label={`EMIs in ${formatMonth(p.month)}`}>
              {WEEK.map((name) => (
                <WeekDay key={name}>{name}</WeekDay>
              ))}
              {cells.map((cell, i) => (
                <Day key={cell.date ?? `blank-${i}`} $blank={!cell.date}>
                  {cell.date && (
                    <>
                      <DayNumber $today={cell.date === p.today} aria-label={formatDate(cell.date)}>
                        {Number(cell.date.slice(8))}
                      </DayNumber>
                      {!p.loading &&
                        cell.emis.map((emi) => (
                          <EmiChip key={emi.id} href={`/admin/loans/${emi.loan_id}`} $late={cell.overdue || emi.status === "BOUNCED"}>
                            {emiName(emi)}
                            <Strong>{formatCurrency(emi.amount_remaining)}</Strong>
                          </EmiChip>
                        ))}
                    </>
                  )}
                </Day>
              ))}
            </Week>
          )}
        </MonthBox>
        <Side>
          {!p.loading && !p.error && !inMonth && <Alert tone="neutral">Nothing is left to pay in {formatMonth(p.month)}.</Alert>}
          <Box as="section" aria-label="Overdue">
            <SideHead>
              <SideTitle level={2}>Overdue</SideTitle>
              {late.length > 0 && p.overdueAmount != null && <LateTotal>{formatCurrency(p.overdueAmount)}</LateTotal>}
            </SideHead>
            {!p.soon ? (
              <Skeleton block width="100%" height="3rem" />
            ) : late.length === 0 ? (
              <Quiet>No EMI is late.</Quiet>
            ) : (
              <PlainList>
                {late.map((emi) => (
                  <SideRow key={emi.id}>
                    <TwoLine strong top={`${formatCurrency(emi.amount_remaining)} · ${emiName(emi)}`} sub={`${formatDayMonth(emi.due_date)} · ${lateWords(emi.due_date, p.today)}`} subTone="danger" />
                    {p.onPay && (
                      <Button variant="outline" size="sm" onClick={() => p.onPay?.(emi)} aria-label={`Mark EMI ${emi.installment_no} of ${emiName(emi)} paid`}>
                        Mark paid
                      </Button>
                    )}
                  </SideRow>
                ))}
              </PlainList>
            )}
          </Box>
          <Box as="section" aria-label="Coming next">
            <SideHead>
              <SideTitle level={2}>Coming next</SideTitle>
            </SideHead>
            {!p.soon ? (
              <Skeleton block width="100%" height="3rem" />
            ) : next.length === 0 ? (
              <Quiet>No EMI in the next six weeks.</Quiet>
            ) : (
              <PlainList>
                {next.map((emi) => (
                  <SideRow key={emi.id}>
                    <Quiet>
                      {formatDayMonth(emi.due_date)} · {emiName(emi)}
                    </Quiet>
                    <Strong>{formatCurrency(emi.amount_remaining)}</Strong>
                  </SideRow>
                ))}
              </PlainList>
            )}
          </Box>
        </Side>
      </CalendarLayout>
    </ListCard>
  );
}
