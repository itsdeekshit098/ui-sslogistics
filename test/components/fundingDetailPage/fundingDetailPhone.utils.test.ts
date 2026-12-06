import { describe, expect, it } from "vitest";
import { interestMonthBadge, interestMonthLine, rateWords } from "@/components/fundingDetailPage/fundingDetailPhone.utils";
import type { FundingRate, MonthlyBreakdownRow } from "@/components/loansPage/loansPage.types";

const TODAY = "2026-12-04";

function month(m: string, over: Partial<MonthlyBreakdownRow> = {}): MonthlyBreakdownRow {
  return { month: `${m}-01`, days: 30, average_principal: 500000, monthly_rate: 2, interest_accrued: 10000, interest_paid: 0, interest_balance: 10000, ...over };
}

const rate = (over: Partial<FundingRate>): FundingRate => ({
  id: 1, funding_id: 1, roi: 2, roi_basis: "MONTHLY", fixed_interest_amount: null, effective_from: "2026-06-10", note: null, ...over,
});

describe("rateWords", () => {
  it("says a percentage per month or year, or a fixed amount", () => {
    expect(rateWords(rate({}), "PERCENT")).toBe("2% a month");
    expect(rateWords(rate({ roi: 18, roi_basis: "ANNUAL" }), "PERCENT")).toBe("18% a year");
    expect(rateWords(rate({ roi: null, fixed_interest_amount: 5000 }), "FIXED")).toBe("₹5,000 a month");
    expect(rateWords(null, "PERCENT")).toBeNull();
  });
});

describe("interestMonthLine", () => {
  it("counts the running month's days so far", () => {
    expect(interestMonthLine(month("2026-12", { days: 4 }), TODAY)).toBe("4 of 31 days so far");
  });

  it("gives a past month's days and rate", () => {
    expect(interestMonthLine(month("2026-11"), TODAY)).toBe("30 days at 2%");
    expect(interestMonthLine(month("2026-06", { days: 1, monthly_rate: null }), TODAY)).toBe("1 day at a fixed amount");
  });
});

describe("interestMonthBadge", () => {
  it("marks paid, running, part paid and due months", () => {
    expect(interestMonthBadge(month("2026-10", { interest_paid: 10000, interest_balance: 0 }), TODAY)?.label).toBe("Paid");
    expect(interestMonthBadge(month("2026-12", { interest_accrued: 1290.32, interest_balance: 1290.32 }), TODAY)?.label).toBe("Running");
    expect(interestMonthBadge(month("2026-11", { interest_paid: 4000, interest_balance: 6000 }), TODAY)?.label).toBe("Part paid");
    expect(interestMonthBadge(month("2026-11"), TODAY)).toEqual({ label: "Due", variant: "warning-subtle" });
  });

  it("shows nothing for a month that charged nothing", () => {
    expect(interestMonthBadge(month("2026-11", { interest_accrued: 0, interest_balance: 0 }), TODAY)).toBeNull();
  });
});
