import type { Funding, FundingEntryType } from "@/components/loansPage/loansPage.types";
import { formatCurrency } from "@/lib/format";
import type { FigureLine } from "@ui/patterns/recordParts";

const round = (n: number) => Math.round(n * 100) / 100;

/** Whose loan it is: the lender when borrowed, the borrower when lent. */
export function partyName(funding: Pick<Funding, "direction"> & { lenders?: { name: string } | null; counterparty?: { name: string } | null }): string {
  return (funding.direction === "LENT" ? funding.counterparty?.name : funding.lenders?.name) ?? (funding.direction === "LENT" ? "Money lent" : "Private loan");
}

/** "Pay interest to Venkat Reddy", "Repay Venkat Reddy", or the lender's side of each. */
export function entryTitle(funding: Parameters<typeof partyName>[0], type: FundingEntryType): string {
  const name = partyName(funding);
  const lent = funding.direction === "LENT";
  if (type === "INTEREST_PAID") return lent ? `Receive interest from ${name}` : `Pay interest to ${name}`;
  if (type === "PRINCIPAL_REPAID") return lent ? `Get money back from ${name}` : `Repay ${name}`;
  if (type === "PRINCIPAL_TAKEN") return lent ? `Lend more to ${name}` : `Borrow more from ${name}`;
  return `Adjustment · ${name}`;
}

/** What a percentage charges on an amount for a full month. A preview only; the server works out every real figure. */
export function monthInterest(principal: number, rate: number | null | undefined, basis: string | null | undefined): number | null {
  if (rate == null) return null;
  return round((principal * (basis === "ANNUAL" ? rate / 12 : rate)) / 100);
}

/** Before and after, in the box of an entry's form, with a warning when the amount is more than there is. */
export function entryFigures(funding: Pick<Funding, "direction" | "interest_mode" | "current_rate" | "computed">, type: FundingEntryType, amount: number): { lines: FigureLine[]; warning: string | null } {
  const lent = funding.direction === "LENT";
  const due = funding.computed?.interest_due ?? 0;
  const left = funding.computed?.principal_outstanding ?? 0;

  if (type === "INTEREST_PAID") {
    const after = round(due - amount);
    return {
      lines: [
        { label: lent ? "Interest to collect now" : "Interest due now", value: formatCurrency(Math.max(due, 0)) },
        after < -0.004 ? { label: "Paid ahead after this", value: formatCurrency(-after), total: true } : { label: "Interest left after this", value: formatCurrency(Math.max(after, 0)), total: true },
      ],
      warning: amount > 0 && after < -0.004 ? `This is more than what is ${lent ? "to collect" : "due"}. The rest counts as paid ahead.` : null,
    };
  }

  const after = round(type === "PRINCIPAL_TAKEN" ? left + amount : left - amount);
  const rate = funding.current_rate;
  const month = funding.interest_mode === "FIXED" ? (after > 0 ? (rate?.fixed_interest_amount ?? null) : 0) : monthInterest(Math.max(after, 0), rate?.roi, rate?.roi_basis);
  const over = after < -0.004;
  return {
    lines: [
      { label: "Principal left now", value: formatCurrency(left) },
      { label: "Principal left after this", value: formatCurrency(Math.max(after, 0)), total: month == null },
      ...(month != null ? [{ label: "Interest for a month from now", value: formatCurrency(month), total: true }] : []),
    ],
    warning: over ? "This is more than the principal left." : null,
  };
}
