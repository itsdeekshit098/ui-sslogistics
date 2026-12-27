import { describe, expect, it } from "vitest";
import { paymentsFor } from "@/app/api/driver-salaries/driver-salaries.utils";
import { cutWords, missingWords, monthEndWords, nextStep, payBasisWords, payFrom, payHistory } from "@/components/salariesPage/salariesDesktop.utils";
import type { SalaryRow } from "@/components/salariesPage/salariesPage.types";

const row = (over: Partial<SalaryRow> = {}) =>
  ({ driver_id: 1, name: "Ravi Teja", pay_type: "MONTHLY", monthly_salary: 24000, rate_per_trip: null, trip_count: null, absent_days: 0, leave_days: 0, net_pay: 24000, is_settled: false, ...over }) as SalaryRow;
const perTrip = (over: Partial<SalaryRow> = {}) => row({ name: "Pavan Kalyan", pay_type: "PER_TRIP", monthly_salary: null, rate_per_trip: 900, net_pay: null, ...over });

describe("a salary line on the desktop", () => {
  it("says what the pay starts from", () => {
    expect(payBasisWords(row())).toBe("₹24,000");
    expect(payBasisWords(row({ monthly_salary: null }))).toBe("Not set");
    expect(payBasisWords(perTrip())).toBe("₹900 a trip");
    expect(payBasisWords(perTrip({ trip_count: 14 }))).toBe("14 trips × ₹900");
    expect(payBasisWords(perTrip({ trip_count: 1 }))).toBe("1 trip × ₹900");
    expect(cutWords({ absent_days: 1, leave_days: 2 })).toBe("1 absent, 2 leave");
    expect(cutWords({ absent_days: 0, leave_days: 0 })).toBe("");
  });

  it("offers the one next thing to do", () => {
    expect(nextStep(row({ monthly_salary: null, net_pay: null }), true)).toBe("set");
    expect(nextStep(perTrip(), true)).toBe("trips");
    expect(nextStep(row(), true)).toBe("advance");
    expect(nextStep(row(), false)).toBe("pay");
    expect(nextStep(row({ is_settled: true }), false)).toBeNull();
  });

  it("names who is not in the total", () => {
    expect(missingWords([row()])).toBeNull();
    expect(missingWords([perTrip(), row({ name: "Kiran Kumar", monthly_salary: null, net_pay: null })])).toBe(
      "2 drivers are not in the total yet: Pavan has no trips entered and Kiran has no salary set.",
    );
    expect(missingWords([perTrip()])).toBe("1 driver is not in the total yet: Pavan has no trips entered.");
  });

  it("counts down to the end of the month", () => {
    expect(monthEndWords({ today: "2026-12-24", days_in_month: 31 })).toBe("Ends in 7 days");
    expect(monthEndWords({ today: "2026-12-31", days_in_month: 31 })).toBe("Ends today");
    expect(payFrom("2026-12")).toBe("1 January");
  });

  it("puts both kinds of pay in one history, newest first", () => {
    const history = payHistory(
      [{ id: 1, driver_id: 1, monthly_salary: 22000, effective_from: "2026-01-01", note: null, created_at: "" }],
      [{ id: 1, driver_id: 1, pay_type: "PER_TRIP", rate_per_trip: 900, effective_from: "2026-10-01", note: null, created_at: "" }],
    );
    expect(history.map((h) => h.words)).toEqual(["₹900 a trip", "₹22,000 a month"]);
  });
});

describe("paymentsFor", () => {
  it("splits the month into paid and still to pay, leaving out drivers with no pay worked out", () => {
    expect(paymentsFor([row(), row({ net_pay: -500 }), row({ is_settled: true, amount_paid: 21000 }), perTrip()])).toEqual({ unpaid_count: 2, unpaid_total: 24000, paid_count: 1, paid_total: 21000 });
  });
});
