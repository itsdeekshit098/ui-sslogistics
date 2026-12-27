import { parseDate, toDateString } from "@/lib/dateOnly";
import { DATED_PAPERS } from "@/lib/datedPapers";
import type { VehicleDocs } from "../summary/home-summary.utils";
import type { HomeDetails, UpcomingPayment } from "./home-details.types";

const DAY_MS = 86_400_000;

/** Added in whole paise, so no float noise reaches a screen. */
export function sumMoney(values: (number | string | null | undefined)[]): number {
  return values.reduce<number>((sum, v) => sum + Math.round((Number(v) || 0) * 100), 0) / 100;
}

/** Whole days from one YYYY-MM-DD date to a later one. */
export function daysBetween(from: string, to: string): number {
  return Math.round((parseDate(to).getTime() - parseDate(from).getTime()) / DAY_MS);
}

/** The day a moment falls on in India; a plain date is already one. */
export function indianDay(value: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date(value));
}

/** Which vehicles have papers past their end date, and how many each; the most first. */
export function papersEnded(vehicles: ({ vehicle_number: string } & VehicleDocs)[], today: string): HomeDetails["papers_ended"] {
  return vehicles
    .map((v) => ({
      vehicle_number: v.vehicle_number,
      count: DATED_PAPERS.filter((p) => {
        const end = v[p.end];
        return !!end && end < today;
      }).length,
    }))
    .filter((v) => v.count > 0)
    .sort((a, b) => b.count - a.count || a.vehicle_number.localeCompare(b.vehicle_number));
}

export interface TripToClose {
  customer_name: string;
  quoted_amount: number | string | null;
  advance_amount: number | string | null;
}

/** Whose trips wait to be closed, and what they still owe of their quotes (a trip without a quote, or paid ahead, adds nothing). */
export function tripsToClose(trips: TripToClose[], showMoney: boolean): HomeDetails["to_close"] {
  return {
    customers: [...new Set(trips.map((t) => t.customer_name))],
    to_collect: showMoney
      ? sumMoney(trips.map((t) => (t.quoted_amount === null ? 0 : Math.max(0, Number(t.quoted_amount) - (Number(t.advance_amount) || 0)))))
      : null,
  };
}

/** The next date with this day of the month, from `today` on. A 31st falls on the last day of a shorter month. */
export function nextDueDate(day: number, today: string): string {
  const [year, month] = today.split("-").map(Number);
  const inMonth = (offset: number) => {
    const last = new Date(Date.UTC(year, month + offset, 0)).getUTCDate();
    return toDateString(new Date(Date.UTC(year, month - 1 + offset, Math.min(day, last))));
  };
  const thisMonth = inMonth(0);
  return thisMonth >= today ? thisMonth : inMonth(1);
}

export interface FundingToPay {
  id: number;
  name: string;
  interest_due_day: number | null;
  interest_due: number;
  monthly_interest: number;
}

/** Interest that has built up to a full month or more; null when there is none. */
export function interestDue(fundings: FundingToPay[]): NonNullable<HomeDetails["money"]>["interest_due"] {
  const due = fundings
    .filter((f) => f.interest_due > 0 && f.interest_due >= f.monthly_interest)
    .sort((a, b) => b.interest_due - a.interest_due);
  if (due.length === 0) return null;
  return { amount: sumMoney(due.map((f) => f.interest_due)), count: due.length, name: due[0].name, funding_id: due[0].id };
}

/** EMIs and the monthly interest of private loans that fall by `until`, soonest first. A private loan with no day set has no date to show. */
export function nextPayments(
  emis: { due_date: string; amount: number | string; lender: string }[],
  fundings: FundingToPay[],
  today: string,
  until: string,
): UpcomingPayment[] {
  const interest = fundings
    .filter((f) => f.interest_due_day !== null && f.monthly_interest > 0)
    .map((f): UpcomingPayment => ({ kind: "interest", date: nextDueDate(f.interest_due_day as number, today), name: f.name, amount: f.monthly_interest, about: true }));
  return [...emis.map((e): UpcomingPayment => ({ kind: "emi", date: e.due_date, name: e.lender, amount: Number(e.amount) || 0, about: false })), ...interest]
    .filter((p) => p.date >= today && p.date <= until)
    .sort((a, b) => a.date.localeCompare(b.date) || b.amount - a.amount);
}
