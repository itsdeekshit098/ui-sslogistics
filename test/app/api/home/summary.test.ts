import { describe, it, expect, beforeEach, vi } from "vitest";
import { mockSupabaseAdmin } from "@test/supabaseMock";
import { requireUserAuth } from "@test/authMock";
import { ADMIN_USER, DRIVER_USER, STAFF_USER } from "@test/fixtures";
import { attendanceCounts, monthBounds, sumLitres, vehicleCounts } from "@/app/api/home/summary/home-summary.utils";

const loadDay = vi.fn();
vi.mock("@/app/api/driver-attendance/driver-attendance.data", () => ({ loadDay: (...a: unknown[]) => loadDay(...a) }));
vi.mock("@/utils/expiryStatus", async (orig) => ({
  ...(await orig<typeof import("@/utils/expiryStatus")>()),
  getStatusDates: () => ({ today: "2026-12-08", cutoff: "2027-01-07" }),
}));

async function importRoute() {
  return await import("@/app/api/home/summary/route");
}

const TABLES = {
  diesel_records: [{ data: [{ fuel_litres: 40.1 }, { fuel_litres: "20.2" }], error: null }],
  trip_bookings: [
    { data: null, error: null, count: 3 }, // on the road
    { data: null, error: null, count: 2 }, // to close
    {
      // no driver: counted, with the soonest one
      data: [
        { id: 7, customer_name: "Infosys", from_location: "Bengaluru", to_location: "Mysuru", start_date: "2026-12-09", end_date: null, vehicles: null, drivers: null },
      ],
      error: null,
      count: 1,
    },
    {
      data: [
        {
          id: 7,
          customer_name: "Infosys",
          from_location: "Bengaluru",
          to_location: "Mysuru",
          start_date: "2026-12-09",
          end_date: null,
          vehicles: { vehicle_number: "KA01AB1234" },
          drivers: null,
        },
      ],
      error: null,
    },
  ],
  vehicles: [
    {
      data: [
        { status: "Active", insurance_end_date: "2026-12-01", fc_end_date: "2026-12-20" },
        { status: "Idle", insurance_end_date: "2027-06-01", fc_end_date: null },
      ],
      error: null,
    },
  ],
  loans: [{ data: [{ id: 1, emi_amount: 1000 }], error: null }],
  loan_balances: [{ data: [{ loan_id: 1, outstanding: 50000, overdue_count: 2, overdue_amount: 2000, next_due_date: "2026-12-15" }], error: null }],
  fundings: [{ data: [], error: null, count: 0 }],
  funding_balances: [{ data: [], error: null }],
  client_balances: [{ data: [{ outstanding: 1500.5 }, { outstanding: -200 }, { outstanding: 0 }], error: null }],
};

beforeEach(() => {
  requireUserAuth.mockReset();
  loadDay.mockReset();
  loadDay.mockResolvedValue({
    drivers: [
      { is_active: true, pay_type: "MONTHLY", shifts: ["A"], status: null },
      { is_active: true, pay_type: "MONTHLY", shifts: [], status: "LEAVE" },
      { is_active: true, pay_type: "MONTHLY", shifts: [], status: null },
      { is_active: true, pay_type: "PER_TRIP", shifts: [], status: null },
    ],
  });
});

