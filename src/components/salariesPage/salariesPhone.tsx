"use client";

import { Skeleton } from "@ui/components/skeleton";
import { Money } from "@ui/components/money";
import { DataTable } from "@ui/patterns/dataTable";
import { formatCurrency, formatMonth } from "@/lib/format";
import { ListRow } from "@ui/mobile/listRow";
import type { SalaryRow, SalarySheet } from "./salariesPage.types";
import { missingPay, salaryBadge, salaryLines } from "./salariesPhone.utils";
import { Missing } from "./salariesPhone.styled";
import { RecordHero } from "@ui/mobile/recordHero";

const minus = (n: number) => (n > 0 ? `− ${formatCurrency(n)}` : formatCurrency(0));

/**
 * The month's net pay on a phone, with what it is made of underneath: pay
 * earned, then what absences and advances took off it.
 */
export function SalaryPhoneSummary({ sheet, loading }: { sheet?: SalarySheet; loading?: boolean }) {
  const totals = loading ? undefined : sheet?.totals;
  const month = sheet ? formatMonth(sheet.month).split(" ")[0] : null;
  // The server's monthly_salary total leaves out per-trip pay (a per-trip
  // driver has no monthly salary), so the first line is the pay the server's
  // net was worked from: net plus everything taken off it (so it includes pay
  // still owed from last month). The three lines
  // then always add up to the figure above them.
  const earned = totals && totals.net_pay + totals.attendance_cut + totals.advances + totals.deductions;
  const parts = [
    { label: "Salaries and trip pay", short: "salary + trips", value: earned != null ? formatCurrency(earned) : undefined },
    { label: "Absence cuts", short: "absences", value: totals && minus(totals.attendance_cut) },
    { label: "Advances and deductions", short: "advances", value: totals && minus(totals.advances + totals.deductions) },
  ];
  const drivers = loading ? [] : (sheet?.drivers ?? []);
  const priced = drivers.filter((d) => d.net_pay != null);
  const paid = priced.filter((d) => d.is_settled);
  const left = priced.filter((d) => !d.is_settled);
  const wait = <Skeleton width="4rem" height="1.25rem" />;
  return (
    <RecordHero
      testId="salaries-summary"
      aria-busy={!totals}
      eyebrow={`${month ? `Net pay for ${month}` : "Net pay"}${totals && sheet?.is_provisional ? " so far" : ""}`}
      value={
        totals ? (
          <Money value={totals.net_pay} tone={totals.net_pay < 0 ? "negative" : "neutral"} />
        ) : (
          <Skeleton width="9rem" height="2.1rem" />
        )
      }
      tiles={parts.map((p, i) => ({ id: String(i), value: p.value ?? wait, label: p.short }))}
      progress={
        priced.length > 0
          ? {
              percent: (paid.length / priced.length) * 100,
              start: `${paid.length} paid`,
              end: `${left.length} still to pay`,
            }
          : null
      }
    />
  );
}

/** One driver: name, what changed their pay, net pay and whether it is paid. */
function SalaryPhoneRow({ row }: { row: SalaryRow }) {
  const badge = salaryBadge(row);
  return (
    <ListRow
      variant="bare"
      testId={`salary-row-${row.driver_id}`}
      title={row.name}
      lines={[
        [row.place, !row.is_active && "Inactive"].filter(Boolean).join(" · "),
        ...salaryLines(row),
      ]}
      amount={
        row.net_pay != null ? (
          <Money value={row.net_pay} tone={row.net_pay < 0 ? "negative" : "neutral"} />
        ) : (
          <Missing>{missingPay(row)}</Missing>
        )
      }
      badge={badge}
    />
  );
}

/** The drivers as one list; tapping a driver opens their month. */
export function SalaryPhoneList({ rows, onOpen }: { rows: SalaryRow[]; onOpen: (driverId: number) => void }) {
  return (
    <DataTable
      columns={[{ key: "name", header: "Driver", cell: (row: SalaryRow) => row.name }]}
      data={rows}
      rowKey={(row) => String(row.driver_id)}
      rowClickable
      onRowClick={(row) => onOpen(row.driver_id)}
      mobileCard={(row) => <SalaryPhoneRow row={row} />}
    />
  );
}
