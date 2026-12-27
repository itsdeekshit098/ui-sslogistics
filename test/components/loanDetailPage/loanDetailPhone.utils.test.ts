import { describe, expect, it } from "vitest";
import { installmentLine, interestText, isOpen, ordinal, overdueNote, undoPaymentWords } from "@/components/loanDetailPage/loanDetailPhone.utils";
import type { LoanBalance, LoanInstallment, LoanPayment } from "@/components/loansPage/loansPage.types";

const TODAY = "2026-12-04";

function inst(no: number, due: string, status: LoanInstallment["status"], over: Partial<LoanInstallment> = {}): LoanInstallment {
  return {
    id: no,
    loan_id: 1,
    installment_no: no,
    due_date: due,
    amount_due: 20000,
    amount_paid: 0,
    amount_remaining: 20000,
    manual_status: null,
    status,
    notes: null,
    ...over,
  };
}

const balance = (over: Partial<LoanBalance>) => ({ overdue_count: 0, overdue_amount: 0, ...over }) as LoanBalance;

describe("overdueNote", () => {
  it("is null when nothing is overdue", () => {
    expect(overdueNote(balance({}), [inst(1, "2026-12-10", "PENDING")], TODAY)).toBeNull();
  });

  it("names the one overdue EMI, its amount and how long ago it was due", () => {
    const note = overdueNote(
      balance({ overdue_count: 1, overdue_amount: 20000 }),
      [inst(11, "2026-11-01", "PAID"), inst(12, "2026-12-01", "OVERDUE"), inst(13, "2027-01-01", "PENDING")],
      TODAY,
    );
    expect(note).toEqual({ title: "EMI 12 of ₹20,000 is overdue.", detail: "It was due on 1 Dec, 3 days ago." });
  });

  it("totals several overdue EMIs and dates the oldest", () => {
    const note = overdueNote(
      balance({ overdue_count: 2, overdue_amount: 40000 }),
      [inst(11, "2026-11-01", "BOUNCED"), inst(12, "2026-12-01", "OVERDUE")],
      TODAY,
    );
    expect(note).toEqual({ title: "2 EMIs are overdue, ₹40,000 in all.", detail: "The oldest was due on 1 Nov, 33 days ago." });
  });
});

describe("installmentLine", () => {
  it("says how late, what is part-paid, or that it is to come", () => {
    expect(installmentLine(inst(1, "2026-12-01", "OVERDUE"), TODAY)).toBe("3 days late");
    expect(installmentLine(inst(1, "2026-12-03", "BOUNCED"), TODAY)).toBe("1 day late");
    expect(installmentLine(inst(1, "2026-12-01", "PARTIAL", { amount_paid: 5000 }), TODAY)).toBe("₹5,000 of ₹20,000 paid");
    expect(installmentLine(inst(1, "2027-01-01", "PENDING"), TODAY)).toBe("Upcoming");
    expect(installmentLine(inst(1, "2026-11-01", "PAID"), TODAY)).toBeNull();
  });
});

describe("isOpen", () => {
  it("is false only for paid and waived EMIs", () => {
    expect(isOpen(inst(1, TODAY, "PAID"))).toBe(false);
    expect(isOpen(inst(1, TODAY, "WAIVED"))).toBe(false);
    expect(isOpen(inst(1, TODAY, "BOUNCED"))).toBe(true);
    expect(isOpen(inst(1, TODAY, "PARTIAL"))).toBe(true);
  });
});

describe("interestText and ordinal", () => {
  it("drops needless decimals", () => {
    expect(interestText(10)).toBe("10% flat a year");
    expect(interestText(12.5)).toBe("12.5% flat a year");
    expect(interestText(9.876)).toBe("9.88% flat a year");
    expect(interestText(null)).toBe("—");
  });

  it("writes day numbers as people say them", () => {
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22, 23, 31].map(ordinal)).toEqual([
      "1st", "2nd", "3rd", "4th", "11th", "12th", "13th", "21st", "22nd", "23rd", "31st",
    ]);
  });
});

