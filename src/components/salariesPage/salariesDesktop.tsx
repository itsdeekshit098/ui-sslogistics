"use client";

import { DeskPage } from "@/components/desktopParts";
import { addMonths, dayInIndia } from "@/lib/dateOnly";
import { formatCurrency, formatMonth } from "@/lib/format";
import { statusLabel } from "@/lib/statusLabels";
import { Alert } from "@ui/components/alert";
import { Badge } from "@ui/components/badge";
import { Button } from "@ui/components/button";
import { Input } from "@ui/components/input";
import { MonthPicker } from "@ui/components/monthPicker";
import { Skeleton } from "@ui/components/skeleton";
import { NameLink, TwoLine } from "@ui/components/twoLine";
import { ChevronLeftIcon, ChevronRightIcon, DownloadIcon, SearchIcon } from "@ui/icons";
import type { ColumnDef } from "@ui/patterns/dataTable";
import { EmptyState } from "@ui/patterns/emptyState";
import { ListTable } from "@ui/patterns/enterpriseTable";
import { ErrorState } from "@ui/patterns/errorState";
import { ListBar, ListCard, ListFoot, ListSearch } from "@ui/patterns/listCard";
import { PageHeader } from "@ui/patterns/pageHeader";
import { RowEnd } from "@ui/patterns/rowMenu";
import { cutWords, missingWords, monthEndWords, monthName, nextStep, paidOn, payBasisWords, type SalaryStep } from "./salariesDesktop.utils";
import { hasPayBasis } from "./salariesPhone.utils";
import type { SalaryPayments, SalaryRow, SalarySheet } from "./salariesPage.types";
import { MonthBar, MonthSlot, MonthTotal, Net, Notices, Quiet, Strong, TotalFigure, TotalLabel } from "./salariesDesktop.styled";

const STEP: Record<Exclude<SalaryStep, null>, string> = { set: "Set salary", trips: "Enter trips", advance: "Give advance", pay: "Pay" };

