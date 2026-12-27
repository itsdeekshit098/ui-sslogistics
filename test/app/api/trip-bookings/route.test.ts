import { describe, it, expect, beforeEach, vi } from "vitest";
import { NextRequest } from "next/server";
import { mockSupabaseAdmin } from "@test/supabaseMock";
import {
  requireAdminAuth,
  requireStrictAdminAuth,
} from "@test/authMock";
import { logActivity } from "@test/activityLogMock";
import { ADMIN_USER, forbiddenError } from "@test/fixtures";

async function importRoute() {
  return await import("@/app/api/trip-bookings/route");
}

function jsonRequest(url: string, method: string, body?: unknown) {
  return new NextRequest(url, {
    method,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
}

const VALID_BOOKING = {
  customer_name: "Ravi",
  from_location: "Chennai",
  to_location: "Bangalore",
  start_date: "2026-07-01",
  vehicle_type: "CAR",
};

beforeEach(() => {
  requireAdminAuth.mockReset();
  requireStrictAdminAuth.mockReset();
  logActivity.mockReset();
});

describe("GET /api/trip-bookings", () => {
  it("rejects when requireAdminAuth fails", async () => {
    requireAdminAuth.mockRejectedValue(forbiddenError());
    mockSupabaseAdmin({});
    const { GET } = await importRoute();

    const res = await GET(new NextRequest("http://localhost/api/trip-bookings"));

    expect(res.status).toBe(403);
  });

  it("omits the summary unless include_summary=true", async () => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      trip_bookings: [{ data: [], error: null, count: 0 }],
    });
    const { GET } = await importRoute();

    const res = await GET(new NextRequest("http://localhost/api/trip-bookings"));
    const body = await res.json();

    expect(body.data.summary).toBeUndefined();
  });

  it("computes the summary with profit when include_summary=true", async () => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      trip_bookings: [
        { count: 2, error: null }, // upcoming
        { count: 1, error: null }, // overdue
        { count: 5, error: null }, // completed
        { count: 1, error: null }, // cancelled
        { data: [{ total_cost: 1000, amount_received: 1500 }, { total_cost: 500, amount_received: 700 }], error: null }, // completed finance
        { data: [], error: null, count: 0 }, // data query
      ],
    });
    const { GET } = await importRoute();

    const res = await GET(
      new NextRequest("http://localhost/api/trip-bookings?include_summary=true"),
    );
    const body = await res.json();

    expect(body.data.summary).toEqual({
      upcomingCount: 2,
      overdueCount: 1,
      completedCount: 5,
      cancelledCount: 1,
      totalCost: 1500,
      totalReceived: 2200,
      totalProfit: 700,
    });
  });

  it("surfaces a 500 if any summary sub-query errors", async () => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      trip_bookings: [
        { count: null, error: { message: "timeout" } },
      ],
    });
    const { GET } = await importRoute();

    const res = await GET(
      new NextRequest("http://localhost/api/trip-bookings?include_summary=true"),
    );

    expect(res.status).toBe(500);
  });
});

