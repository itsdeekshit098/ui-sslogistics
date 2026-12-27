import { addDays } from "@/lib/dateOnly";
import { formatCurrency, formatDayMonth, labelFromCode } from "@/lib/format";
import { plateText } from "@ui/utils/spacedPlate";
import type { CalendarDay, CalendarInstallment, Loan, LoanInstallment } from "./loansPage.types";

const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

function daysBetween(from: string, to: string): number {
  const at = (d: string) => {
    const [y, m, day] = d.slice(0, 10).split("-").map(Number);
    return Date.UTC(y, m - 1, day);
  };
  return Math.round((at(to) - at(from)) / 86_400_000);
}

/** Every EMI already late, and those of the next six weeks: the server adds the late ones to any window. */
export function soonUrl(today: string): string {
  return `/api/loans/calendar?from=${today}&to=${addDays(today, 45)}`;
}

/** The late EMIs, oldest first: the ones the "Overdue" figure counts, so a part-paid one is left out (decision 0005). */
export function overdueEmis(days: CalendarDay[] | undefined): CalendarInstallment[] {
  return (days ?? []).filter((d) => d.is_overdue).flatMap((d) => d.installments.filter((i) => i.status !== "PARTIAL"));
}

/** The next EMIs from today on. */
export function comingEmis(days: CalendarDay[] | undefined, howMany: number): CalendarInstallment[] {
  return (days ?? [])
    .filter((d) => !d.is_overdue)
    .flatMap((d) => d.installments)
    .slice(0, howMany);
}

/** "44 days late", or "Due today" for one flagged on its own day. */
export function lateWords(date: string, today: string): string {
  const late = daysBetween(date, today);
  return late <= 0 ? "Due today" : `${count(late, "day")} late`;
}

/** "4 EMIs, oldest 44 days", under the Overdue figure. */
export function overdueWords(howMany: number, oldest: string | undefined, today: string): string {
  if (howMany === 0) return "Nothing is late";
  return [count(howMany, "EMI"), oldest && `${howMany > 1 ? "oldest " : ""}${count(Math.max(daysBetween(oldest, today), 0), "day")}`].filter(Boolean).join(", ");
}

/** Whose EMI it is: "State Bank of India". */
export function emiName(emi: CalendarInstallment): string {
  return emi.loan?.lenders?.name ?? (emi.loan ? loanTypeWords(emi.loan.loan_type) : "Loan");
}

/** "TS 09 UC 1187 · EMI 22 · due 10 Nov". */
export function emiLine(emi: CalendarInstallment): string {
  const what = emi.loan?.vehicles?.vehicle_number ? plateText(emi.loan.vehicles.vehicle_number) : (emi.loan?.loan_number ?? emi.loan?.entities?.name);
  return [what, `EMI ${emi.installment_no}`, `due ${formatDayMonth(emi.due_date)}`].filter(Boolean).join(" · ");
}

/** "Vehicle loan" whether the list's own word already says loan or not. */
export function loanTypeWords(type: string): string {
  const words = labelFromCode(type);
  return /loan$/i.test(words) ? words : `${words} loan`;
}

/** Under a loan's lender: what it is on, then its number and whose name it is in. */
export function loanLine(loan: Pick<Loan, "loan_type" | "vehicles" | "collateral_description" | "loan_number" | "entities">): string {
  const what = loan.vehicles?.vehicle_number ? plateText(loan.vehicles.vehicle_number) : (loan.collateral_description ?? loanTypeWords(loan.loan_type));
  return [what, loan.loan_number, loan.entities?.name].filter(Boolean).join(" · ");
}

/** What a payment form warns about, from the EMI it is for and what is typed. */
export function emiPayWarnings(emi: Pick<LoanInstallment, "installment_no" | "amount_remaining">, amount: number | null, firstUnpaid: number | null): { skip: string | null; part: string | null } {
  const skip =
    firstUnpaid != null && firstUnpaid < emi.installment_no ? `EMI ${firstUnpaid} is not paid yet. Pay the oldest one first, or the bank may still count it as late.` : null;
  const left = amount == null ? 0 : Math.round((emi.amount_remaining - amount) * 100) / 100;
  return { skip, part: amount && amount > 0 && left > 0 ? `${formatCurrency(left)} of this EMI stays unpaid.` : null };
}

export interface CalendarCell {
  /** YYYY-MM-DD, or null for a blank before the 1st or after the last day. */
  date: string | null;
  emis: CalendarInstallment[];
  overdue: boolean;
}

/** The squares of a month whose weeks start on Monday, always whole weeks. */
export function calendarCells(monthStart: string, days: CalendarDay[]): CalendarCell[] {
  const [y, m] = monthStart.slice(0, 7).split("-").map(Number);
  const blanks = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const length = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const byDate = new Map(days.map((d) => [d.date.slice(0, 10), d]));
  const blank = (): CalendarCell => ({ date: null, emis: [], overdue: false });
  const cells = Array.from({ length: blanks }, blank);
  for (let d = 1; d <= length; d += 1) {
    const date = `${monthStart.slice(0, 7)}-${String(d).padStart(2, "0")}`;
    const day = byDate.get(date);
    cells.push({ date, emis: day?.installments ?? [], overdue: day?.is_overdue ?? false });
  }
  while (cells.length % 7 !== 0) cells.push(blank());
  return cells;
}
