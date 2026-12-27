import { beforeEach, describe, expect, it, vi } from "vitest";
import { mockSupabaseAdmin } from "@test/supabaseMock";
import { requireAdminAuth } from "@test/authMock";
import { ADMIN_USER, STAFF_USER } from "@test/fixtures";
import { daysBetween, indianDay, interestDue, nextDueDate, nextPayments, papersEnded, sumMoney, tripsToClose, type FundingToPay } from "@/app/api/home/details/home-details.utils";

const loadSalarySheet = vi.fn();
const buildLoanSummary = vi.fn();
const computeForFundings = vi.fn();
vi.mock("@/app/api/driver-salaries/driver-salaries.data", () => ({ loadSalarySheet: (...a: unknown[]) => loadSalarySheet(...a) }));
vi.mock("@/services/loanSummary", () => ({ buildLoanSummary: () => buildLoanSummary() }));
vi.mock("@/app/api/fundings/route", () => ({ computeForFundings: (...a: unknown[]) => computeForFundings(...a) }));
vi.mock("@/utils/expiryStatus", async (orig) => ({
  ...(await orig<typeof import("@/utils/expiryStatus")>()),
  getStatusDates: () => ({ today: "2026-12-24", cutoff: "2027-01-23" }),
}));

const TABLES = {
  vehicles: [{ data: [{ vehicle_number: "TS09UD0456", status: "Maintenance", insurance_end_date: "2026-12-01", fc_end_date: "2026-12-24" }, { vehicle_number: "TS09UB4521", status: "Idle", insurance_end_date: null, fc_end_date: null }], error: null }],
  trip_bookings: [{ data: [{ customer_name: "Anitha Rao", quoted_amount: 10000.5, advance_amount: 2000 }, { customer_name: "Anitha Rao", quoted_amount: null, advance_amount: 500 }], error: null }],
  repair_records: [{ data: [{ repair_date: "2026-11-18T10:00:00Z", issues: ["Clutch"], vehicles: { vehicle_number: "TS09UD0456" } }], count: 2, error: null }],
  loans: [{ data: [{ id: 4, lenders: { name: "State Bank of India" } }], error: null }],
  loan_installment_state: [
    { data: [{ loan_id: 4, due_date: "2026-11-10", amount_remaining: 100 }], error: null },
    { data: [{ loan_id: 4, due_date: "2027-01-05", amount_remaining: "52900", status: "UPCOMING" }, { loan_id: 4, due_date: "2027-01-06", amount_remaining: 0, status: "PAID" }], error: null },
  ],
  fundings: [{ data: [{ id: 3, interest_mode: "PERCENT", interest_due_day: 10, lenders: { name: "Ramesh Gupta" } }], error: null }],
};

const get = async () => (await import("@/app/api/home/details/route")).GET();

beforeEach(() => {
  requireAdminAuth.mockReset();
  loadSalarySheet.mockReset().mockResolvedValue({ totals: { net_pay: 84250.5 } });
  buildLoanSummary.mockReset().mockResolvedValue({ totalMonthlyEmi: 161650 });
  computeForFundings.mockReset().mockResolvedValue({ computed: new Map([[3, { interest_due: 8750, monthly_interest: 6000 }]]) });
});

describe("GET /api/home/details", () => {
  it.each([["UNAUTHORIZED: no session", 401], ["FORBIDDEN: drivers", 403]])("answers %s with %i", async (message, status) => {
    requireAdminAuth.mockRejectedValue(new Error(message));
    mockSupabaseAdmin(TABLES);
    expect((await get()).status).toBe(status);
  });

  it("gives an admin the names and money behind the counts", async () => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin(TABLES);
    expect((await (await get()).json()).data).toEqual({
      today: "2026-12-24",
      papers_ended: [{ vehicle_number: "TS09UD0456", count: 1 }],
      to_close: { customers: ["Anitha Rao"], to_collect: 8000.5 },
      vehicles: { maintenance: 1, idle: 1 },
      repairs: { open: 2, oldest: { vehicle_number: "TS09UD0456", issue: "Clutch", days_open: 36 } },
      money: {
        oldest_overdue_emi: { lender: "State Bank of India", days_late: 44 },
        interest_due: { amount: 8750, count: 1, name: "Ramesh Gupta", funding_id: 3 },
        next_payments: [
          { kind: "emi", date: "2027-01-05", name: "State Bank of India", amount: 52900, about: false },
          { kind: "interest", date: "2027-01-10", name: "Ramesh Gupta", amount: 6000, about: true },
        ],
        monthly_emi: 161650,
        salaries_this_month: 84250.5,
      },
    });
  });

  it("never reads or sends money for staff", async () => {
    requireAdminAuth.mockResolvedValue(STAFF_USER);
    const db = mockSupabaseAdmin(TABLES);
    const { data } = await (await get()).json();
    expect(data.money).toBeNull();
    expect(data.to_close).toEqual({ customers: ["Anitha Rao"], to_collect: null });
    expect(db.callCount("loans") + db.callCount("fundings")).toBe(0);
    expect(loadSalarySheet).not.toHaveBeenCalled();
  });

  it("answers 500 without the database's words when a read fails", async () => {
    requireAdminAuth.mockResolvedValue(STAFF_USER);
    mockSupabaseAdmin({ ...TABLES, repair_records: [{ data: null, error: { message: "relation secret" } }] });
    const res = await get();
    expect(res.status).toBe(500);
    expect(await res.text()).not.toContain("secret");
  });
});

describe("the figures", () => {
  it("adds money in paise and counts whole days", () => {
    expect(sumMoney([0.1, "0.2", null])).toBe(0.3);
    expect(daysBetween("2026-02-28", "2026-03-01")).toBe(1);
    // 23:30 UTC is already the next day in India.
    expect(indianDay("2026-12-23T23:30:00Z")).toBe("2026-12-24");
    expect(indianDay("2026-12-23")).toBe("2026-12-23");
  });

  it("a paper ends after its last day, not on it", () => {
    const v = { vehicle_number: "A", status: "Active" } as Parameters<typeof papersEnded>[0][number];
    expect(papersEnded([{ ...v, insurance_end_date: "2026-12-24" }], "2026-12-24")).toEqual([]);
    expect(papersEnded([{ ...v, insurance_end_date: "2026-12-23" }], "2026-12-24")).toEqual([{ vehicle_number: "A", count: 1 }]);
  });

  it("a trip paid ahead does not lower what the others owe", () => {
    const t = (quoted_amount: number, advance_amount: number) => ({ customer_name: "X", quoted_amount, advance_amount });
    expect(tripsToClose([t(100, 500), t(1000, 200)], true).to_collect).toBe(800);
  });

  it("finds the next due day, on the last day of a short month", () => {
    expect(nextDueDate(24, "2026-12-24")).toBe("2026-12-24");
    expect(nextDueDate(5, "2026-12-24")).toBe("2027-01-05");
    expect(nextDueDate(31, "2027-02-01")).toBe("2027-02-28");
  });

  it("interest is due from a full month of it; no due day means no date", () => {
    const f = (o: Partial<FundingToPay>): FundingToPay => ({ id: 1, name: "R", interest_due_day: 10, interest_due: 0, monthly_interest: 1000, ...o });
    expect(interestDue([f({ interest_due: 999 })])).toBeNull();
    expect(interestDue([f({ interest_due: 1000 }), f({ id: 2, name: "S", interest_due: 3000 })])).toEqual({ amount: 4000, count: 2, name: "S", funding_id: 2 });
    expect(nextPayments([], [f({ interest_due_day: null })], "2026-12-24", "2027-01-23")).toEqual([]);
  });
});
