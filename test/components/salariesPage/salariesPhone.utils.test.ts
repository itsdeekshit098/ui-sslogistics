import { describe, expect, it } from "vitest";
import { missingPay, salaryBadge, salaryLines, undoSalaryEntryWords } from "@/components/salariesPage/salariesPhone.utils";
import type { SalaryRow } from "@/components/salariesPage/salariesPage.types";

function row(over: Partial<SalaryRow> = {}): SalaryRow {
  return {
    driver_id: 1, name: "Ravi", place: "Chennai", is_active: true, pay_type: "MONTHLY", monthly_salary: 27000,
    rate_per_trip: null, trip_count: null, days_present: 22, absent_days: 0, leave_days: 0, holiday_days: 0,
    unmarked_days: 0, unpaid_days: 0, attendance_cut: 0, advances: 0, deductions: 0, net_pay: 27000,
    owed_from_last_month: 0, carry_forward_in: 0, is_settled: false,
    ...over,
  } as SalaryRow;
}

describe("salary rows on a phone", () => {
  it("lists only what changed the pay", () => {
    expect(salaryLines(row())).toEqual([]);
    expect(salaryLines(row({ absent_days: 3, unpaid_days: 3, attendance_cut: 2700, advances: 3000 }))).toEqual([
      "3 absent days − ₹2,700",
      "Advance − ₹3,000",
    ]);
    expect(salaryLines(row({ absent_days: 2, leave_days: 1, unpaid_days: 3, attendance_cut: 2700 }))[0]).toBe(
      "2 absent days, 1 leave day − ₹2,700",
    );
  });

  it("shows pay still owed from last month as an addition", () => {
    expect(salaryLines(row({ owed_from_last_month: 1000, carry_forward_in: -1000, net_pay: 28000 }))).toEqual([
      "Owed from last month + ₹1,000",
    ]);
  });

  it("shows trips for a per-trip driver and what is still missing", () => {
    expect(salaryLines(row({ pay_type: "PER_TRIP", monthly_salary: null, rate_per_trip: 900, trip_count: 18 }))).toEqual(["18 trips × ₹900"]);
    expect(salaryLines(row({ pay_type: "PER_TRIP", monthly_salary: null, rate_per_trip: 900, trip_count: 1 }))).toEqual(["1 trip × ₹900"]);
    expect(salaryLines(row({ pay_type: "PER_TRIP", monthly_salary: null, rate_per_trip: 900, trip_count: null, net_pay: null }))).toEqual(["No trips entered"]);
    expect(salaryLines(row({ unmarked_days: 2 }))).toEqual(["2 days not marked"]);
  });

  it("says Paid or To pay, and nothing before pay is worked out", () => {
    expect(salaryBadge(row({ is_settled: true }))).toEqual({ label: "Paid", variant: "success-subtle" });
    expect(salaryBadge(row())).toEqual({ label: "To pay", variant: "warning-subtle" });
    expect(salaryBadge(row({ net_pay: null }))).toBeNull();
  });

  it("says what a driver without pay needs next", () => {
    expect(missingPay(row({ monthly_salary: null, net_pay: null }))).toBe("Set salary");
    expect(missingPay(row({ pay_type: "PER_TRIP", monthly_salary: null, net_pay: null }))).toBe("Set rate");
    expect(missingPay(row({ pay_type: "PER_TRIP", monthly_salary: null, rate_per_trip: 900, net_pay: null }))).toBe("Enter trips");
  });
});

describe("undoSalaryEntryWords", () => {
  it("names the advance and the month it came off", () => {
    const words = undoSalaryEntryWords({ entry_type: "ADVANCE", amount: 3000, entry_date: "2026-12-05", description: null, period_month: "2026-11-01" }, "Ravi");
    expect(words.title).toBe("Undo this advance?");
    expect(words.name).toBe("₹3,000 · Advance");
    expect(words.lines).toEqual(["Ravi · 5 Dec 2026", null]);
    expect(words.text).toMatch(/^The ₹3,000 is no longer taken off the Nov(ember)? 2026 pay\./);
  });
});