describe("POST /api/trip-bookings", () => {
  it("rejects when requireAdminAuth fails", async () => {
    requireAdminAuth.mockRejectedValue(forbiddenError());
    mockSupabaseAdmin({});
    const { POST } = await importRoute();

    const res = await POST(jsonRequest("http://localhost/api/trip-bookings", "POST", VALID_BOOKING));

    expect(res.status).toBe(403);
  });

  it("400s when customer_name is missing", async () => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({});
    const { POST } = await importRoute();

    const res = await POST(
      jsonRequest("http://localhost/api/trip-bookings", "POST", { ...VALID_BOOKING, customer_name: "" }),
    );

    expect(res.status).toBe(400);
  });

  it("400s on an invalid vehicle_type", async () => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({});
    const { POST } = await importRoute();

    const res = await POST(
      jsonRequest("http://localhost/api/trip-bookings", "POST", { ...VALID_BOOKING, vehicle_type: "UFO" }),
    );

    expect(res.status).toBe(400);
  });

  it("400s when seating_capacity is given for a vehicle type that doesn't take one", async () => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({});
    const { POST } = await importRoute();

    const res = await POST(
      jsonRequest("http://localhost/api/trip-bookings", "POST", {
        ...VALID_BOOKING,
        vehicle_type: "TRUCK",
        seating_capacity: 4,
      }),
    );

    expect(res.status).toBe(400);
  });

  it("400s when the selected driver is inactive", async () => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      drivers: [{ data: { id: 1, is_active: false }, error: null }],
    });
    const { POST } = await importRoute();

    const res = await POST(
      jsonRequest("http://localhost/api/trip-bookings", "POST", { ...VALID_BOOKING, driver_id: 1 }),
    );

    expect(res.status).toBe(400);
  });

  it("creates the booking with status 'confirmed' and logs the audit entry", async () => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      trip_bookings: [{ data: { id: 1, status: "confirmed" }, error: null }],
    });
    const { POST } = await importRoute();

    const res = await POST(jsonRequest("http://localhost/api/trip-bookings", "POST", VALID_BOOKING));
    const body = await res.json();

    expect(res.status).toBe(201);
    expect(body.data.booking.status).toBe("confirmed");
    expect(logActivity).toHaveBeenCalledWith(
      expect.objectContaining({ action: "CREATE_TRIP_BOOKING" }),
    );
  });
});

describe("PUT /api/trip-bookings", () => {
  it("rejects when requireStrictAdminAuth fails", async () => {
    requireStrictAdminAuth.mockRejectedValue(forbiddenError());
    mockSupabaseAdmin({});
    const { PUT } = await importRoute();

    const res = await PUT(jsonRequest("http://localhost/api/trip-bookings", "PUT", { id: 1 }));

    expect(res.status).toBe(403);
  });

  it("404s when the booking does not exist", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      trip_bookings: [{ data: null, error: null }],
    });
    const { PUT } = await importRoute();

    const res = await PUT(jsonRequest("http://localhost/api/trip-bookings", "PUT", { id: 1 }));

    expect(res.status).toBe(404);
  });

  const COMPLETED = { id: 1, status: "completed", vehicle_type: "CAR", start_date: "2026-07-01", end_date: null, driver_id: 4 };

  it("corrects a completed booking and adds up its costs again", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    const supabase = mockSupabaseAdmin({
      trip_bookings: [
        { data: COMPLETED, error: null },
        { data: { id: 1 }, error: null },
      ],
      drivers: [{ data: { id: 4, is_active: false }, error: null }],
    });
    const { PUT } = await importRoute();

    const res = await PUT(
      jsonRequest("http://localhost/api/trip-bookings", "PUT", {
        id: 1,
        driver_id: 4, // the same driver, since gone inactive
        trip_type: "external_user",
        cost_items: [{ label: "Diesel", amount: 700 }, { label: "Driver", amount: 300 }],
        amount_received: 1500,
      }),
    );

    expect(res.status).toBe(200);
    // The second query on trip_bookings is the write.
    const write = supabase.from.mock.calls.map(([table], i) => [table, supabase.from.mock.results[i].value]).filter(([table]) => table === "trip_bookings")[1][1];
    expect(write.update).toHaveBeenCalledWith(
      expect.objectContaining({ total_cost: 1000, amount_received: 1500, trip_type: "external_user" }),
    );
  });

  it.each([
    [{ status: "cancelled" }],
    [{ vehicle_id: null }],
    [{ trip_type: "other" }],
    [{ cost_items: [{ label: "Diesel", amount: 700 }] }],
    [{ amount_received: "" }],
  ])("400s on %j for a completed booking", async (change) => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({ trip_bookings: [{ data: COMPLETED, error: null }] });
    const { PUT } = await importRoute();

    const res = await PUT(jsonRequest("http://localhost/api/trip-bookings", "PUT", { id: 1, ...change }));

    expect(res.status).toBe(400);
  });

  it("400s when trying to set status to anything other than cancelled", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      trip_bookings: [{ data: { id: 1, status: "confirmed", vehicle_type: "CAR" }, error: null }],
    });
    const { PUT } = await importRoute();

    const res = await PUT(
      jsonRequest("http://localhost/api/trip-bookings", "PUT", { id: 1, status: "completed" }),
    );

    expect(res.status).toBe(400);
  });

  it("allows cancelling a confirmed booking", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      trip_bookings: [
        { data: { id: 1, status: "confirmed", vehicle_type: "CAR" }, error: null },
        { data: { id: 1, status: "cancelled" }, error: null },
      ],
    });
    const { PUT } = await importRoute();

    const res = await PUT(
      jsonRequest("http://localhost/api/trip-bookings", "PUT", { id: 1, status: "cancelled" }),
    );

    expect(res.status).toBe(200);
  });

  it("still cancels a booking whose stored end date is before its start", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      trip_bookings: [
        { data: { id: 1, status: "confirmed", vehicle_type: "CAR", start_date: "2026-07-05", end_date: "2026-07-01" }, error: null },
        { data: { id: 1, status: "cancelled" }, error: null },
      ],
    });
    const { PUT } = await importRoute();

    const res = await PUT(
      jsonRequest("http://localhost/api/trip-bookings", "PUT", { id: 1, status: "cancelled" }),
    );

    expect(res.status).toBe(200);
  });

  it("400s when a new end date is before the stored start date", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      trip_bookings: [{ data: { id: 1, status: "confirmed", vehicle_type: "CAR", start_date: "2026-07-05", end_date: null }, error: null }],
    });
    const { PUT } = await importRoute();

    const res = await PUT(
      jsonRequest("http://localhost/api/trip-bookings", "PUT", { id: 1, end_date: "2026-07-01" }),
    );

    expect(res.status).toBe(400);
  });

  it("400s when seating_capacity doesn't apply to the effective vehicle_type", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      trip_bookings: [{ data: { id: 1, status: "confirmed", vehicle_type: "TRUCK" }, error: null }],
    });
    const { PUT } = await importRoute();

    const res = await PUT(
      jsonRequest("http://localhost/api/trip-bookings", "PUT", { id: 1, seating_capacity: 4 }),
    );

    expect(res.status).toBe(400);
  });

  it("updates the booking and logs the audit entry", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      trip_bookings: [
        { data: { id: 1, status: "confirmed", vehicle_type: "CAR" }, error: null },
        { data: { id: 1, notes: "updated" }, error: null },
      ],
    });
    const { PUT } = await importRoute();

    const res = await PUT(
      jsonRequest("http://localhost/api/trip-bookings", "PUT", { id: 1, notes: "updated" }),
    );

    expect(res.status).toBe(200);
    expect(logActivity).toHaveBeenCalledWith(
      expect.objectContaining({ action: "UPDATE_TRIP_BOOKING", recordId: 1 }),
    );
  });
});

