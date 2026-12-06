import { describe, expect, it } from "vitest";
import { installmentLine, interestText, isOpen, ordinal, overdueNote } from "@/components/loanDetailPage/loanDetailPhone.utils";
import type { LoanBalance, LoanInstallment } from "@/components/loansPage/loansPage.types";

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
