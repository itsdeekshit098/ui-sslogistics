import { formatCurrency, formatDayMonth } from "@/lib/format";
import type { LoanBalance, LoanInstallment } from "@/components/loansPage/loansPage.types";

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