describe("DELETE /api/trip-bookings", () => {
  it("rejects when requireStrictAdminAuth fails", async () => {
    requireStrictAdminAuth.mockRejectedValue(forbiddenError());
    mockSupabaseAdmin({});
    const { DELETE } = await importRoute();

    const res = await DELETE(new NextRequest("http://localhost/api/trip-bookings?id=1"));

    expect(res.status).toBe(403);
  });

  it("400s when id is missing", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({});
    const { DELETE } = await importRoute();

    const res = await DELETE(new NextRequest("http://localhost/api/trip-bookings"));

    expect(res.status).toBe(400);
  });

  it("deletes the booking and logs the audit entry", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      trip_bookings: [{ error: null }],
    });
    const { DELETE } = await importRoute();

    const res = await DELETE(new NextRequest("http://localhost/api/trip-bookings?id=1"));

    expect(res.status).toBe(200);
    expect(logActivity).toHaveBeenCalledWith(
      expect.objectContaining({ action: "DELETE_TRIP_BOOKING", recordId: 1 }),
    );
  });
});

describe("GET /api/trip-bookings — search text", () => {
  it("quotes the search so a comma can't split the .or() filter", async () => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
    const supa = mockSupabaseAdmin({
      trip_bookings: [{ data: [], error: null, count: 0 }],
    });
    const { GET } = await importRoute();

    const res = await GET(
      new NextRequest(
        "http://localhost/api/trip-bookings?search=" + encodeURIComponent("Ravi,id.gt.0"),
      ),
    );

    expect(res.status).toBe(200);
    const builder = supa.from.mock.results.at(-1)!.value as { or: { mock: { calls: unknown[][] } } };
    expect(builder.or.mock.calls[0][0]).toBe(
      ["customer_name", "customer_phone", "from_location", "to_location"]
        .map((column) => `${column}.ilike."%Ravi,id.gt.0%"`)
        .join(","),
    );
  });
});

