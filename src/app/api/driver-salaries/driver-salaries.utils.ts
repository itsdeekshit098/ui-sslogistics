// Pure helpers for the salary routes. No Supabase, no request context — the
// pay rule is the part most worth being able to read and test on its own.

import type {
  SalaryRow,
  SalaryPayments,
  SalaryTotals,
} from "@/components/salariesPage/salariesPage.types";
import { monthRange } from "../driver-attendance/driver-attendance.utils";

/** Calendar days in a YYYY-MM month. */
export function daysInMonth(month: string): number {
  return Number(monthRange(month).to.slice(8));
}

/** How many days of a month have happened by `today` (0 for a future month). */
export function elapsedDays(month: string, today: string): number {
  const { from, to } = monthRange(month);
  if (today < from) return 0;
  if (today >= to) return daysInMonth(month);
  return Number(today.slice(8));
}

export interface RateRow {
  monthly_salary: number | string;
  /** YYYY-MM-01 */
  effective_from: string;
}

/**
 * The monthly salary in force for a month: the latest rate that took effect
 * on or before it. Null when no salary had been set by then.
 */
export function salaryForMonth(rates: RateRow[], month: string): number | null {
  const monthStart = `${month}-01`;
  let best: RateRow | null = null;
  for (const rate of rates) {
    if (rate.effective_from > monthStart) continue;
    if (!best || rate.effective_from > best.effective_from) best = rate;
  }
  return best ? Number(best.monthly_salary) : null;
}

export interface EntryRow {
  id: number;
  entry_type: string;
  amount: number | string;
  reverses_entry_id: number | null;
  /** Set when this row is the carry-forward a settlement produced. */
  settlement_id?: number | null;
}

