import { describe, expect, it } from "vitest";
import { entryFormWords, type FundingPosition } from "@/components/fundingDetailPage/fundingEntryPhone.utils";

const POSITION: FundingPosition = { interestDue: 6000, principalLeft: 400000, rate: "1.5% a month", fixed: false };
const words = (type: Parameters<typeof entryFormWords>[0], direction: "BORROWED" | "LENT" = "BORROWED", over: Partial<FundingPosition> = {}) =>
  entryFormWords(type, direction, { ...POSITION, ...over });

describe("entryFormWords", () => {
  it("names each form from our side of the money", () => {
    expect((["INTEREST_PAID", "PRINCIPAL_REPAID", "PRINCIPAL_TAKEN"] as const).map((t) => words(t).title)).toEqual(["Pay interest", "Repay principal", "Borrow more"]);
    expect((["INTEREST_PAID", "PRINCIPAL_REPAID", "PRINCIPAL_TAKEN"] as const).map((t) => words(t, "LENT").title)).toEqual(["Receive interest", "Recover principal", "Lend more"]);
  });

  it("says what is due, or that paying now is paying ahead", () => {
    expect(words("INTEREST_PAID").help).toBe("₹6,000 is due up to today");
    expect(words("INTEREST_PAID", "LENT").help).toBe("₹6,000 is to collect up to today");
    expect(words("INTEREST_PAID", "BORROWED", { interestDue: -50 }).help).toBe("Nothing is due now. This counts as paid ahead.");
  });

  it("promises lower interest after a repayment only when interest follows the principal", () => {
    expect(words("PRINCIPAL_REPAID").help).toBe("₹4,00,000 is left. Interest drops from the day it is repaid.");
    expect(words("PRINCIPAL_REPAID", "BORROWED", { fixed: true }).help).toBe("₹4,00,000 is left. The monthly interest stays the same until all of it is repaid.");
  });

  it("says what new money is added to, and at what rate", () => {
    expect(words("PRINCIPAL_TAKEN").help).toBe("Added to the ₹4,00,000 left, at 1.5% a month");
    expect(words("PRINCIPAL_TAKEN", "BORROWED", { rate: null }).help).toBe("Added to the ₹4,00,000 left");
    expect(words("PRINCIPAL_TAKEN", "BORROWED", { fixed: true, rate: "₹5,000 a month" }).help).toBe("Added to the ₹4,00,000 left. The interest stays ₹5,000 a month.");
  });
});
