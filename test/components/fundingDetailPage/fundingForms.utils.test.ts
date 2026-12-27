import { describe, expect, it } from "vitest";
import { entryFigures, entryTitle, monthInterest, partyName } from "@/components/fundingDetailPage/fundingForms.utils";

const deal = (over: object = {}) =>
  ({
    direction: "BORROWED",
    interest_mode: "PERCENT",
    lenders: { name: "Ravi" },
    counterparty: { name: "Suresh" },
    current_rate: { roi: 1.5, roi_basis: "MONTHLY", fixed_interest_amount: 2500 },
    computed: { interest_due: 8750, principal_outstanding: 400000 },
    ...over,
  }) as never;
const last = (f: ReturnType<typeof entryFigures>) => {
  const line = f.lines.at(-1);
  return line ? [line.label, line.value, line.total] : null;
};

describe("private loan entries", () => {
  it("names the other person and the entry from the right side", () => {
    expect([partyName(deal()), partyName(deal({ direction: "LENT" }))]).toEqual(["Ravi", "Suresh"]);
    expect(entryTitle(deal(), "INTEREST_PAID")).toBe("Pay interest to Ravi");
    expect(entryTitle(deal({ direction: "LENT" }), "PRINCIPAL_REPAID")).toBe("Get money back from Suresh");
    expect(entryTitle(deal(), "PRINCIPAL_TAKEN")).toBe("Borrow more from Ravi");
  });

  it("works out a month's interest by month or by year", () => {
    expect(monthInterest(400000, 1.5, "MONTHLY")).toBe(6000);
    expect(monthInterest(400000, 18, "ANNUAL")).toBe(6000);
    expect(monthInterest(400000, null, "MONTHLY")).toBeNull();
  });

  it("shows what is left after interest, or what is paid ahead", () => {
    expect(last(entryFigures(deal(), "INTEREST_PAID", 5000))).toEqual(["Interest left after this", "₹3,750", true]);
    const ahead = entryFigures(deal(), "INTEREST_PAID", 10000);
    expect(last(ahead)).toEqual(["Paid ahead after this", "₹1,250", true]);
    expect(ahead.warning).toMatch(/more than what is due/);
  });

  it("shows next month's interest after principal moves, and refuses nothing silently", () => {
    expect(last(entryFigures(deal(), "PRINCIPAL_REPAID", 100000))).toEqual(["Interest for a month from now", "₹4,500", true]);
    expect(last(entryFigures(deal(), "PRINCIPAL_TAKEN", 100000))?.[1]).toBe("₹7,500");
    expect(entryFigures(deal(), "PRINCIPAL_REPAID", 500000).warning).toBe("This is more than the principal left.");
    expect(last(entryFigures(deal({ interest_mode: "FIXED" }), "PRINCIPAL_REPAID", 400000))?.[1]).toBe("₹0");
    expect(last(entryFigures(deal({ current_rate: null }), "PRINCIPAL_REPAID", 100000))).toEqual(["Principal left after this", "₹3,00,000", true]);
  });
});
