import { describe, expect, it } from "vitest";
import { interestMonthBadge, interestMonthLine, rateWords, undoEntryWords } from "@/components/fundingDetailPage/fundingDetailPhone.utils";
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

describe("undoEntryWords", () => {
  const entry = { entry_type: "INTEREST_PAID" as const, amount: 6000, entry_date: "2026-11-10", reference: null, payment_method: "UPI" };
  const borrowed = { direction: "BORROWED" as const, lenders: { name: "Venkata Subbaiah" }, counterparty: null };
  const lent = { direction: "LENT" as const, lenders: null, counterparty: { name: "Ramesh" } };

  it("shows the entry and puts the interest back to be paid", () => {
    expect(undoEntryWords(entry, borrowed)).toEqual({
      title: "Undo this entry?",
      name: "₹6,000 · Paid interest",
      lines: ["Venkata Subbaiah · 10 Nov · UPI"],
      text: "The ₹6,000 goes back to interest left to pay. The entry stays in the list, crossed out.",
      confirmText: "Undo entry",
    });
  });

  it("uses the words for money lent", () => {
    const words = undoEntryWords(entry, lent);
    expect(words.name).toBe("₹6,000 · Interest received");
    expect(words.lines).toEqual(["Ramesh · 10 Nov · UPI"]);
    expect(words.text).toMatch(/^The ₹6,000 goes back to interest left to receive\./);
    expect(undoEntryWords({ ...entry, entry_type: "PRINCIPAL_TAKEN" }, lent).text).toMatch(/^The ₹6,000 comes off what they owe you,/);
  });

  it("moves principal the right way", () => {
    expect(undoEntryWords({ ...entry, entry_type: "PRINCIPAL_REPAID" }, borrowed).text).toMatch(/^The ₹6,000 goes back to what you owe,/);
    expect(undoEntryWords({ ...entry, entry_type: "ADJUSTMENT" }, borrowed).text).toMatch(/^The ₹6,000 goes back to what you owe,/);
    expect(undoEntryWords({ ...entry, entry_type: "PRINCIPAL_TAKEN" }, borrowed).text).toMatch(/^The ₹6,000 comes off what you owe,/);
  });
});
