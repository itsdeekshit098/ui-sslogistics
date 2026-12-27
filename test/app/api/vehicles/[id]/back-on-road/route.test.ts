import { beforeEach, describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { mockSupabaseAdmin } from "@test/supabaseMock";
import { requireStrictAdminAuth } from "@test/authMock";
import { logActivity } from "@test/activityLogMock";
import { ADMIN_USER, forbiddenError } from "@test/fixtures";

const send = async (id: string, body: unknown = {}) => {
  const { POST } = await import("@/app/api/vehicles/[id]/back-on-road/route");
  const text = typeof body === "string" ? body : JSON.stringify(body);
  return POST(new NextRequest(`http://localhost/api/vehicles/${id}/back-on-road`, { method: "POST", body: text }), { params: Promise.resolve({ id }) });
};
const repair = (vehicle_id: number, status = "Closed") => ({ data: { vehicle_id, status }, error: null });
const vehicle = (status: string) => ({ data: { id: 1, vehicle_number: "TS09UD0456", status }, error: null });

beforeEach(() => {
  requireStrictAdminAuth.mockReset();
  logActivity.mockReset();
  requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
});

describe("POST /api/vehicles/[id]/back-on-road", () => {
  it("is for admins only", async () => {
    requireStrictAdminAuth.mockRejectedValue(forbiddenError());
    mockSupabaseAdmin({});
    expect((await send("1")).status).toBe(403);
  });

  it.each([["1.5", {}], ["abc", {}], ["1", { repair_id: "x" }], ["1", "not json"]])("refuses %s with %j", async (id, body) => {
    mockSupabaseAdmin({});
    expect((await send(id, body)).status).toBe(400);
  });

  it("answers 404 for a vehicle that is not there", async () => {
    mockSupabaseAdmin({ vehicles: [{ data: null, error: null }] });
    expect((await send("9")).status).toBe(404);
  });

  it("makes a vehicle in maintenance active and logs it", async () => {
    const supa = mockSupabaseAdmin({ vehicles: [vehicle("Maintenance"), { data: [{ id: 1 }], error: null }], repair_records: [repair(1)] });
    const res = await send("1", { repair_id: 11 });
    expect((await res.json()).data).toEqual({ status: "Active", changed: true });
    // Only a vehicle still in maintenance is changed.
    expect(supa.from.mock.results[2].value.eq.mock.calls).toContainEqual(["status", "Maintenance"]);
    expect(logActivity).toHaveBeenCalledWith(expect.objectContaining({ action: "VEHICLE_BACK_ON_ROAD", recordId: 1, details: expect.objectContaining({ repair_id: 11 }) }));
  });

  it.each([
    ["another vehicle's repair", repair(2), 404],
    ["a repair that is not there", { data: null, error: null }, 404],
    ["a repair still open", repair(1, "Open"), 409],
  ])("changes nothing for %s", async (_name, found, status) => {
    const supa = mockSupabaseAdmin({ vehicles: [vehicle("Maintenance")], repair_records: [found] });
    expect((await send("1", { repair_id: 11 })).status).toBe(status);
    expect(supa.from).toHaveBeenCalledTimes(2);
    expect(logActivity).not.toHaveBeenCalled();
  });

  it("leaves any other status alone, without a log entry", async () => {
    mockSupabaseAdmin({ vehicles: [vehicle("Idle"), { data: [], error: null }] });
    expect((await (await send("1")).json()).data).toEqual({ status: "Idle", changed: false });
    expect(logActivity).not.toHaveBeenCalled();
  });

  it("answers 500 when the database refuses", async () => {
    mockSupabaseAdmin({ vehicles: [vehicle("Maintenance"), { data: null, error: { message: "down" } }] });
    expect((await send("1")).status).toBe(500);
  });
});