describe("GET /api/trip-bookings — one booking", () => {
  it("narrows the list to the id asked for, and refuses one that isn't an id", async () => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
    const supa = mockSupabaseAdmin({ trip_bookings: [{ data: [], error: null, count: 0 }] });
    const { GET } = await importRoute();

    expect((await GET(new NextRequest("http://localhost/api/trip-bookings?id=40"))).status).toBe(200);
    const builder = supa.from.mock.results.at(-1)!.value as { eq: { mock: { calls: unknown[][] } } };
    expect(builder.eq.mock.calls).toContainEqual(["id", 40]);
    expect((await GET(new NextRequest("http://localhost/api/trip-bookings?id=1.5"))).status).toBe(400);
  });
});

describe("a vehicle that already has a trip on those days", () => {
  const CLASH = {
    id: 7, status: "confirmed", customer_name: "Anitha Rao", from_location: "Kukatpally", to_location: "Tirupati",
    start_date: "2026-07-01", end_date: "2026-07-03", vehicles: { vehicle_number: "TS08UA7733" }, drivers: { name: "Ravi" },
  };
  const STORED = { id: 9, status: "confirmed", vehicle_type: "CAR", start_date: "2026-07-01", end_date: null, vehicle_id: 5, driver_id: null };
  const VEHICLE = { vehicles: [{ data: { id: 5 }, error: null }] };

  beforeEach(() => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
  });

  /** Sends the request; `responses` answer the trip_bookings queries in order. */
  async function send(method: "POST" | "PUT", body: unknown, responses: { data: unknown; error?: unknown }[]) {
    const supabase = mockSupabaseAdmin({ trip_bookings: responses.map((r) => ({ error: null, ...r })), ...VEHICLE });
    const route = await importRoute();
    const res = await route[method](jsonRequest("http://localhost/api/trip-bookings", method, body));
    return { res, json: await res.json(), supabase };
  }
  const query = (supabase: ReturnType<typeof mockSupabaseAdmin>, n: number) => supabase.from.mock.results.filter((_, i) => supabase.from.mock.calls[i][0] === "trip_bookings")[n].value;

  it("is not booked again: 409 with the trips in the way, and nothing is saved", async () => {
    const { res, json, supabase } = await send("POST", { ...VALID_BOOKING, vehicle_id: 5 }, [{ data: [CLASH] }]);
    expect(res.status).toBe(409);
    expect(json).toMatchObject({ success: false, code: "VEHICLE_ALREADY_BOOKED", clashes: [CLASH] });
    expect(json.error).toBe("TS08UA7733 already has a trip on these days: Kukatpally to Tirupati, 1 Jul 2026 to 3 Jul 2026");
    expect(supabase.callCount("trip_bookings")).toBe(1);
  });

  it("is booked again when the person says so", async () => {
    const { res, supabase } = await send("POST", { ...VALID_BOOKING, vehicle_id: 5, allow_double_booking: true }, [{ data: [CLASH] }, { data: { id: 10 } }]);
    expect(res.status).toBe(201);
    expect(query(supabase, 1).insert.mock.calls[0][0][0]).not.toHaveProperty("allow_double_booking");
  });

  it.each(["true", 1, {}])("takes only true as a yes, not %j", async (allow) => {
    const { res } = await send("POST", { ...VALID_BOOKING, vehicle_id: 5, allow_double_booking: allow }, [{ data: [CLASH] }, { data: { id: 10 } }]);
    expect(res.status).toBe(409);
  });

  it("leaves out cancelled trips and compares whole days, the last one included", async () => {
    const { supabase } = await send("POST", { ...VALID_BOOKING, vehicle_id: 5, end_date: "2026-07-04" }, [{ data: [] }, { data: { id: 10 } }]);
    const q = query(supabase, 0);
    expect(q.eq).toHaveBeenCalledWith("vehicle_id", 5);
    expect(q.neq.mock.calls).toEqual([["status", "cancelled"]]);
    expect(q.lte).toHaveBeenCalledWith("start_date", "2026-07-04");
    expect(q.or).toHaveBeenCalledWith("end_date.gte.2026-07-01,start_date.gte.2026-07-01");
  });

  it("is not asked about when no vehicle is chosen", async () => {
    const { res, supabase } = await send("POST", VALID_BOOKING, [{ data: { id: 10 } }]);
    expect(res.status).toBe(201);
    expect(supabase.callCount("trip_bookings")).toBe(1);
  });

  it("answers 500 and saves nothing when the check itself fails", async () => {
    const { res, supabase } = await send("POST", { ...VALID_BOOKING, vehicle_id: 5 }, [{ data: null, error: { message: "down" } }]);
    expect(res.status).toBe(500);
    expect(supabase.callCount("trip_bookings")).toBe(1);
  });

  it.each([
    ["the vehicle", { vehicle_id: 5 }, { ...STORED, vehicle_id: 4 }],
    ["the first day", { start_date: "2026-07-02", end_date: "2026-07-02" }, STORED],
    ["only the last day", { end_date: "2026-07-05" }, STORED],
  ])("is checked when an edit changes %s, leaving out the booking itself", async (_what, change, stored) => {
    const { res, supabase } = await send("PUT", { id: 9, ...change }, [{ data: stored }, { data: [CLASH] }]);
    expect(res.status).toBe(409);
    expect(query(supabase, 1).neq.mock.calls).toContainEqual(["id", 9]);
  });

  it("is edited anyway when the person says so", async () => {
    const { res } = await send("PUT", { id: 9, end_date: "2026-07-05", allow_double_booking: true }, [{ data: STORED }, { data: [CLASH] }, { data: { id: 9 } }]);
    expect(res.status).toBe(200);
  });

  it.each([
    ["a phone number, with the same vehicle and days sent back", { customer_phone: "9000000001", vehicle_id: 5, start_date: "2026-07-01", end_date: null }, STORED],
    ["the vehicle to none", { vehicle_id: null }, STORED],
    ["the booking to cancelled", { status: "cancelled" }, STORED],
    ["the days of a finished trip", { end_date: "2026-07-02" }, { ...STORED, status: "completed" }],
  ])("is not asked about when an edit changes %s", async (_what, change, stored) => {
    const { res, supabase } = await send("PUT", { id: 9, ...change }, [{ data: stored }, { data: { id: 9 } }]);
    expect(res.status).toBe(200);
    expect(supabase.callCount("trip_bookings")).toBe(2);
  });
});

