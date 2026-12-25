import { describe, expect, it } from "vitest";
import { balanceBadge, clientCall, entryDate, entryLine, entryTitle, signedAmount, undoClientEntryWords } from "@/components/clientDetailPage/clientDetailPhone.utils";
import type { Client, LedgerEntry } from "@/components/clientsPage/clientsPage.types";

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
    expect(entryTitle(entry({ is_reversal: true, direction: "CREDIT" }))).toBe("Undo of bill");
    expect(entryTitle(entry({ is_reversal: true, entry_type: "ADJUSTMENT" }))).toBe("Undo of an entry");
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

describe("clientCall", () => {
  const company = { name: "Vasavi Infra", party_kind: "COMPANY" as const, entities: null };
  const person = (name: string, phone: string | null, is_primary = false) => ({ name, phone, is_primary });
  it("rings the main contact, or the only one", () => {
    expect(clientCall(company, [person("A", "9000000001"), person("B", "90000 00002", true)])).toEqual({ name: "B", href: "tel:9000000002" });
    expect(clientCall(company, [person("A", "9000000001")])).toEqual({ name: "A", href: "tel:9000000001" });
  });
  it("has no button without a number, or when no contact is the main one", () => {
    expect(clientCall(company, [])).toBeNull();
    expect(clientCall(company, [person("A", null, true), person("B", "9000000001")])).toBeNull();
    expect(clientCall(company, [person("A", "9000000001"), person("B", "9000000002")])).toBeNull();
  });
  it("rings an individual client themselves", () => {
    const entities = { phone: "9000000003" } as Client["entities"];
    expect(clientCall({ name: "Ravi", party_kind: "INDIVIDUAL", entities }, [])).toEqual({ name: "Ravi", href: "tel:9000000003" });
  });
});

describe("undoClientEntryWords", () => {
  it("takes a bill off what they owe, and puts a payment back", () => {
    expect(undoClientEntryWords(entry({ invoice_no: "INV-1042" }), "Infosys", TODAY)).toEqual({
      title: "Undo this bill?",
      name: "₹85,000 · Bill INV-1042",
      lines: ["Infosys", "28 Nov"],
      text: "The ₹85,000 comes off what they owe. The entry stays in the list, crossed out.",
      confirmText: "Undo bill",
    });
    const payment = undoClientEntryWords(entry({ entry_type: "PAYMENT", direction: "CREDIT" }), "Infosys", TODAY);
    expect(payment.confirmText).toBe("Undo payment");
    expect(payment.text).toMatch(/^The ₹85,000 goes back to what they owe\./);
  });
});
