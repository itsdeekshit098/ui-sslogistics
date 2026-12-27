import { describe, expect, it } from "vitest";
import { loanSums, moreDetailsOpen } from "@/components/loanModal/loanModal.utils";
import { paymentMethodLabel } from "@/lib/format";

describe("the loan form's figures", () => {
  it("adds up the EMIs, and flags ones that do not cover the loan", () => {
    expect(loanSums(3000000, 67450, 60)).toEqual({ total: 4047000, extra: 1047000, short: false });
    expect(loanSums(5000000, 67450, 60)).toEqual({ total: 4047000, extra: null, short: true });
    expect(loanSums(null, 100.1, 3)).toEqual({ total: 300.3, extra: null, short: false });
    expect(loanSums(1000, null, 3).total).toBeNull();
  });

  it("opens More details only when something is in it", () => {
    expect(moreDetailsOpen(null)).toBe(false);
    expect(moreDetailsOpen({ notes: "", loan_number: null })).toBe(false);
    expect(moreDetailsOpen({ processing_fee: 0 })).toBe(true);
  });

  it("keeps bank words in capitals", () => {
    expect(["NEFT", "UPI", "CASH", null].map((m) => paymentMethodLabel(m))).toEqual(["NEFT", "UPI", "Cash", "—"]);
  });
});