describe("a driver who already has a trip on those days", () => {
  const trip = (id: number, vehicle_id: number | null, driver_id: number | null) => ({
    id, status: "confirmed", customer_name: "Anitha Rao", from_location: "Kukatpally", to_location: "Tirupati", start_date: "2026-07-01", end_date: "2026-07-03",
    vehicle_id, driver_id, vehicles: vehicle_id ? { vehicle_number: "TS08UA7733" } : null, drivers: driver_id ? { name: "Ravi Teja" } : null,
  });
  const STORED = { id: 9, status: "confirmed", vehicle_type: "CAR", start_date: "2026-07-01", end_date: null, vehicle_id: 5, driver_id: 3 };
  const BOTH = { ...VALID_BOOKING, vehicle_id: 5, driver_id: 3 };
  const BY_DRIVER = { ...VALID_BOOKING, driver_id: 3 };

  beforeEach(() => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
  });

  async function send(method: "POST" | "PUT", body: unknown, responses: { data: unknown }[]) {
    const supabase = mockSupabaseAdmin({
      trip_bookings: responses.map((r) => ({ error: null, ...r })),
      vehicles: [{ data: { id: 5 }, error: null }],
      drivers: [{ data: { id: 3, is_active: true }, error: null }],
    });
    const route = await importRoute();
    const res = await route[method](jsonRequest("http://localhost/api/trip-bookings", method, body));
    const queries = supabase.from.mock.results.filter((_, i) => supabase.from.mock.calls[i][0] === "trip_bookings").map((r) => r.value);
    return { res, json: await res.json(), queries };
  }
  const seen = (...pairs: [number, string][]) => ({ allow_double_booking: true, seen_clashes: pairs.map(([id, busy]) => ({ id, busy })) });

  it("is asked about, with a code of its own, and nothing is saved", async () => {
    const { res, json, queries } = await send("POST", BY_DRIVER, [{ data: [trip(7, 4, 3)] }]);
    expect(res.status).toBe(409);
    expect(json).toMatchObject({ code: "DRIVER_ALREADY_BOOKED", clashes: [{ id: 7, busy: "driver" }] });
    expect(json.error).toBe("Ravi Teja already has a trip on these days: Kukatpally to Tirupati, 1 Jul 2026 to 3 Jul 2026");
    expect(queries).toHaveLength(1);
    expect(queries[0].eq).toHaveBeenCalledWith("driver_id", 3);
    expect(queries[0].neq.mock.calls).toEqual([["status", "cancelled"]]);
    expect(queries[0].lte).toHaveBeenCalledWith("start_date", "2026-07-01");
  });

  it("keeps the vehicle's code when only the vehicle is busy", async () => {
    const { json } = await send("POST", BOTH, [{ data: [trip(7, 5, 4)] }]);
    expect(json).toMatchObject({ code: "VEHICLE_ALREADY_BOOKED", clashes: [{ id: 7, busy: "vehicle" }] });
  });

  it("is asked about together with the vehicle, a shared trip once", async () => {
    const { json, queries } = await send("POST", BOTH, [{ data: [trip(7, 5, 3)] }]);
    expect(json.code).toBe("VEHICLE_ALREADY_BOOKED");
    expect(json.clashes).toHaveLength(1);
    expect(json.clashes[0]).toMatchObject({ id: 7, busy: "both" });
    expect(queries).toHaveLength(1);
    expect(queries[0].or).toHaveBeenCalledWith("vehicle_id.eq.5,driver_id.eq.3");
  });

  it("names both when each is on its own trip", async () => {
    const { json } = await send("POST", BOTH, [{ data: [trip(7, 5, null), { ...trip(8, 6, 3), to_location: "Warangal", end_date: null }] }]);
    expect(json.clashes.map((c: { id: number; busy: string }) => [c.id, c.busy])).toEqual([[7, "vehicle"], [8, "driver"]]);
    expect(json.error).toBe("TS08UA7733 already has a trip on these days: Kukatpally to Tirupati, 1 Jul 2026 to 3 Jul 2026. Ravi Teja already has a trip on these days: Kukatpally to Warangal, 1 Jul 2026");
  });

  it("is booked twice once the person has seen the trips, and the log keeps their ids", async () => {
    const { res, queries } = await send("POST", { ...BOTH, ...seen([7, "vehicle"], [8, "driver"]) }, [{ data: [trip(7, 5, null), trip(8, 6, 3)] }, { data: { id: 10 } }]);
    expect(res.status).toBe(201);
    expect(queries[1].insert.mock.calls[0][0][0]).not.toHaveProperty("seen_clashes");
    await vi.waitFor(() => expect(logActivity).toHaveBeenLastCalledWith(expect.objectContaining({ details: expect.objectContaining({ double_booked_with: [7, 8] }) })));
  });

  it.each([
    ["a trip that wasn't shown", seen([7, "vehicle"])],
    ["a trip shown only for the vehicle that now has the driver too", seen([7, "vehicle"], [8, "vehicle"])],
    ["an empty list", { allow_double_booking: true, seen_clashes: [] }],
    ["a list that isn't one", { allow_double_booking: true, seen_clashes: "7,8" }],
    ["a list with nothing in it to read", { allow_double_booking: true, seen_clashes: [null, 7] }],
    ["a yes from a client that knows only vehicles", { allow_double_booking: true }],
    ["the list without a yes", { seen_clashes: [{ id: 7, busy: "vehicle" }, { id: 8, busy: "driver" }] }],
  ])("is asked about again after %s", async (_what, answer) => {
    const { res, json } = await send("POST", { ...BOTH, ...answer }, [{ data: [trip(7, 5, null), trip(8, 6, 3)] }]);
    expect(res.status).toBe(409);
    expect(json.clashes).toHaveLength(2);
  });

  it("is checked when only the driver changes, leaving out the vehicle and the booking itself", async () => {
    const { res, json, queries } = await send("PUT", { id: 9, driver_id: 3 }, [{ data: { ...STORED, driver_id: null } }, { data: [trip(7, 4, 3)] }]);
    expect(res.status).toBe(409);
    expect(json.code).toBe("DRIVER_ALREADY_BOOKED");
    expect(queries[1].eq).toHaveBeenCalledWith("driver_id", 3);
    expect(queries[1].eq).not.toHaveBeenCalledWith("vehicle_id", 5);
    expect(queries[1].neq.mock.calls).toContainEqual(["id", 9]);
  });

  it("is checked with the vehicle when the days change", async () => {
    const { queries } = await send("PUT", { id: 9, end_date: "2026-07-05" }, [{ data: STORED }, { data: [trip(7, 5, 3)] }]);
    expect(queries[1].or).toHaveBeenCalledWith("vehicle_id.eq.5,driver_id.eq.3");
  });

  it("is assigned anyway, and the log keeps the trip", async () => {
    const { res } = await send("PUT", { id: 9, driver_id: 3, ...seen([7, "driver"]) }, [{ data: { ...STORED, driver_id: null } }, { data: [trip(7, 4, 3)] }, { data: { id: 9 } }]);
    expect(res.status).toBe(200);
    await vi.waitFor(() => expect(logActivity).toHaveBeenLastCalledWith(expect.objectContaining({ details: expect.objectContaining({ driver_id: 3, double_booked_with: [7] }) })));
  });

  it.each([
    ["a phone number, with the same driver sent back", { customer_phone: "9000000001", driver_id: 3, vehicle_id: 5 }, STORED],
    ["the driver to none", { driver_id: null }, STORED],
    ["the driver of a finished trip", { driver_id: 3 }, { ...STORED, status: "completed", driver_id: 4 }],
  ])("is not asked about when an edit changes %s", async (_what, change, stored) => {
    const { res, queries } = await send("PUT", { id: 9, ...change }, [{ data: stored }, { data: { id: 9 } }]);
    expect(res.status).toBe(200);
    expect(queries).toHaveLength(2);
  });
});

