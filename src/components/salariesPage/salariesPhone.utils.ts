import type { BadgeProps } from "@ui/components/badge";
import { formatCurrency } from "@/lib/format";
import type { SalaryRow } from "./salariesPage.types";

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
  if (basis && !perTrip && row.unmarked_days > 0) lines.push(`${plural(row.unmarked_days, "day", "days")} not marked`);
  if (perTrip && row.rate_per_trip != null && row.trip_count == null) lines.push("No trips entered");
  return lines;
}

/** Paid or not, for a driver whose pay has been worked out. */
export function salaryBadge(row: SalaryRow): { label: string; variant: NonNullable<BadgeProps["variant"]> } | null {
  if (row.is_settled) return { label: "Paid", variant: "success-subtle" };
  if (row.net_pay == null) return null;
  return { label: "Unsettled", variant: "warning-subtle" };
}

/** What a driver with no pay worked out needs next. */
export function missingPay(row: SalaryRow): string {
  if (hasPayBasis(row)) return "Enter trips";
  return row.pay_type === "PER_TRIP" ? "Set rate" : "Set salary";
}
