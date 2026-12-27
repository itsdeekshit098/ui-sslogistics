import { statusLabel } from "@/lib/statusLabels";
import type { BadgeProps } from "@ui/components/badge";
import type { ConfirmPhoneWords } from "@ui/patterns/confirmModal";
import { STAYS_CROSSED_OUT } from "@/lib/confirmWords";
import { formatCurrency, formatDate, formatMonth } from "@/lib/format";
import type { PayType, SalaryEntry, SalaryRow } from "./salariesPage.types";

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Something pay can be worked out from: a salary for a monthly driver, a rate for a per-trip one. */
export function hasPayBasis(row: SalaryRow): boolean {
  return row.pay_type === "PER_TRIP" ? row.rate_per_trip != null : row.monthly_salary != null;
}

/**
 * The lines under a driver's name on a phone, one per thing that changed their
 * pay: "2 absent days, 1 leave day − ₹3,000", "18 trips × ₹900",
 * "Advance − ₹3,000", then anything still missing.
 */
export function salaryLines(row: SalaryRow): string[] {
  const lines: string[] = [];
  const perTrip = row.pay_type === "PER_TRIP";
  const basis = hasPayBasis(row);
  if (basis && perTrip && row.trip_count != null && row.rate_per_trip != null) {
    lines.push(`${plural(row.trip_count, "trip", "trips")} × ${formatCurrency(row.rate_per_trip)}`);
  }
  if (basis && !perTrip && row.unpaid_days > 0) {
    const days = [
      row.absent_days > 0 && plural(row.absent_days, "absent day", "absent days"),
      row.leave_days > 0 && plural(row.leave_days, "leave day", "leave days"),
    ].filter(Boolean);
    const words = days.length > 0 ? days.join(", ") : plural(row.unpaid_days, "unpaid day", "unpaid days");
    lines.push(`${words} − ${formatCurrency(row.attendance_cut)}`);
  }
  if (basis && row.advances > 0) lines.push(`Advance − ${formatCurrency(row.advances)}`);
  if (basis && row.deductions > 0) lines.push(`Deduction − ${formatCurrency(row.deductions)}`);
  if (basis && row.owed_from_last_month > 0) {
    lines.push(`Owed from last month + ${formatCurrency(row.owed_from_last_month)}`);
  }
  if (basis && !perTrip && row.unmarked_days > 0) lines.push(`${plural(row.unmarked_days, "day", "days")} not marked`);
  if (perTrip && row.rate_per_trip != null && row.trip_count == null) lines.push("No trips entered");
  return lines;
}

/** Paid or not, for a driver whose pay has been worked out. */
export function salaryBadge(row: SalaryRow): { label: string; variant: NonNullable<BadgeProps["variant"]> } | null {
  if (row.is_settled) return statusLabel("salary", "paid", { phone: true });
  if (row.net_pay == null) return null;
  return statusLabel("salary", "to_pay", { phone: true });
}

/** What a driver with no pay worked out needs next. */
export function missingPay(row: SalaryRow): string {
  if (hasPayBasis(row)) return "Enter trips";
  return row.pay_type === "PER_TRIP" ? "Set rate" : "Set salary";
}

/** What a phone asks before an advance or a deduction is undone. */
export function undoSalaryEntryWords(entry: Pick<SalaryEntry, "entry_type" | "amount" | "entry_date" | "description" | "period_month">, driverName: string): ConfirmPhoneWords {
  const what = entry.entry_type === "ADVANCE" ? "advance" : "deduction";
  const amount = formatCurrency(entry.amount);
  return {
    title: `Undo this ${what}?`,
    name: `${amount} · ${what === "advance" ? "Advance" : "Deduction"}`,
    lines: [`${driverName} · ${formatDate(entry.entry_date)}`, entry.description ? { content: entry.description, clamp: true } : null],
    text: `The ${amount} is no longer taken off the ${formatMonth(entry.period_month)} pay. ${STAYS_CROSSED_OUT}`,
    confirmText: `Undo ${what}`,
  };
}

/**
 * What happens to the difference when the amount paid is not the net pay, or
 * null when they are the same. The server carries it into the next month
 * (decision 0034); this only says so before saving.
 */
export function settleGapWords(amount: number | null, netPay: number, nextMonth: string): string | null {
  if (amount === null) return null;
  const gap = Math.round((amount - netPay) * 100) / 100;
  if (gap === 0) return null;
  const month = formatMonth(nextMonth).split(" ")[0];
  return gap < 0
    ? `${formatCurrency(-gap)} less than the net pay. It is added to their ${month} pay.`
    : `${formatCurrency(gap)} more than the net pay. It is taken off their ${month} pay.`;
}

/** Under the pay type a driver is being set to: what cuts their pay. */
export function payTypeHelp(payType: PayType): string {
  return payType === "PER_TRIP"
    ? "Paid for each trip driven. Days off do not cut pay."
    : "Each absent or leave day cuts one day’s pay: the salary ÷ the days in that month.";
}