/** Rounds away floating-point dust: 33.1 × 3 is 99.30000000000001 in JavaScript. */
export function roundToPaise(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Money still owed to the driver from a month that was settled short. The
 * settlement stores it as a DEDUCTION (sql/50), but only a settlement sets
 * settlement_id, and what it records is pay the driver never received, so it
 * adds to pay instead of cutting it a second time (docs/decisions/0034).
 */
export function isShortfallOwed(entry: Pick<EntryRow, "entry_type" | "settlement_id">): boolean {
  return entry.settlement_id != null && entry.entry_type === "DEDUCTION";
}

/**
 * Totals of the entries that still count. A reversed entry and the reversal
 * that cancels it both drop out, so the pair nets to zero.
 */
export function sumLiveEntries(entries: EntryRow[]): {
  advances: number;
  deductions: number;
  owed_from_last_month: number;
} {
  const reversed = new Set(
    entries.map((e) => e.reverses_entry_id).filter((id): id is number => id != null),
  );
  let advances = 0;
  let deductions = 0;
  let owed = 0;
  for (const entry of entries) {
    if (entry.reverses_entry_id != null || reversed.has(entry.id)) continue;
    if (entry.entry_type === "ADVANCE") advances += Number(entry.amount);
    else if (isShortfallOwed(entry)) owed += Number(entry.amount);
    else deductions += Number(entry.amount);
  }
  return {
    advances: roundToPaise(advances),
    deductions: roundToPaise(deductions),
    owed_from_last_month: roundToPaise(owed),
  };
}

/**
 * What last month's settlement carried into this one, signed: positive means
 * the driver was overpaid (counted in advances), negative means underpaid
 * (counted in owed_from_last_month). Purely for labelling — it is already
 * included in sumLiveEntries' totals and never changes the pay rule.
 */
export function carryForwardIn(entries: EntryRow[]): number {
  const reversed = new Set(
    entries.map((e) => e.reverses_entry_id).filter((id): id is number => id != null),
  );
  let total = 0;
  for (const entry of entries) {
    if (entry.settlement_id == null) continue;
    if (entry.reverses_entry_id != null || reversed.has(entry.id)) continue;
    total += entry.entry_type === "ADVANCE" ? Number(entry.amount) : -Number(entry.amount);
  }
  return total;
}

export interface MonthlyPayInput {
  monthlySalary: number | null;
  daysInMonth: number;
  absentDays: number;
  leaveDays: number;
  advances: number;
  deductions: number;
  /** Left unpaid when last month was settled; added to this month's pay. */
  owedFromLastMonth: number;
}

/**
 * The MONTHLY pay rule, in one place.
 *
 *   day's pay      = monthly salary ÷ calendar days in that month
 *   attendance cut = day's pay × (absent days + leave days), to the rupee
 *   net pay        = monthly salary − attendance cut − advances − deductions
 *                    + anything last month's settlement left unpaid
 *
 * Leave is unpaid, the same as absent. Holiday is *not* unpaid — a company
 * holiday is a paid day, so it is excluded here exactly like a day nobody
 * marked. A day with any shift worked is a paid day, however many shifts; a
 * day with no mark at all is paid too — only an explicit Absent or Leave
 * costs a day's pay, so a day nobody got round to marking never silently
 * docks a driver.
 *
 * The cut never exceeds the salary. Net pay can go below zero when advances
 * outrun what was earned; that is shown, not hidden — it is money the driver
 * owes back.
 */
export function computeMonthlyPay(input: MonthlyPayInput): {
  unpaid_days: number;
  attendance_cut: number;
  net_pay: number | null;
} {
  const unpaidDays = input.absentDays + input.leaveDays;
  if (input.monthlySalary == null) {
    return { unpaid_days: unpaidDays, attendance_cut: 0, net_pay: null };
  }
  const cut = Math.min(
    input.monthlySalary,
    Math.round((input.monthlySalary * unpaidDays) / input.daysInMonth),
  );
  return {
    unpaid_days: unpaidDays,
    attendance_cut: cut,
    net_pay: roundToPaise(
      input.monthlySalary - cut - input.advances - input.deductions + input.owedFromLastMonth,
    ),
  };
}

export interface PerTripPayInput {
  ratePerTrip: number | null;
  tripCount: number | null;
  advances: number;
  deductions: number;
  /** Left unpaid when last month was settled; added to this month's pay. */
  owedFromLastMonth: number;
}

/**
 * The PER_TRIP pay rule.
 *
 *   net pay = rate per trip × trip count − advances − deductions
 *             + anything last month's settlement left unpaid
 *
 * There is no per-day cut: attendance (Present/Absent/Leave/Holiday) is
 * still tracked for a PER_TRIP driver, but only the trip count and rate
 * decide pay — an Absent day doesn't reduce it, because the trip count
 * already reflects however much (or little) the driver actually drove that
 * month. Null until both the rate and the trip count are known.
 */
export function computePerTripPay(input: PerTripPayInput): {
  net_pay: number | null;
} {
  if (input.ratePerTrip == null || input.tripCount == null) {
    return { net_pay: null };
  }
  return {
    net_pay: roundToPaise(
      input.ratePerTrip * input.tripCount - input.advances - input.deductions + input.owedFromLastMonth,
    ),
  };
}

/** @deprecated use computeMonthlyPay — kept so a stray import fails loudly rather than silently. */
export type PayInput = MonthlyPayInput;

/** Sheet totals. Drivers with no salary set have nothing to add and are counted apart. */
export function totalsFor(rows: SalaryRow[]): SalaryTotals {
  const totals: SalaryTotals = {
    monthly_salary: 0,
    attendance_cut: 0,
    advances: 0,
    deductions: 0,
    owed_from_last_month: 0,
    net_pay: 0,
    drivers_without_salary: 0,
  };
  for (const row of rows) {
    // "No pay to work from yet" is net_pay being null, not monthly_salary
    // being null — a PER_TRIP driver has no monthly_salary at all (that's
    // the MONTHLY-only figure) but is fully configured once their rate and
    // trip count are set, at which point net_pay is not null.
    if (row.net_pay == null) {
      totals.drivers_without_salary += 1;
      continue;
    }
    // Summed across both pay types so it reads as "what's on the books",
    // even though monthly_salary itself is only ever non-null for MONTHLY
    // rows — a PER_TRIP driver's monthly_salary is always null, so they add
    // 0 here while still contributing to net_pay.
    totals.monthly_salary += row.monthly_salary ?? 0;
    totals.attendance_cut += row.attendance_cut;
    totals.advances += row.advances;
    totals.deductions += row.deductions;
    totals.owed_from_last_month += row.owed_from_last_month;
    totals.net_pay += row.net_pay;
  }
  return totals;
}

/** Who the month has been paid to. A driver with no pay worked out is neither paid nor waiting. */
export function paymentsFor(rows: SalaryRow[]): SalaryPayments {
  const payments: SalaryPayments = { unpaid_count: 0, unpaid_total: 0, paid_count: 0, paid_total: 0 };
  for (const row of rows) {
    if (row.is_settled) {
      payments.paid_count += 1;
      payments.paid_total += row.amount_paid ?? 0;
    } else if (row.net_pay != null) {
      payments.unpaid_count += 1;
      // More advances than pay: nothing is handed over, and it carries on.
      payments.unpaid_total += Math.max(row.net_pay, 0);
    }
  }
  payments.unpaid_total = roundToPaise(payments.unpaid_total);
  payments.paid_total = roundToPaise(payments.paid_total);
  return payments;
}

export interface PayTypeRow {
  pay_type: string;
  rate_per_trip: number | string | null;
  effective_from: string;
}

/**
 * The pay type (and, for PER_TRIP, the rate) in force for a month: the
 * latest row that took effect on or before it. Same shape as
 * salaryForMonth/shiftCountForMonth, so changing a driver's pay type never
 * rewrites how past months were paid.
 *
 * With nothing set, a driver is MONTHLY — today's only pay model, so an
 * untouched database behaves exactly as before this file existed.
 */
export function payTypeForMonth(
  rows: PayTypeRow[],
  month: string,
): { payType: "MONTHLY" | "PER_TRIP"; ratePerTrip: number | null } {
  const monthStart = `${month}-01`;
  let best: PayTypeRow | null = null;
  for (const row of rows) {
    if (row.effective_from > monthStart) continue;
    if (!best || row.effective_from > best.effective_from) best = row;
  }
  if (!best || best.pay_type !== "PER_TRIP") {
    return { payType: "MONTHLY", ratePerTrip: null };
  }
  return { payType: "PER_TRIP", ratePerTrip: Number(best.rate_per_trip) };
}

export interface TripCountRow {
  period_month: string;
  trip_count: number | string;
}

/** This driver's entered trip count for exactly this month, or null if none was entered. */
export function tripCountForMonth(rows: TripCountRow[], month: string): number | null {
  const monthStart = `${month}-01`;
  const row = rows.find((r) => r.period_month === monthStart);
  return row ? Number(row.trip_count) : null;
}

/** The most any one salary, advance, deduction, rate or payment may be: ₹1 crore. */
export const MAX_SALARY_AMOUNT = 10_000_000;
/** Far more trips than one driver could run in a month; catches a mistyped extra digit. */
export const MAX_TRIP_COUNT = 10_000;

export type MoneyProblem = "invalid" | "too_large" | "too_precise";

/**
 * Checks a money figure arriving as JSON: a finite number, positive (or zero
 * when `allowZero`), no more than MAX_SALARY_AMOUNT and no finer than a paisa.
 * Without a ceiling a mistyped 1e20 is accepted and corrupts every total on
 * the sheet; without the paisa check 10.555 is stored and then shown rounded.
 */
export function moneyProblem(value: unknown, allowZero = false): MoneyProblem | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return "invalid";
  if (allowZero ? value < 0 : value <= 0) return "invalid";
  if (value > MAX_SALARY_AMOUNT) return "too_large";
  if (Math.abs(value * 100 - Math.round(value * 100)) > 1e-6) return "too_precise";
  return null;
}

/** The message for a failed moneyProblem, with `invalid` worded by the caller. */
export function moneyMessage(problem: MoneyProblem, invalidMessage: string): string {
  if (problem === "too_large") return "That amount is too large (the most is ₹1,00,00,000)";
  if (problem === "too_precise") return "Amounts can have at most 2 decimal places";
  return invalidMessage;
}
