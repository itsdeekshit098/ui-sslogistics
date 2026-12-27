import { lateWords } from "@/components/loansPage/loansDesktop.utils";
import { getPaymentTypeLabel, type LoanInstallment, type LoanPayment, type LoanStatus } from "@/components/loansPage/loansPage.types";
import { daysFromToday } from "@/components/loansPage/loansPage.utils";
import { formatCurrency, formatDayMonth } from "@/lib/format";
import { statusLabel, type StatusLabel } from "@/lib/statusLabels";
import type { ConfirmPhoneWords } from "@ui/patterns/confirmModal";
import { isOpen } from "./loanDetailPhone.utils";

export interface Schedule {
  /** Late or bounced, oldest first. */
  late: LoanInstallment[];
  /** Still to pay and not late, in order. */
  coming: LoanInstallment[];
  /** Paid or waived, newest first. */
  done: LoanInstallment[];
}

/** The EMIs in the order they need attention: late, then coming, then done. */
export function splitSchedule(installments: LoanInstallment[]): Schedule {
  const late = installments.filter((i) => i.status === "OVERDUE" || i.status === "BOUNCED");
  return {
    late,
    coming: installments.filter((i) => isOpen(i) && !late.includes(i)),
    done: installments.filter((i) => !isOpen(i)).reverse(),
  };
}

/** The word and colour beside an EMI. `next` is the first one still to come; `stopped` when the loan was foreclosed. */
export function emiStatus(emi: LoanInstallment, { next, stopped }: { next: boolean; stopped: boolean }): StatusLabel {
  if (stopped && isOpen(emi)) return statusLabel("emi", "stopped");
  switch (emi.status) {
    case "OVERDUE":
      return statusLabel("emi", "overdue");
    case "BOUNCED":
      return statusLabel("emi", "bounced");
    case "PARTIAL":
      return statusLabel("emi", "part_paid");
    case "PAID":
      return statusLabel("emi", "paid");
    case "WAIVED":
      return statusLabel("emi", "waived");
    default: {
      if (!next) return statusLabel("emi", "coming");
      const days = daysFromToday(emi.due_date);
      const { label, variant } = statusLabel("emi", "next");
      return { label: days <= 0 ? `${label}, today` : `${label}, in ${days} day${days === 1 ? "" : "s"}`, variant };
    }
  }
}

/** The quieter line under an EMI's date: how late, or how much of it is paid. */
export function emiSub(emi: LoanInstallment, today: string, stopped: boolean): string | null {
  const part = emi.amount_paid > 0 && isOpen(emi) ? `${formatCurrency(emi.amount_paid)} of ${formatCurrency(emi.amount_due)} paid` : null;
  if (stopped) return part;
  const late = emi.status === "OVERDUE" || emi.status === "BOUNCED" || (emi.status === "PARTIAL" && emi.due_date < today);
  return [late && lateWords(emi.due_date, today), part].filter(Boolean).join(" · ") || null;
}

/** "EMI 22", "Prepayment", "Final payment": what a line of the payments list is. */
export function paymentName(payment: LoanPayment, installments: LoanInstallment[]): string {
  if (payment.payment_type === "EMI") {
    const emi = installments.find((i) => i.id === payment.installment_id);
    if (emi) return `EMI ${emi.installment_no}`;
  }
  return getPaymentTypeLabel(payment.payment_type);
}

/** What is asked before an EMI is marked bounced. */
export function bouncedWords(emi: LoanInstallment, lender: string): ConfirmPhoneWords {
  return {
    title: "Mark this EMI as bounced?",
    name: `EMI ${emi.installment_no} · ${formatCurrency(emi.amount_remaining)}`,
    lines: [`${lender} · due ${formatDayMonth(emi.due_date)}`],
    text: "It stays unpaid and shows as bounced. If the bank took a fee, add it as a charge.",
    confirmText: "Mark as bounced",
    keepText: "Keep as it is",
  };
}

/** A loan that is over: nothing more is to be paid on it. */
export function hasEnded(status: LoanStatus): boolean {
  return status === "CLOSED" || status === "FORECLOSED";
}
