import { describe, expect, it } from "vitest";
import { dayMark, emiBadge, monthCells } from "@/components/loansPage/emiCalendarPhone.utils";
import type { CalendarDay, CalendarInstallment } from "@/components/loansPage/loansPage.types";

const TODAY = "2026-12-04";

function emi(due: string, status: CalendarInstallment["status"]): CalendarInstallment {
  return {
    id: 1, loan_id: 1, installment_no: 3, due_date: due, amount_due: 20000, amount_paid: 0, amount_remaining: 20000,
    manual_status: null, status, notes: null, loan: null,
  };
}
const day = (date: string, overdue = false): CalendarDay => ({ date, is_overdue: overdue, total: 20000, installments: [emi(date, "PENDING")] });

describe("monthCells", () => {
  it("starts on Sunday with blanks before the 1st and ends on the last day", () => {
    const dec = monthCells("2026-12-01"); // 1 Dec 2026 is a Tuesday
    expect(dec.slice(0, 3)).toEqual([null, null, "2026-12-01"]);
    expect(dec[dec.length - 1]).toBe("2026-12-31");
    expect(dec.filter(Boolean)).toHaveLength(31);
    expect(monthCells("2027-02-01").filter(Boolean)).toHaveLength(28);
  });
});

describe("dayMark", () => {
  it("is red for overdue, amber within three days, grey later, none without EMIs", () => {
    expect(dayMark(day("2026-12-01", true), TODAY)).toBe("overdue");
    expect(dayMark(day("2026-12-04"), TODAY)).toBe("soon");
    expect(dayMark(day("2026-12-07"), TODAY)).toBe("soon");
    expect(dayMark(day("2026-12-08"), TODAY)).toBe("due");
    expect(dayMark(undefined, TODAY)).toBeNull();
    expect(dayMark({ ...day("2026-12-08"), installments: [] }, TODAY)).toBeNull();
  });
});

describe("emiBadge", () => {
  it("names what needs attention and leaves a plain future EMI bare", () => {
    expect(emiBadge(emi("2026-12-01", "OVERDUE"), { date: "2026-12-01", is_overdue: true }, TODAY)?.label).toBe("Overdue");
    expect(emiBadge(emi("2026-12-04", "PENDING"), { date: "2026-12-04", is_overdue: false }, TODAY)?.label).toBe("Today");
    expect(emiBadge(emi("2026-12-05", "PENDING"), { date: "2026-12-05", is_overdue: false }, TODAY)?.label).toBe("Tomorrow");
    expect(emiBadge(emi("2026-12-10", "PENDING"), { date: "2026-12-10", is_overdue: false }, TODAY)).toBeNull();
    expect(emiBadge(emi("2026-12-10", "PARTIAL"), { date: "2026-12-10", is_overdue: false }, TODAY)?.label).toBe("Part paid");
    expect(emiBadge(emi("2026-12-01", "PAID"), { date: "2026-12-01", is_overdue: false }, TODAY)?.label).toBe("Paid");
    expect(emiBadge(emi("2026-12-01", "BOUNCED"), { date: "2026-12-01", is_overdue: true }, TODAY)?.label).toBe("Bounced");
  });
});