describe("GET /api/trip-bookings for the desktop list", () => {
  it("keeps trips with any day in the range, and refuses a date that is not one", async () => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
    const supa = mockSupabaseAdmin({ trip_bookings: [{ data: [], error: null, count: 0 }] });
    const { GET } = await importRoute();

    expect((await GET(new NextRequest("http://localhost/api/trip-bookings?days_from=2026-12-01&days_to=2026-12-31"))).status).toBe(200);
    const list = supa.from.mock.results[0].value;
    expect(list.lte.mock.calls).toContainEqual(["start_date", "2026-12-31"]);
    expect(list.or.mock.calls[0][0]).toBe("end_date.gte.2026-12-01,and(end_date.is.null,start_date.gte.2026-12-01)");
    expect((await GET(new NextRequest("http://localhost/api/trip-bookings?days_from=2026-02-30"))).status).toBe(400);
  });

  it("adds up every completed trip in the list when asked", async () => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      trip_bookings: [
        { data: [], error: null, count: 0 },
        { data: [{ total_cost: 4000, amount_received: 9000 }, { total_cost: 700.5, amount_received: null }], error: null },
      ],
    });
    const { GET } = await importRoute();

    const { data } = await (await GET(new NextRequest("http://localhost/api/trip-bookings?include_stats=false&include_list_totals=true"))).json();

    expect(data.list_totals).toEqual({ received: 9000, cost: 4700.5, profit: 4299.5 });
  });
});
