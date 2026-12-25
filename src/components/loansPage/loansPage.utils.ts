import type { InstallmentStatus, LoanPayment } from "./loansPage.types";
import { todayInIndia } from "@/lib/dateOnly";

// Loan-specific display helpers — due-date proximity and installment-status
// badges, used by the loans list, the two detail pages and the EMI calendar.
// Generic formatters (currency, date, month, todayString) live in
// @/lib/format since Clients and Fundings need them too.

/** First and last day of the month containing `date`. */
export function monthBounds(date: Date): { from: string; to: string } {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  return {
    from: new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 10),
    to: new Date(Date.UTC(year, month + 1, 0)).toISOString().slice(0, 10),
  };
}

export function shiftMonth(from: string, delta: number): string {
  const [year, month] = from.slice(0, 7).split("-").map(Number);
  return new Date(Date.UTC(year, month - 1 + delta, 1)).toISOString().slice(0, 10);
}

/** Signed day count from today; negative means the date has passed. */
export function daysFromToday(dateStr: string): number {
  const today = new Date(todayInIndia());
  const target = new Date(dateStr.slice(0, 10));
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

/** "in 3 days" / "5 days ago" / "today", for the Next EMI column. */
export function relativeDueLabel(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  const days = daysFromToday(dateStr);
  if (days === 0) return "today";
  if (days === 1) return "tomorrow";
  if (days === -1) return "yesterday";
  return days > 0 ? `in ${days} days` : `${Math.abs(days)} days ago`;
}

export const INSTALLMENT_STATUS_LABELS: Record<InstallmentStatus, string> = {
  PAID: "Paid",
  PARTIAL: "Partly paid",
  OVERDUE: "Overdue",
  PENDING: "Pending",
  WAIVED: "Waived",
  BOUNCED: "Bounced",
};

/**
 * Badge tone for an installment's status, driven by the same tokens as
 * every other status indicator in the app (see src/ui/components/badge) —
 * Overdue and Bounced are the two that demand attention, so they're the
 * only ones in destructive red.
 */
export function installmentStatusVariant(
  status: InstallmentStatus,
): "success-subtle" | "warning-subtle" | "destructive-subtle" | "outline" | "info-subtle" {
  switch (status) {
    case "PAID":
      return "success-subtle";
    case "PARTIAL":
      return "warning-subtle";
    case "OVERDUE":
    case "BOUNCED":
      return "destructive-subtle";
    case "WAIVED":
      return "outline";
    default:
      return "info-subtle";
  }
}

/**
 * The payment that closed a foreclosed loan: the newest foreclosure that still
 * stands. Reversing it reopens the loan (sql/55 picks it the same way).
 */
export function closingPayment(payments: LoanPayment[]): LoanPayment | null {
  return payments
    .filter((p) => p.payment_type === "FORECLOSURE" && !p.is_reversed && !p.is_reversal)
    .reduce<LoanPayment | null>((latest, p) => (!latest || p.id > latest.id ? p : latest), null);
}

/** What foreclosing does, said before it is done. `unpaid` is the server's count of EMIs left. */
export function foreclosureNotice(unpaid: number): string {
  const stops =
    unpaid > 1 ? `The ${unpaid} unpaid EMIs stop. ` : unpaid === 1 ? "The 1 unpaid EMI stops. " : "";
  return `This closes the loan. ${stops}Ask the bank to stop the auto debit too.`;
}

/** Percentage of a loan's installments settled, for the progress bar. */
/** "in 12 days" / "in 5 months" / "in 2.5 years", for the Last EMI column. */
export function relativeEndLabel(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  const days = daysFromToday(dateStr);
  if (days < 0) return "date passed";
  if (days === 0) return "today";
  if (days < 45) return `in ${days} day${days === 1 ? "" : "s"}`;
  const months = Math.round(days / 30.44);
  if (months < 24) return `in ${months} months`;
  return `in ${(months / 12).toFixed(1).replace(/\.0$/, "")} years`;
}

export function progressPercent(paid: number, total: number): number {
  if (!total) return 0;
  return Math.min(100, Math.round((paid / total) * 100));
}

/**
 * Implied flat annual rate from the schedule alone — EMI × tenure vs
 * principal — not the reducing-balance rate a lender actually applies. This
 * is a display-only estimate for cross-checking the stored interest_rate,
 * not a number stored or fed back into the schedule. Returns null (rather
 * than a negative/zero rate) whenever the schedule's total payable doesn't
 * fall below the principal — that only happens with a part schedule or bad
 * data, where "% p.a." would be actively misleading. Total payable equal to
 * principal is a real, valid case (an interest-free arrangement) and
 * correctly reports 0%.
 */
export function flatRoiFromSchedule(
  principal: number,
  totalPayable: number,
  totalInstallments: number,
): number | null {
  if (!principal || !totalInstallments) return null;
  const totalInterest = totalPayable - principal;
  if (totalInterest < 0) return null;
  const tenureYears = totalInstallments / 12;
  return (totalInterest / principal / tenureYears) * 100;
}

/** Mirrors FUNDING_SORTS in api/fundings/fundings.utils.ts — the server sorts. */
export type FundingSortKey =
  | "newest"
  | "oldest"
  | "principal"
  | "rate"
  | "monthly_interest"
  | "interest_due";

export const FUNDING_SORT_OPTIONS: { value: FundingSortKey; label: string }[] = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "principal", label: "Principal: high to low" },
  { value: "rate", label: "Rate: high to low" },
  { value: "monthly_interest", label: "Monthly interest: high to low" },
  { value: "interest_due", label: "Interest till date: high to low" },
];

/** Mirrors LOAN_SORTS in api/loans/loans.utils.ts — the server sorts. */
export type LoanSortKey = "ending_soon" | "newest";

export const LOAN_SORT_OPTIONS: { value: LoanSortKey; label: string }[] = [
  { value: "ending_soon", label: "Ending soonest" },
  { value: "newest", label: "Newest first" },
];

/** The calendar request for the month that starts on `monthStart` (YYYY-MM-01). */
export function calendarUrl(monthStart: string): string {
  const [year, month] = monthStart.slice(0, 7).split("-").map(Number);
  const to = new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10);
  return `/api/loans/calendar?from=${monthStart}&to=${to}`;
}

/** The Private Fundings or Lent Out request. The API orders and filters every funding, not just the 50 returned. */
export function fundingsUrl(
  direction: "BORROWED" | "LENT",
  { status, funder, sort }: { status: string; funder: string; sort: FundingSortKey },
): string {
  const params = new URLSearchParams({ page_size: "50", direction, sort });
  if (status) params.set("status", status);
  if (funder) params.set("funder_id", funder);
  return `/api/fundings?${params}`;
}

/** Closed and foreclosed together: what the phone's "Closed loans" row opens. */
export const CLOSED_LOANS = "CLOSED,FORECLOSED";

/**
 * The `status` the loans list asks for. Desktop lists every loan until a
 * status is picked. A phone lists the running ones, with the closed ones
 * behind their own row, except while searching: a search looks at every loan.
 */
export function loanStatusParam(filter: string, isMobile: boolean, searching: boolean): string {
  if (filter === "ALL") return "";
  if (filter) return filter;
  return isMobile && !searching ? "ACTIVE" : "";
}
