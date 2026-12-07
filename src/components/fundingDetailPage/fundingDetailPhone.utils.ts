import type { BadgeProps } from "@ui/components/badge";
import type { MonthlyBreakdownRow } from "@/components/loansPage/loansPage.types";

export { rateWords } from "@/components/loansPage/loanPhoneRow.utils";

/** Days in the calendar month of a YYYY-MM(-DD) value. */
function daysInMonth(month: string): number {
  const [y, m] = month.slice(0, 7).split("-").map(Number);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

/** Under a month of interest: how far a running month has got, or the days and rate it was charged at. */
export function interestMonthLine(row: MonthlyBreakdownRow, today: string): string {
  if (row.month.slice(0, 7) === today.slice(0, 7)) {
    return `${row.days} of ${daysInMonth(row.month)} days so far`;
  }
  const rate = row.monthly_rate != null ? `${row.monthly_rate}%` : "a fixed amount";
  return `${row.days} ${row.days === 1 ? "day" : "days"} at ${rate}`;
}

/**
 * Where a month's interest stands: still running, fully paid, partly paid, or
 * due. Null for a month that charged nothing.
 */
export function interestMonthBadge(
  row: MonthlyBreakdownRow,
  today: string,
): { label: string; variant: NonNullable<BadgeProps["variant"]> } | null {
  const running = row.month.slice(0, 7) === today.slice(0, 7);
  if (row.interest_balance <= 0.004) {
    if (row.interest_accrued <= 0) return null;
    return { label: "Paid", variant: "success-subtle" };
  }
  if (running) return { label: "Running", variant: "secondary" };
  if (row.interest_paid > 0) return { label: "Part paid", variant: "warning-subtle" };
  return { label: "Due", variant: "warning-subtle" };
}