export interface SalariesDesktopProps {
  sheet: SalarySheet | null;
  rows: SalaryRow[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  /** Last month's payments, while this month is on screen. */
  lastMonth: SalaryPayments | null;
  onMonth: (month: string) => void;
  search: string;
  onSearch: (text: string) => void;
  exporting: boolean;
  exportError: string | null;
  onExport: () => void;
  onSetSalaries: () => void;
  onOpen: (driverId: number) => void;
  onStep: (row: SalaryRow, step: Exclude<SalaryStep, null>) => void;
}

/** A month of salaries from 768px: who gets what, why, and the one thing to do next for each. */
export function SalariesDesktop(p: SalariesDesktopProps) {
  const { sheet } = p;
  const month = sheet?.month;
  const currentMonth = sheet?.today.slice(0, 7);
  const running = sheet?.is_provisional ?? false;
  const pay = sheet?.payments;
  const missing = sheet ? missingWords(sheet.drivers) : null;
  const looking = p.search.trim();
  const waiting = pay ? pay.unpaid_count : 0;
  const everyone = pay ? pay.unpaid_count + pay.paid_count : 0;

  const columns: ColumnDef<SalaryRow>[] = [
    {
      key: "driver",
      header: "Driver",
      width: 230,
      cell: (row) => (
        <TwoLine
          strong
          top={
            <NameLink onClick={() => p.onOpen(row.driver_id)} data-testid={`salary-open-${row.driver_id}`}>
              {row.name}
            </NameLink>
          }
          sub={[row.place, !row.is_active && statusLabel("person", "inactive").label].filter(Boolean).join(" · ")}
        />
      ),
    },
    { key: "salary", header: "Salary", align: "right", width: 140, cell: (row) => (hasPayBasis(row) ? payBasisWords(row) : <Quiet>Not set</Quiet>) },
    {
      key: "cut",
      header: "Days cut",
      width: 170,
      cell: (row) => {
        if (row.pay_type === "PER_TRIP") return <Quiet>–</Quiet>;
        const words = cutWords(row);
        return (
          <TwoLine
            top={words ? (hasPayBasis(row) ? `${words} − ${formatCurrency(row.attendance_cut)}` : words) : "None"}
            sub={row.unmarked_days > 0 && !row.is_settled ? `${row.unmarked_days} ${row.unmarked_days === 1 ? "day" : "days"} not marked` : undefined}
          />
        );
      },
    },
    {
      key: "advances",
      header: "Advances",
      width: 140,
      cell: (row) => (
        <TwoLine top={row.advances > 0 ? `− ${formatCurrency(row.advances)}` : "None"} sub={row.deductions > 0 ? `Deductions − ${formatCurrency(row.deductions)}` : undefined} />
      ),
    },
    {
      key: "net",
      header: "Net pay",
      align: "right",
      width: 150,
      cell: (row) => {
        if (row.net_pay == null) return <Quiet>{hasPayBasis(row) ? "Add the trips first" : "Set the pay first"}</Quiet>;
        const sub =
          row.is_settled && row.amount_paid != null && row.amount_paid !== row.net_pay
            ? `Paid ${formatCurrency(row.amount_paid)}`
            : row.owed_from_last_month > 0
              ? `${formatCurrency(row.owed_from_last_month)} from last month`
              : undefined;
        return <TwoLine align="right" top={<Net $bad={row.net_pay < 0}>{formatCurrency(row.net_pay)}</Net>} sub={sub} />;
      },
    },
    {
      key: "action",
      header: "",
      align: "right",
      width: 150,
      cell: (row) => {
        const step = nextStep(row, running);
        return (
          <RowEnd>
            {step ? (
              <Button variant="outline" onClick={() => p.onStep(row, step)} data-testid={`salary-${step}-${row.driver_id}`}>
                {step === "set" && row.pay_type === "PER_TRIP" ? "Set rate" : STEP[step]}
              </Button>
            ) : (
              <Badge variant={statusLabel("salary", "paid").variant}>{row.settled_at ? paidOn(dayInIndia(row.settled_at)) : "Paid"}</Badge>
            )}
          </RowEnd>
        );
      },
    },
  ];

  const header = (
    <PageHeader
      title="Salaries"
      actions={
        <>
          <Button variant="outline" icon={<DownloadIcon size={16} />} data-testid="salaries-export-btn" disabled={p.loading || p.exporting || !sheet?.drivers.length} onClick={p.onExport}>
            {p.exporting ? "Preparing…" : "Export"}
          </Button>
          <Button variant="outline" disabled={p.loading || !sheet?.drivers.length} onClick={p.onSetSalaries} data-testid="salaries-set-btn">
            Set salaries
          </Button>
        </>
      }
    />
  );

  if (!sheet || !month || !currentMonth) {
    return (
      <DeskPage>
        {header}
        <ListCard>
          {p.error && !p.loading ? (
            <ErrorState title="Salaries did not load" description={p.error} onRetry={p.onRetry} />
          ) : (
            <>
              <MonthBar data-testid="salaries-summary" aria-busy="true">
                <Skeleton width="16rem" height="2.5rem" />
                <MonthTotal>
                  <Skeleton width="8rem" height="2.875rem" />
                </MonthTotal>
              </MonthBar>
              <ListTable caption="Salaries" columns={columns} data={[]} rowKey={(row) => String(row.driver_id)} loading showActions={false} />
            </>
          )}
        </ListCard>
      </DeskPage>
    );
  }

  const { totals } = sheet;
  const taken = totals.advances + totals.deductions;
  return (
    <DeskPage>
      {header}
      {p.exportError && <Alert tone="danger">{p.exportError}</Alert>}
      <ListCard>
        <MonthBar data-testid="salaries-summary" aria-busy={p.loading}>
          <Button variant="outline" icon={<ChevronLeftIcon size={18} />} hiddenLabel disabled={p.loading} onClick={() => p.onMonth(addMonths(month, -1))}>
            Previous month
          </Button>
          <MonthSlot>
            <MonthPicker data-testid="salaries-month-input" aria-label="Choose month" value={month} currentMonth={currentMonth} max={currentMonth} disabled={p.loading} onValueChange={(next) => next && p.onMonth(next)} />
          </MonthSlot>
          <Button variant="outline" icon={<ChevronRightIcon size={18} />} hiddenLabel disabled={p.loading || month >= currentMonth} onClick={() => p.onMonth(addMonths(month, 1))}>
            Next month
          </Button>
          {running ? (
            <Badge variant={statusLabel("person", "inactive").variant}>{monthEndWords(sheet)}</Badge>
          ) : (
            everyone > 0 && (
              <Badge variant={statusLabel("salary", waiting > 0 ? "to_pay" : "paid").variant}>{waiting > 0 ? `${waiting} of ${everyone} not paid` : "Everyone is paid"}</Badge>
            )
          )}
          <MonthTotal>
            <TotalLabel>{running ? "Net pay so far" : waiting > 0 ? "Still to pay" : "Net pay"}</TotalLabel>
            {p.loading ? <Skeleton width="8rem" height="1.75rem" /> : <TotalFigure>{formatCurrency(!running && waiting > 0 && pay ? pay.unpaid_total : totals.net_pay)}</TotalFigure>}
          </MonthTotal>
        </MonthBar>
        {(p.error || (p.lastMonth && p.lastMonth.unpaid_count > 0) || missing) && (
          <Notices>
            {p.error && (
              <Alert
                tone="danger"
                verticalAlign="middle"
                action={
                  <Button variant="outline" size="sm" onClick={p.onRetry} disabled={p.loading}>
                    Try again
                  </Button>
                }
              >
                That month did not load. {p.error}
              </Alert>
            )}
            {p.lastMonth && p.lastMonth.unpaid_count > 0 && (
              <Alert
                tone="danger"
                verticalAlign="middle"
                action={
                  <Button variant="outline" size="sm" onClick={() => p.onMonth(addMonths(month, -1))}>
                    Pay {monthName(addMonths(month, -1))}
                  </Button>
                }
              >
                <Strong>
                  {p.lastMonth.unpaid_count} {monthName(addMonths(month, -1))} {p.lastMonth.unpaid_count === 1 ? "salary is" : "salaries are"} not paid yet
                </Strong>
                , {formatCurrency(p.lastMonth.unpaid_total)} in all.
              </Alert>
            )}
            {missing && <Alert tone="warning">{missing}</Alert>}
          </Notices>
        )}
        {sheet.drivers.length === 0 ? (
          <EmptyState title="No drivers yet" description="Add drivers on the Drivers page; they appear here once they exist." />
        ) : (
          <>
            <ListBar
              tools={
                <ListSearch>
                  <Input
                    type="search"
                    data-testid="salaries-search-input"
                    aria-label="Search driver or place"
                    placeholder="Driver or place"
                    value={p.search}
                    onChange={(e) => p.onSearch(e.target.value)}
                    icon={<SearchIcon size={16} />}
                    clearable
                    clearLabel="Clear search"
                  />
                </ListSearch>
              }
            />
            {p.rows.length === 0 && !p.loading ? (
              <EmptyState title={`No driver matches “${looking}”`} description="Check the spelling, or try a part of the name." actionLabel="Clear search" onAction={() => p.onSearch("")} />
            ) : (
              <ListTable caption={`${formatMonth(month)} salaries`} columns={columns} data={p.rows} rowKey={(row) => String(row.driver_id)} loading={p.loading} showActions={false} />
            )}
          </>
        )}
        {sheet.drivers.length > 0 && !p.loading && (
          <ListFoot>
            {running
              ? `You can pay salaries once ${monthName(month)} is over. Until then, absences and advances can still change them.`
              : `${sheet.drivers.length} ${sheet.drivers.length === 1 ? "driver" : "drivers"} · ${formatCurrency(totals.net_pay)} in all${pay && pay.paid_total > 0 ? ` · ${formatCurrency(pay.paid_total)} paid` : ""}`}
            {` · Salaries ${formatCurrency(totals.monthly_salary)}, days cut − ${formatCurrency(totals.attendance_cut)}, advances and deductions − ${formatCurrency(taken)}`}
            {totals.owed_from_last_month > 0 && `, owed from last month + ${formatCurrency(totals.owed_from_last_month)}`}
          </ListFoot>
        )}
      </ListCard>
    </DeskPage>
  );
}
