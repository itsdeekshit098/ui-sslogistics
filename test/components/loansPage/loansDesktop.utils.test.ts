import { describe, expect, it } from "vitest";
import { calendarCells, comingEmis, emiLine, emiPayWarnings, lateWords, loanLine, loanTypeWords, overdueEmis, overdueWords, soonUrl } from "@/components/loansPage/loansDesktop.utils";
import type { CalendarDay } from "@/components/loansPage/loansPage.types";

const emi = (id: number, status = "PENDING") => ({ id, installment_no: id, due_date: "2026-12-10", status, amount_remaining: 100, loan: null });
const day = (date: string, is_overdue: boolean, installments: unknown[]) => ({ date, is_overdue, total: 0, installments }) as unknown as CalendarDay;

describe("loans on a desktop", () => {
  it("asks for the six weeks ahead", () => {
    expect(soonUrl("2026-12-24")).toBe("/api/loans/calendar?from=2026-12-24&to=2027-02-07");
  });

  it("lists late EMIs without the part-paid ones, and the next ones apart", () => {
    const days = [day("2026-11-10", true, [emi(1, "OVERDUE"), emi(2, "PARTIAL")]), day("2027-01-10", false, [emi(3), emi(4)])];
    expect(overdueEmis(days).map((e) => e.id)).toEqual([1]);
    expect(comingEmis(days, 1).map((e) => e.id)).toEqual([3]);
    expect(overdueEmis(undefined)).toEqual([]);
  });

  it("says how late", () => {
    expect(lateWords("2026-12-23", "2026-12-24")).toBe("1 day late");
    expect(lateWords("2026-11-10", "2026-12-24")).toBe("44 days late");
    expect(lateWords("2026-12-24", "2026-12-24")).toBe("Due today");
    expect(overdueWords(0, undefined, "2026-12-24")).toBe("Nothing is late");
    expect(overdueWords(1, "2026-12-14", "2026-12-24")).toBe("1 EMI, 10 days");
    expect(overdueWords(4, "2026-11-10", "2026-12-24")).toBe("4 EMIs, oldest 44 days");
  });

  it("names a loan by what it is on", () => {
    expect(loanTypeWords("PERSONAL")).toBe("Personal loan");
    expect(loanTypeWords("VEHICLE_LOAN")).toBe("Vehicle loan");
    const loan = { loan_type: "PERSONAL", vehicles: { id: 1, vehicle_number: "TS09UC1187" }, collateral_description: null, loan_number: "A-1", entities: null };
    expect(loanLine(loan as never).replace(/\u00a0/g, " ")).toBe("TS 09 UC 1187 · A-1");
    expect(loanLine({ ...loan, vehicles: null } as never)).toBe("Personal loan · A-1");
    expect(emiLine({ ...emi(22), loan: { loan_number: "A-1" } } as never)).toBe("A-1 · EMI 22 · due 10 Dec");
  });

  it("warns about an older unpaid EMI and a part payment", () => {
    const e = { installment_no: 23, amount_remaining: 67450 };
    expect(emiPayWarnings(e, 67450, 22)).toEqual({ skip: expect.stringContaining("EMI 22 is not paid yet"), part: null });
    expect(emiPayWarnings(e, 50000, 23)).toEqual({ skip: null, part: "₹17,450 of this EMI stays unpaid." });
    expect(emiPayWarnings(e, null, null)).toEqual({ skip: null, part: null });
  });

  it("draws a month in whole weeks from Monday", () => {
    const cells = calendarCells("2026-12-01", [day("2026-12-10", true, [emi(1)])]);
    expect(cells).toHaveLength(35);
    expect(cells[0].date).toBeNull();
    expect(cells[1].date).toBe("2026-12-01");
    expect(cells[10]).toMatchObject({ date: "2026-12-10", overdue: true });
    expect(calendarCells("2027-02-01", [])).toHaveLength(28);
  });
});
