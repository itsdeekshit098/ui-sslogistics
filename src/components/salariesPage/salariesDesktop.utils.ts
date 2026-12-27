import { addMonths } from "@/lib/dateOnly";
import { formatCurrency, formatDayMonth, formatMonth } from "@/lib/format";
import { hasPayBasis } from "./salariesPhone.utils";
import type { DriverPayType, SalaryRate, SalaryRow, SalarySheet } from "./salariesPage.types";

/** "December" */
export const monthName = (month: string) => formatMonth(month).split(" ")[0];

const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** "14 trips × ₹900", "₹900 a trip", "₹22,000" or "Not set". */
export function payBasisWords(row: SalaryRow): string {
  if (!hasPayBasis(row)) return "Not set";
  if (row.pay_type === "MONTHLY") return formatCurrency(row.monthly_salary);
  return row.trip_count == null ? `${formatCurrency(row.rate_per_trip)} a trip` : `${count(row.trip_count, "trip")} × ${formatCurrency(row.rate_per_trip)}`;
}

/** "1 absent, 2 leave", or "" when nothing is cut. */
export function cutWords(row: Pick<SalaryRow, "absent_days" | "leave_days">): string {
  return [row.absent_days > 0 && `${row.absent_days} absent`, row.leave_days > 0 && `${row.leave_days} leave`].filter(Boolean).join(", ");
}

/** What a driver's line offers: the next thing to do for that month. */
export type SalaryStep = "set" | "trips" | "advance" | "pay" | null;

export function nextStep(row: SalaryRow, provisional: boolean): SalaryStep {
  if (row.is_settled) return null;
  if (!hasPayBasis(row)) return "set";
  if (row.net_pay == null) return "trips";
  return provisional ? "advance" : "pay";
}

/** "Ends in 7 days", for the month that is still running. */
export function monthEndWords(sheet: Pick<SalarySheet, "today" | "days_in_month">): string {
  const left = sheet.days_in_month - Number(sheet.today.slice(8, 10));
  return left <= 0 ? "Ends today" : `Ends in ${count(left, "day")}`;
}

const first = (name: string) => name.split(" ")[0];
const joined = (names: string[]) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`);

/** "2 drivers are not in the total yet: Pavan has no trips entered and Kiran has no salary set.", or null. */
export function missingWords(drivers: SalaryRow[]): string | null {
  const missing = drivers.filter((d) => d.net_pay == null && !d.is_settled);
  if (missing.length === 0) return null;
  const start = `${missing.length} ${missing.length === 1 ? "driver is" : "drivers are"} not in the total yet`;
  if (missing.length > 4) return `${start}. Set their pay, or enter their trips.`;
  return `${start}: ${joined(missing.map((d) => `${first(d.name)} has no ${hasPayBasis(d) ? "trips entered" : d.pay_type === "PER_TRIP" ? "rate set" : "salary set"}`))}.`;
}

/** The first day a running month can be paid: "1 January". */
export function payFrom(month: string): string {
  return `1 ${monthName(addMonths(month, 1))}`;
}

/** "5 Dec", from the day in India the salary was marked as paid. */
export const paidOn = (day: string) => `Paid ${formatDayMonth(day)}`;

export interface PayStep {
  id: number;
  /** YYYY-MM-01 */
  from: string;
  words: string;
}

/** The pay a driver has had, newest first, both kinds together. */
export function payHistory(rates: SalaryRate[], payTypes: DriverPayType[]): PayStep[] {
  return [
    ...rates.map((r) => ({ id: r.id, from: r.effective_from, words: `${formatCurrency(r.monthly_salary)} a month` })),
    ...payTypes.filter((p) => p.pay_type === "PER_TRIP" && p.rate_per_trip != null).map((p) => ({ id: -p.id, from: p.effective_from, words: `${formatCurrency(p.rate_per_trip)} a trip` })),
  ].sort((a, b) => b.from.localeCompare(a.from));
}
