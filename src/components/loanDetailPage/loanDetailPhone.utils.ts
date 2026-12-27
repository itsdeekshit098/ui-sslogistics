import type { ConfirmPhoneWords } from "@ui/patterns/confirmModal";
import { formatCurrency, formatDayMonth } from "@/lib/format";
import {
  getPaymentTypeLabel,
  type Loan,
  type LoanBalance,
  type LoanInstallment,
  type LoanPayment,
} from "@/components/loansPage/loansPage.types";

/** Whole days from `from` to `to`, both YYYY-MM-DD. */
function daysBetween(from: string, to: string): number {
  const at = (d: string) => {
    const [y, m, day] = d.slice(0, 10).split("-").map(Number);
    return Date.UTC(y, m - 1, day);
  };
  return Math.round((at(to) - at(from)) / 86_400_000);
}

function daysAgo(date: string, today: string): string {
  const n = daysBetween(date, today);
  if (n <= 0) return "today";
  return n === 1 ? "yesterday" : `${n} days ago`;
}

/** An installment that still needs paying (or clearing). */
export function isOpen(installment: LoanInstallment): boolean {
  return installment.status !== "PAID" && installment.status !== "WAIVED";
}

/**
 * The red note under the outstanding figure when EMIs are overdue: which one,
 * how much, and since when. Null when nothing is overdue.
 */
export function overdueNote(
  balance: LoanBalance,
  installments: LoanInstallment[],
  today: string,
): { title: string; detail: string } | null {
  if (balance.overdue_count <= 0) return null;
  const late = installments.filter((i) => i.status === "OVERDUE" || i.status === "BOUNCED");
  const oldest = late[0];
  if (balance.overdue_count === 1 && oldest) {
    return {
      title: `EMI ${oldest.installment_no} of ${formatCurrency(oldest.amount_remaining)} is overdue.`,
      detail: `It was due on ${formatDayMonth(oldest.due_date)}, ${daysAgo(oldest.due_date, today)}.`,
    };
  }
  return {
    title: `${balance.overdue_count} EMIs are overdue, ${formatCurrency(balance.overdue_amount)} in all.`,
    detail: oldest
      ? `The oldest was due on ${formatDayMonth(oldest.due_date)}, ${daysAgo(oldest.due_date, today)}.`
      : "",
  };
}

/** Under an installment's date: how late it is, what is part-paid, or that it is still to come. */
export function installmentLine(installment: LoanInstallment, today: string): string | null {
  switch (installment.status) {
    case "OVERDUE":
    case "BOUNCED": {
      const n = daysBetween(installment.due_date, today);
      if (n <= 0) return "Due today";
      return `${n} ${n === 1 ? "day" : "days"} late`;
    }
    case "PARTIAL":
      return `${formatCurrency(installment.amount_paid)} of ${formatCurrency(installment.amount_due)} paid`;
    case "PENDING":
      return "Upcoming";
    default:
      return null;
  }
}

/** "10% flat a year" from the schedule's implied rate; "12.5% flat a year" keeps a needed decimal. */
export function interestText(roi: number | null): string {
  if (roi == null) return "—";
  return `${Number(roi.toFixed(2))}% flat a year`;
}

/** "1st", "2nd", "23rd", "11th". */
export function ordinal(n: number): string {
  const teen = n % 100 >= 11 && n % 100 <= 13;
  const suffix = teen ? "th" : ({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[n % 10] ?? "th";
  return `${n}${suffix}`;
}

export type InstallmentLookKind = "late" | "paid" | "partial" | "upcoming" | "off";

/**
 * How an EMI row looks: red with a warning for one that is late or bounced,
 * green for paid, amber for part-paid, grey for one still to come or waived.
 */
export function installmentKind(installment: Pick<LoanInstallment, "status">): InstallmentLookKind {
  switch (installment.status) {
    case "OVERDUE":
    case "BOUNCED":
      return "late";
    case "PAID":
      return "paid";
    case "PARTIAL":
      return "partial";
    case "WAIVED":
      return "off";
    default:
      return "upcoming";
  }
}

/** What undoing a payment does to its EMI. `paidWithout` is what the EMI's other payments come to. */
function emiAfterUndo(i: LoanInstallment, paidWithout: number, today: string): string {
  const emi = `EMI ${i.installment_no}`;
  if (i.manual_status) return `${emi} stays marked ${i.manual_status.toLowerCase()}.`;
  if (paidWithout >= i.amount_due - 0.004) return `${emi} stays paid.`;
  if (paidWithout > 0.004) return i.status === "PARTIAL" ? `${emi} stays partly paid.` : `${emi} goes back to partly paid.`;
  return i.due_date < today ? `${emi} becomes unpaid and overdue again.` : `${emi} becomes unpaid again.`;
}

/** What a phone calls the entry it undoes: "Undo charge", "Undo foreclosure", "Undo payment". */
export function undoNoun({ payment_type }: Pick<LoanPayment, "payment_type">): string {
  return payment_type === "CHARGE" ? "charge" : payment_type === "FORECLOSURE" ? "foreclosure" : "payment";
}

/**
 * What a phone asks before a loan payment is undone: the payment, then what
 * changes. `reopens` is true for the foreclosure that closed the loan.
 */
export function undoPaymentWords(
  payment: LoanPayment,
  {
    loan,
    installment,
    reopens,
    today,
  }: {
    loan: Pick<Loan, "status" | "outstanding_override"> & { lenders?: { name: string } | null };
    installment: LoanInstallment | null;
    reopens: boolean;
    today: string;
  },
): ConfirmPhoneWords {
  const charge = payment.payment_type === "CHARGE";
  const what = undoNoun(payment);
  const label =
    payment.payment_type === "EMI" && installment ? `EMI ${installment.installment_no}` : getPaymentTypeLabel(payment.payment_type);

  let effect: string;
  if (reopens) effect = "The loan becomes active again and its unpaid EMIs come back.";
  else if (charge) effect = "The charge no longer counts. What is left to pay on the loan does not change.";
  else if (loan.status === "FORECLOSED") effect = "The loan stays closed.";
  else {
    if (installment) effect = emiAfterUndo(installment, installment.amount_paid - payment.amount, today);
    else if (loan.outstanding_override != null) effect = "What is left to pay stays the figure the lender gave.";
    else effect = `The ${formatCurrency(payment.amount)} goes back to what is left to pay.`;
    if (loan.status === "CLOSED") effect += " The loan stays closed.";
  }

  return {
    title: `Undo this ${what}?`,
    name: `${formatCurrency(payment.amount)} · ${label}`,
    lines: [[loan.lenders?.name, formatDayMonth(payment.paid_on), payment.reference ?? payment.payment_method].filter(Boolean).join(" · ")],
    text: `${effect} The ${what} stays in the list, crossed out, so the history is complete.`,
    confirmText: `Undo ${what}`,
  };
}
