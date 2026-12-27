import type { BadgeProps } from "@ui/components/badge";
import type { ConfirmPhoneWords } from "@ui/patterns/confirmModal";
import { STAYS_CROSSED_OUT } from "@/lib/confirmWords";
import { formatCurrency, formatDayMonth } from "@/lib/format";
import {
  getFundingEntryTypeLabel,
  type Funding,
  type FundingEntry,
  type MonthlyBreakdownRow,
} from "@/components/loansPage/loansPage.types";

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

/** What undoing an entry does to the money. Interest is always worked out again as if the entry had never been there. */
function entryUndone(entry: Pick<FundingEntry, "entry_type" | "amount">, lent: boolean): string {
  const amount = formatCurrency(entry.amount);
  const owed = lent ? "what they owe you" : "what you owe";
  switch (entry.entry_type) {
    case "INTEREST_PAID":
      return `The ${amount} goes back to interest left to ${lent ? "receive" : "pay"}.`;
    case "PRINCIPAL_TAKEN":
      return `The ${amount} comes off ${owed}, and so does the interest on it.`;
    default:
      return `The ${amount} goes back to ${owed}, with interest on it from that day.`;
  }
}

/** What a phone asks before a private loan's entry is undone. */
export function undoEntryWords(
  entry: Pick<FundingEntry, "entry_type" | "amount" | "entry_date" | "reference" | "payment_method">,
  funding: Pick<Funding, "direction"> & { lenders?: { name: string } | null; counterparty?: { name: string } | null },
): ConfirmPhoneWords {
  const lent = funding.direction === "LENT";
  return {
    title: "Undo this entry?",
    name: `${formatCurrency(entry.amount)} · ${getFundingEntryTypeLabel(entry.entry_type, funding.direction)}`,
    lines: [
      [lent ? funding.counterparty?.name : funding.lenders?.name, formatDayMonth(entry.entry_date), entry.reference ?? entry.payment_method]
        .filter(Boolean)
        .join(" · "),
    ],
    text: `${entryUndone(entry, lent)} ${STAYS_CROSSED_OUT}`,
    confirmText: "Undo entry",
  };
}
