import { describe, expect, it } from "vitest";
import { bouncedWords, emiStatus, emiSub, hasEnded, paymentName, splitSchedule } from "@/components/loanDetailPage/loanDetailDesktop.utils";
import type { LoanInstallment, LoanPayment } from "@/components/loansPage/loansPage.types";

const emi = (no: number, status: string, over: object = {}) =>
  ({ id: no, installment_no: no, due_date: "2026-11-10", amount_due: 1000, amount_paid: 0, amount_remaining: 1000, status, ...over }) as unknown as LoanInstallment;

describe("a loan's page on a desktop", () => {
  it("puts late EMIs first, then those to come, then done ones newest first", () => {
    const s = splitSchedule([emi(1, "PAID"), emi(2, "WAIVED"), emi(3, "OVERDUE"), emi(4, "BOUNCED"), emi(5, "PENDING")]);
    expect([s.late, s.coming, s.done].map((l) => l.map((i) => i.installment_no))).toEqual([[3, 4], [5], [2, 1]]);
  });

  it("names each state, and stops the unpaid ones of a foreclosed loan", () => {
    const label = (status: string, next = false, stopped = false) => emiStatus(emi(1, status), { next, stopped }).label;
    expect(["OVERDUE", "BOUNCED", "PARTIAL", "PAID", "WAIVED", "PENDING"].map((s) => label(s))).toEqual(["Overdue", "Bounced", "Part paid", "Paid", "Waived", "Coming"]);
    expect(label("PENDING", true)).toMatch(/^Next, /);
    expect(label("PENDING", false, true)).toBe("Stopped");
    expect(label("PAID", false, true)).toBe("Paid");
  });

  it("says how late and how much is paid under the date", () => {
    expect(emiSub(emi(1, "OVERDUE"), "2026-12-24", false)).toBe("44 days late");
    expect(emiSub(emi(1, "PARTIAL", { amount_paid: 400 }), "2026-12-24", false)).toBe("44 days late · ₹400 of ₹1,000 paid");
    expect(emiSub(emi(1, "OVERDUE"), "2026-12-24", true)).toBeNull();
    expect(emiSub(emi(1, "PENDING"), "2026-11-01", false)).toBeNull();
  });

  it("names a payment by its EMI, or by its kind", () => {
    const pay = (over: object) => ({ payment_type: "EMI", installment_id: 7, ...over }) as unknown as LoanPayment;
    expect(paymentName(pay({}), [emi(7, "PAID")])).toBe("EMI 7");
    expect(paymentName(pay({ payment_type: "FORECLOSURE", installment_id: null }), [])).toBe("Foreclosure");
  });

  it("asks before a bounce, and knows when a loan is over", () => {
    expect(bouncedWords(emi(3, "OVERDUE"), "Bank").name).toBe("EMI 3 · ₹1,000");
    expect(["ACTIVE", "CLOSED", "FORECLOSED"].map((s) => hasEnded(s as never))).toEqual([false, true, true]);
  });
});
