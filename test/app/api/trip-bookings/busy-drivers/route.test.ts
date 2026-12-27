import { beforeEach, describe, expect, it } from "vitest";
import { mockSupabaseAdmin } from "@test/supabaseMock";
import { requireStrictAdminAuth } from "@test/authMock";
import { ADMIN_USER, forbiddenError } from "@test/fixtures";

const get = async (query: string) => {
  const { GET } = await import("@/app/api/trip-bookings/busy-drivers/route");
  return GET(new Request(`http://localhost/api/trip-bookings/busy-drivers${query}`));
};

const trip = (id: number, driver_id: number, start_date: string, end_date: string | null = null) => ({
  id,
  driver_id,
  start_date,
  end_date,
  from_location: "Kukatpally",
  to_location: "Shamshabad",
  customer_name: "Infosys",
  status: "confirmed",
});

beforeEach(() => {
  requireStrictAdminAuth.mockReset();
  requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
});

describe("GET /api/trip-bookings/busy-drivers", () => {
  it("is for admins only", async () => {
    requireStrictAdminAuth.mockRejectedValue(forbiddenError());
    mockSupabaseAdmin({});
    expect((await get("?start_date=2026-12-20")).status).toBe(403);
  });

  it.each(["", "?start_date=2026-02-30", "?start_date=2026-12-20&end_date=soon", "?start_date=2026-12-20&end_date=2026-12-19", "?start_date=2026-12-20&except_id=1.5", "?start_date=2026-12-20&except_id="])(
    "refuses %j",
    async (query) => {
      const db = mockSupabaseAdmin({});
      expect((await get(query)).status).toBe(400);
      expect(db.callCount("trip_bookings")).toBe(0);
    },
  );

  it("names each driver once, with the first of their trips and nothing about the customer", async () => {
    mockSupabaseAdmin({ trip_bookings: [{ data: [trip(4, 9, "2026-12-19", "2026-12-20"), trip(5, 9, "2026-12-20"), trip(6, 2, "2026-12-20")], error: null }] });
    const res = await get("?start_date=2026-12-20&except_id=7");
    expect((await res.json()).data).toEqual({
      busy: [
        { driver_id: 9, trip: { id: 4, from_location: "Kukatpally", to_location: "Shamshabad", start_date: "2026-12-19", end_date: "2026-12-20" } },
        { driver_id: 2, trip: { id: 6, from_location: "Kukatpally", to_location: "Shamshabad", start_date: "2026-12-20", end_date: null } },
      ],
    });
  });

  it("asks for the same days as a vehicle clash: cancelled trips and this one left out", async () => {
    const db = mockSupabaseAdmin({ trip_bookings: [{ data: [], error: null }] });
    await get("?start_date=2026-12-20&end_date=2026-12-22&except_id=7");
    const query = db.from.mock.results[0].value;
    expect(query.neq).toHaveBeenCalledWith("status", "cancelled");
    expect(query.neq).toHaveBeenCalledWith("id", 7);
    expect(query.lte).toHaveBeenCalledWith("start_date", "2026-12-22");
    expect(query.or).toHaveBeenCalledWith("end_date.gte.2026-12-20,start_date.gte.2026-12-20");
  });

  it("answers 500 when the trips can't be read", async () => {
    mockSupabaseAdmin({ trip_bookings: [{ data: null, error: { message: "boom" } }] });
    expect((await get("?start_date=2026-12-20")).status).toBe(500);
  });
});
