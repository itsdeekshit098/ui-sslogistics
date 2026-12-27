import { beforeEach, describe, expect, it } from "vitest";
import { mockSupabaseAdmin } from "@test/supabaseMock";
import { requireAdminAuth } from "@test/authMock";
import { ADMIN_USER, forbiddenError } from "@test/fixtures";

const get = async (query = "") => {
  const { GET } = await import("@/app/api/diesel-records/export/route");
  return GET(new Request(`http://localhost/api/diesel-records/export${query}`));
};
const ROW = { fill_date: "2026-12-20T04:00:00Z", driver_name: '=Ravi "R"', fill_type: "full", current_odo: 1000, distance: null, fuel_litres: 40, price_per_l: 95, amount: 3800, kml: null, expected_kml: 5, station: null, payment_method: "UPI", receipt_number: null, notes: "a, b", vehicles: { vehicle_number: "TS09UB4521" } };

beforeEach(() => {
  requireAdminAuth.mockReset();
  requireAdminAuth.mockResolvedValue(ADMIN_USER);
});

describe("GET /api/diesel-records/export", () => {
  it("is not for drivers", async () => {
    requireAdminAuth.mockRejectedValue(forbiddenError());
    mockSupabaseAdmin({});
    expect((await get()).status).toBe(403);
  });

  it("refuses a vehicle id that is not one", async () => {
    mockSupabaseAdmin({});
    expect((await get("?vehicle_id=1.5")).status).toBe(400);
  });

  it("writes one line a fill, with text that cannot run as a formula", async () => {
    const supa = mockSupabaseAdmin({ diesel_records: [{ data: [ROW], error: null }] });
    const res = await get("?vehicle_id=3");
    const [head, line] = (await res.text()).split("\n");
    expect(res.headers.get("Content-Type")).toContain("text/csv");
    expect(head).toContain("Vehicle Number");
    expect(line).toContain("TS09UB4521");
    expect(line).toContain('"a, b"');
    expect(line).not.toContain(",=Ravi");
    expect(supa.from.mock.results[0].value.eq.mock.calls).toContainEqual(["vehicle_id", 3]);
  });

  it("answers 500 when the fills cannot be read", async () => {
    mockSupabaseAdmin({ diesel_records: [{ data: null, error: { message: "down" } }] });
    expect((await get()).status).toBe(500);
  });
});