describe("undoPaymentWords", () => {
  const payment = (over: Partial<LoanPayment> = {}): LoanPayment => ({
    id: 9, loan_id: 1, installment_id: 16, payment_type: "EMI", amount: 20000, paid_on: "2026-11-07", payment_method: "auto debit",
    reference: null, notes: null, reverses_payment_id: null, is_reversed: false, is_reversal: false, created_at: "", ...over,
  });
  const loan = { status: "ACTIVE" as const, outstanding_override: null, lenders: { name: "Shriram Finance" } };
  const paid = inst(16, "2026-11-07", "PAID", { amount_paid: 20000, amount_remaining: 0 });
  const words = (p: LoanPayment, over: Partial<Parameters<typeof undoPaymentWords>[1]> = {}) =>
    undoPaymentWords(p, { loan, installment: paid, reopens: false, today: TODAY, ...over });

  it("shows the payment and says a past EMI becomes overdue again", () => {
    expect(words(payment())).toEqual({
      title: "Undo this payment?",
      name: "₹20,000 · EMI 16",
      lines: ["Shriram Finance · 7 Nov · auto debit"],
      text: "EMI 16 becomes unpaid and overdue again. The payment stays in the list, crossed out, so the history is complete.",
      confirmText: "Undo payment",
    });
  });

  it("does not call an EMI due today or later overdue", () => {
    expect(words(payment(), { installment: { ...paid, due_date: TODAY } }).text).toMatch(/^EMI 16 becomes unpaid again\./);
  });

  it("counts the EMI's other payments", () => {
    expect(words(payment({ amount: 5000 })).text).toMatch(/^EMI 16 goes back to partly paid\./);
    expect(words(payment({ amount: 5000 }), { installment: { ...paid, status: "PARTIAL", amount_paid: 12000 } }).text).toMatch(/^EMI 16 stays partly paid\./);
    expect(words(payment({ amount: 5000 }), { installment: { ...paid, amount_paid: 25000 } }).text).toMatch(/^EMI 16 stays paid\./);
  });

  it("leaves a waived EMI marked waived", () => {
    expect(words(payment(), { installment: { ...paid, status: "WAIVED", manual_status: "WAIVED" } }).text).toMatch(/^EMI 16 stays marked waived\./);
  });

  it("puts a prepayment back on what is left to pay, unless the lender's figure is used", () => {
    const prepayment = payment({ payment_type: "PREPAYMENT", installment_id: null });
    expect(words(prepayment, { installment: null }).text).toMatch(/^The ₹20,000 goes back to what is left to pay\./);
    expect(words(prepayment, { installment: null, loan: { ...loan, outstanding_override: 90000 } }).text).toMatch(/^What is left to pay stays the figure the lender gave\./);
  });

  it("says a charge changes nothing that is owed", () => {
    const charge = words(payment({ payment_type: "CHARGE" }));
    expect(charge.confirmText).toBe("Undo charge");
    expect(charge.text).toMatch(/^The charge no longer counts\. What is left to pay on the loan does not change\./);
  });

  it("says undoing the foreclosure that closed the loan opens it again, and that any other payment does not", () => {
    const closed = { ...loan, status: "FORECLOSED" as const };
    const foreclosure = words(payment({ payment_type: "FORECLOSURE", installment_id: null }), { loan: closed, installment: null, reopens: true });
    expect(foreclosure.title).toBe("Undo this foreclosure?");
    expect(foreclosure.text).toMatch(/^The loan becomes active again and its unpaid EMIs come back\./);
    expect(words(payment(), { loan: closed }).text).toMatch(/^The loan stays closed\./);
    expect(words(payment(), { loan: { ...loan, status: "CLOSED" } }).text).toMatch(/overdue again\. The loan stays closed\./);
  });
});
