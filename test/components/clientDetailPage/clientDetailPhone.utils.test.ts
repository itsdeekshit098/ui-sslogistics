import { describe, expect, it } from "vitest";
import { balanceBadge, entryDate, entryLine, entryTitle, signedAmount } from "@/components/clientDetailPage/clientDetailPhone.utils";
import type { LedgerEntry } from "@/components/clientsPage/clientsPage.types";

const TODAY = "2026-12-04";

function entry(over: Partial<LedgerEntry> = {}): LedgerEntry {
  return {
    id: 1, client_id: 1, entry_type: "BILL", direction: "DEBIT", amount: 85000, entry_date: "2026-11-28", invoice_no: null,
    period_month: null, payment_method: null, reference: null, description: null, reverses_entry_id: null, running_balance: 185000,
    is_reversed: false, is_reversal: false, attachment_count: 0, created_at: "2026-11-28T00:00:00Z", ...over,
  };
}

describe("entryTitle", () => {
  it("names the entry, with its invoice number, or as a reversal", () => {
    expect(entryTitle(entry({ invoice_no: "INV-1042" }))).toBe("Bill INV-1042");
    expect(entryTitle(entry({ entry_type: "PAYMENT", direction: "CREDIT" }))).toBe("Payment");
    expect(entryTitle(entry({ entry_type: "OPENING" }))).toBe("Opening balance");
    expect(entryTitle(entry({ is_reversal: true, direction: "CREDIT" }))).toBe("Reversal of bill");
    expect(entryTitle(entry({ is_reversal: true, entry_type: "ADJUSTMENT" }))).toBe("Reversal");
  });
});

describe("entryDate and entryLine", () => {
  it("drops the year inside this year", () => {
    expect(entryDate("2026-11-28", TODAY)).toBe("28 Nov");
    expect(entryDate("2025-11-28", TODAY)).toBe("28 Nov 2025");
  });

  it("joins date, month billed, description, method and reference", () => {
    expect(
      entryLine(entry({ period_month: "2026-11-01", description: "Hosur trips", payment_method: "UPI", reference: "UTR 6512" }), TODAY),
    ).toBe("28 Nov · for November 2026 · Hosur trips · UPI · UTR 6512");
  });
});

describe("signedAmount and balanceBadge", () => {
  it("adds bills and subtracts payments", () => {
    expect(signedAmount(entry())).toBe("+ ₹85,000");
    expect(signedAmount(entry({ direction: "CREDIT", amount: 50000.5 }))).toBe("− ₹50,000.50");
  });

  it("says whether the client owes money, holds an advance, or is square", () => {
    expect(balanceBadge(185000, 0).label).toBe("Owes money");
    expect(balanceBadge(0, 10000).label).toBe("Advance held");
    expect(balanceBadge(0, 0).label).toBe("Settled up");
  });
});