describe("GET /api/home/summary", () => {
  it("answers 401 when signed out", async () => {
    requireUserAuth.mockRejectedValue(new Error("UNAUTHORIZED: no session"));
    mockSupabaseAdmin(TABLES);
    const { GET } = await importRoute();
    const res = await GET();
    expect(res.status).toBe(401);
  });

  it("gives an admin every figure, the money block and what's coming up", async () => {
    requireUserAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin(TABLES);
    const { GET } = await importRoute();
    const body = await (await GET()).json();
    expect(body.success).toBe(true);
    expect(body.data).toEqual({
      today: "2026-12-08",
      today_stats: {
        trips_on_road: 3,
        drivers_marked: 2,
        drivers_to_mark: 3,
        vehicles_active: 1,
        vehicles_total: 2,
        // One vehicle has both papers due: it counts once.
        vehicles_papers_due: 1,
        diesel_litres_month: 60.3,
      },
      needs_you: {
        trips_to_close: 2,
        drivers_unmarked: 1,
        bookings_without_driver: 1,
        documents_expiring: 1,
        documents_expired: 1,
        emis_overdue: 2,
      },
      money: {
        clients_owe: 1500.5,
        clients_with_dues: 1,
        loans_outstanding: 50000,
        emis_overdue_amount: 2000,
        emis_due_this_month: 1,
      },
      coming_up: [
        {
          id: 7,
          customer_name: "Infosys",
          from_location: "Bengaluru",
          to_location: "Mysuru",
          start_date: "2026-12-09",
          end_date: null,
          vehicle_number: "KA01AB1234",
          driver_name: null,
        },
      ],
      next_without_driver: {
        id: 7,
        customer_name: "Infosys",
        from_location: "Bengaluru",
        to_location: "Mysuru",
        start_date: "2026-12-09",
        end_date: null,
        vehicle_number: null,
        driver_name: null,
      },
    });
    expect(loadDay).toHaveBeenCalledWith(ADMIN_USER, "2026-12-08");
  });

  it("gives staff operations but no money and no attendance to mark", async () => {
    requireUserAuth.mockResolvedValue(STAFF_USER);
    const db = mockSupabaseAdmin(TABLES);
    const { GET } = await importRoute();
    const { data } = await (await GET()).json();
    expect(data.money).toBeNull();
    expect(data.today_stats.drivers_to_mark).toBeNull();
    expect(data.needs_you.drivers_unmarked).toBeNull();
    expect(data.needs_you.emis_overdue).toBeNull();
    expect(data.today_stats.trips_on_road).toBe(3);
    expect(data.coming_up).toHaveLength(1);
    expect(loadDay).not.toHaveBeenCalled();
    expect(db.callCount("loans")).toBe(0);
    expect(db.callCount("client_balances")).toBe(0);
  });

  it("still counts insurance and FC before sql/56 is applied", async () => {
    requireUserAuth.mockResolvedValue(STAFF_USER);
    const missing = { data: null, error: { code: "42703", message: "column vehicles.permit_end_date does not exist" } };
    const db = mockSupabaseAdmin({ ...TABLES, vehicles: [missing, ...TABLES.vehicles] });
    const { GET } = await importRoute();
    const res = await GET();
    expect(res.status).toBe(200);
    expect((await res.json()).data.today_stats.vehicles_papers_due).toBe(1);
    expect(db.callCount("vehicles")).toBe(2);
  });

  it("gives a driver only diesel, and reads nothing about trips, vehicles or money", async () => {
    requireUserAuth.mockResolvedValue(DRIVER_USER);
    const db = mockSupabaseAdmin(TABLES);
    const { GET } = await importRoute();
    const { data } = await (await GET()).json();
    expect(data.today_stats).toEqual({
      trips_on_road: null,
      drivers_marked: null,
      drivers_to_mark: null,
      vehicles_active: null,
      vehicles_total: null,
      vehicles_papers_due: null,
      diesel_litres_month: 60.3,
    });
    expect(Object.values(data.needs_you).every((v) => v === null)).toBe(true);
    expect(data.money).toBeNull();
    expect(data.coming_up).toBeNull();
    expect(data.next_without_driver).toBeNull();
    expect(db.callCount("trip_bookings")).toBe(0);
    expect(db.callCount("vehicles")).toBe(0);
  });

  it("answers 500 without details when a query fails", async () => {
    requireUserAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({ ...TABLES, diesel_records: [{ data: null, error: { message: "boom secret" } }] });
    const { GET } = await importRoute();
    const res = await GET();
    expect(res.status).toBe(500);
    expect(JSON.stringify(await res.json())).not.toContain("secret");
  });
});

describe("home summary rules", () => {
  it("counts only active monthly drivers, marked by a shift or a status", () => {
    expect(
      attendanceCounts([
        { is_active: true, pay_type: "MONTHLY", shifts: ["A", "B"], status: null },
        { is_active: true, pay_type: "MONTHLY", shifts: [], status: "ABSENT" },
        { is_active: false, pay_type: "MONTHLY", shifts: [], status: null },
        { is_active: true, pay_type: "PER_TRIP", shifts: [], status: null },
        { is_active: true, pay_type: "MONTHLY", shifts: [], status: null },
      ]),
    ).toEqual({ toMark: 3, marked: 2 });
  });

  it("counts each paper once (expired before today, expiring within the window) and each vehicle with one once", () => {
    expect(
      vehicleCounts(
        [
          { status: "Active", insurance_end_date: "2026-12-07", fc_end_date: "2026-12-08" },
          { status: "Maintenance", insurance_end_date: "2027-01-07", fc_end_date: "2027-01-08" },
        ],
        "2026-12-08",
        "2027-01-07",
      ),
    ).toEqual({ active: 1, total: 2, expiring: 2, expired: 1, papersDue: 2 });
  });

  it("counts permit, pollution and road tax like insurance and FC, one vehicle once", () => {
    const vehicle = { status: "Active", insurance_end_date: null, fc_end_date: null };
    expect(
      vehicleCounts(
        [
          { ...vehicle, permit_end_date: "2026-12-07", pollution_end_date: "2027-01-07" },
          { ...vehicle, tax_end_date: "2027-01-08" },
        ],
        "2026-12-08",
        "2027-01-07",
      ),
    ).toEqual({ active: 2, total: 2, expiring: 1, expired: 1, papersDue: 1 });
  });

  it("adds litres without float noise", () => {
    expect(sumLitres([{ fuel_litres: 0.1 }, { fuel_litres: 0.2 }, { fuel_litres: null }])).toBe(0.3);
  });

  it("bounds the month, leap February included", () => {
    expect(monthBounds("2028-02-10")).toEqual({
      from: "2028-02-01T00:00:00+05:30",
      before: "2028-03-01T00:00:00+05:30",
    });
    expect(monthBounds("2026-12-31")).toEqual({
      from: "2026-12-01T00:00:00+05:30",
      before: "2027-01-01T00:00:00+05:30",
    });
  });
});
