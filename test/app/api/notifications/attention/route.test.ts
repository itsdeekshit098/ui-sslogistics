import { beforeEach, describe, expect, it, vi, afterEach } from "vitest";
import { mockSupabaseAdmin } from "@test/supabaseMock";
import { requireUserAuth } from "@test/authMock";
import { ADMIN_USER, unauthorizedError } from "@test/fixtures";

const load = async () => (await import("@/app/api/notifications/attention/route")).GET;
const LOANS = { data: [{ id: 9, lenders: { name: "Shriram Finance" }, vehicles: { vehicle_number: "TS08UA7733" } }], error: null };
const emi = (id: number, due_date: string, status: string) => ({ id, loan_id: 9, due_date, amount_remaining: "41300.00", status });
const trip = (id: number, start_date: string) => ({ id, customer_name: "Anitha Rao", from_location: "Kukatpally", to_location: "Tirupati", start_date, vehicles: null });
const all = () =>
  mockSupabaseAdmin({
    vehicles: {
      data: [
        { id: 1, vehicle_number: "TS09UB4521", status: "Active", fc_end_date: "2026-12-01", insurance_end_date: "2026-12-08" },
        { id: 2, vehicle_number: "TS09UB4522", status: "Active", insurance_end_date: "2027-03-01", permit_end_date: "2027-01-07" },
      ],
      error: null,
    },
    trip_bookings: [{ data: [trip(3, "2026-12-08")], error: null }, { data: [trip(4, "2027-01-20")], error: null }],
    loans: LOANS,
    loan_installment_state: [{ data: [emi(5, "2026-12-07", "OVERDUE")], error: null }, { data: [emi(6, "2026-12-10", "PENDING")], error: null }, { data: [emi(7, "2027-01-10", "PENDING")], error: null }],
  });
const keys = (items: { kind: string; id?: number; vehicle_id?: number; days: number }[]) => items.map((i) => `${i.kind} ${i.id ?? i.vehicle_id}: ${i.days}`);

beforeEach(() => {
  requireUserAuth.mockReset();
  vi.useFakeTimers({ now: new Date("2026-12-08T03:00:00Z"), toFake: ["Date"] });
});
afterEach(() => {
  vi.useRealTimers();
});

describe("GET /api/notifications/attention", () => {
  it("answers 401 when signed out", async () => {
    requireUserAuth.mockRejectedValue(unauthorizedError());
    mockSupabaseAdmin({});
    expect((await (await load())()).status).toBe(401);
  });

  it("puts each EMI, paper and trip in one part, once", async () => {
    requireUserAuth.mockResolvedValue({ ...ADMIN_USER, role: "admin" });
    all();
    const { data } = await (await (await load())()).json();
    expect(data.today).toBe("2026-12-08");
    expect(keys(data.late)).toEqual(["paper 1: 7", "emi 5: 1"]);
    // Today's own things are still to come; day 30 is in, a later one is not.
    expect(keys(data.coming_up)).toEqual(["trip 3: 0", "paper 1: 0", "emi 6: 2", "paper 2: 30"]);
    expect(keys([data.next])).toEqual(["emi 7: 33"]);
    expect(data.late[1]).toMatchObject({ loan_id: 9, amount: 41300, lender: "Shriram Finance", vehicle_number: "TS08UA7733" });
  });

  it("never reads a loan for staff, and gives drivers nothing", async () => {
    requireUserAuth.mockResolvedValue({ ...ADMIN_USER, role: "staff" });
    const supa = all();
    const GET = await load();
    const { data } = await (await GET()).json();
    expect(JSON.stringify(data)).not.toContain("emi");
    expect(supa.callCount("loans") + supa.callCount("loan_installment_state")).toBe(0);

    requireUserAuth.mockResolvedValue({ ...ADMIN_USER, role: "driver" });
    const none = mockSupabaseAdmin({});
    expect((await (await GET()).json()).data).toMatchObject({ late: [], coming_up: [], next: null });
    expect(none.callCount()).toBe(0);
  });

  it("fails rather than say all is well when a read fails", async () => {
    requireUserAuth.mockResolvedValue({ ...ADMIN_USER, role: "staff" });
    mockSupabaseAdmin({ vehicles: { data: null, error: { message: "down" } }, trip_bookings: { data: [], error: null } });
    expect((await (await load())()).status).toBe(500);
  });
});
