import type { BadgeProps } from "@ui/components/badge";
import { formatCurrency, formatDayMonth, labelFromCode } from "@/lib/format";
import { getLoanStatusLabel, type Funding, type FundingRate, type Loan } from "./loansPage.types";

export type LoanTone = "bad" | "warn" | "neutral" | "done";

export interface LoanDue {
  tone: LoanTone;
  label: string;
  variant: NonNullable<BadgeProps["variant"]>;
}

/** Whole days from `today` to `date`, both YYYY-MM-DD; negative when `date` has passed. */
function daysUntil(date: string, today: string): number {
  const at = (d: string) => {
    const [y, m, day] = d.slice(0, 10).split("-").map(Number);
    return Date.UTC(y, m - 1, day);
  };
  return Math.round((at(date) - at(today)) / 86_400_000);
}

/**
 * What a loan's row says about its next EMI, and how loudly: overdue in red,
 * due within three days in amber, anything later as a plain date. A closed
 * loan shows its status; a loan with nothing left due says so.
 */
export function loanDue(loan: Loan, today: string): LoanDue {
  const { balance } = loan;
  if (loan.status !== "ACTIVE") {
    return { tone: "done", label: getLoanStatusLabel(loan.status), variant: "secondary" };
  }
  if (balance.overdue_count > 0) {
    if (balance.overdue_count > 1) {
      return { tone: "bad", label: `${balance.overdue_count} EMIs overdue`, variant: "destructive-subtle" };
    }
    const late = balance.next_due_date ? -daysUntil(balance.next_due_date, today) : 0;
    const label = late > 0 ? `Overdue ${late} ${late === 1 ? "day" : "days"}` : "Overdue";
    return { tone: "bad", label, variant: "destructive-subtle" };
  }
  if (!balance.next_due_date) {
    return { tone: "done", label: "Paid off", variant: "success-subtle" };
  }
  const days = daysUntil(balance.next_due_date, today);
  if (days <= 0) return { tone: "warn", label: "Due today", variant: "warning-subtle" };
  if (days === 1) return { tone: "warn", label: "Due tomorrow", variant: "warning-subtle" };
  if (days <= 3) return { tone: "warn", label: `Due in ${days} days`, variant: "warning-subtle" };
  return { tone: "neutral", label: `Due ${formatDayMonth(balance.next_due_date)}`, variant: "secondary" };
}

/** The line under the lender when the loan has no vehicle: its type, and the collateral if any. */
export function loanKindLine(loan: Loan): string {
  const type = labelFromCode(loan.loan_type);
  const kind = /loan$/i.test(type) ? type : `${type} loan`;
  return [kind, loan.collateral_description].filter(Boolean).join(" · ");
}

/** "2% a month", "18% a year" or "₹5,000 a month" for one rate. */
export function rateWords(rate: FundingRate | null, mode: Funding["interest_mode"]): string | null {
  if (!rate) return null;
  if (mode === "FIXED") return `${formatCurrency(rate.fixed_interest_amount ?? 0)} a month`;
  if (rate.roi == null) return null;
  return `${rate.roi}% ${rate.roi_basis === "ANNUAL" ? "a year" : "a month"}`;
}

/**
 * A private funding's row: interest waiting to be paid (or collected) in
 * amber, otherwise open and up to date, or settled.
 */
export function fundingDue(funding: Funding): LoanDue {
  if (funding.status !== "OPEN") return { tone: "done", label: "Settled", variant: "secondary" };
  const due = funding.computed?.interest_due ?? 0;
  if (due > 0.004) {
    return { tone: "warn", label: `${formatCurrency(due)} ${funding.direction === "LENT" ? "to collect" : "due"}`, variant: "warning-subtle" };
  }
  return { tone: "neutral", label: "Up to date", variant: "success-subtle" };
}
