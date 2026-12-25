import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { mockSupabaseAdmin } from "@test/supabaseMock";
import "@test/activityLogMock";
import "@test/notificationsMock";

// The real role checks, not the shared mocks: a signed-in driver must be
// refused by the server itself, whatever the screens hide.
const getUser = vi.fn();
vi.mock("@/utils/supabase/server", () => ({ createClient: async () => ({ auth: { getUser } }) }));
vi.mock("@/lib/auth", async (original) => await original());

const signInAs = (role: string) =>
  getUser.mockResolvedValue({ data: { user: { id: "u1", email: "u@example.test", app_metadata: { role } } }, error: null });

const routes: [string, string, () => Promise<{ GET: (req: NextRequest) => Promise<Response> }>][] = [
  ["trip-bookings", "trip_bookings", () => import("@/app/api/trip-bookings/route")],
  ["external-trips", "external_trips", () => import("@/app/api/external-trips/route")],
  ["repair-records", "repair_records", () => import("@/app/api/repair-records/route")],
  ["technicians", "technicians", () => import("@/app/api/technicians/route")],
  ["vendors", "vendors", () => import("@/app/api/vendors/route")],
  ["vehicle-owners", "entities", () => import("@/app/api/vehicle-owners/route")],
  ["part-options", "part_options", () => import("@/app/api/part-options/route")],
  ["repair-issues", "repair_issue_options", () => import("@/app/api/repair-issues/route")],
  ["specializations", "specialization_options", () => import("@/app/api/specializations/route")],
];

beforeEach(() => vi.clearAllMocks());

describe.each(routes)("GET /api/%s", (path, table, load) => {
  const get = async () => (await load()).GET(new NextRequest(`http://localhost/api/${path}?include_summary=false`));

  it("refuses a driver before reading anything", async () => {
    signInAs("driver");
    const supa = mockSupabaseAdmin({});
    expect((await get()).status).toBe(403);
    expect(supa.from).not.toHaveBeenCalled();
  });

  it.each(["staff", "admin", "superadmin"])("still answers %s", async (role) => {
    signInAs(role);
    mockSupabaseAdmin({ [table]: [{ data: [], error: null, count: 0 }] });
    expect((await get()).status).toBe(200);
  });
});

/** The signed-in login is driver 7's. */
const ME = { data: { driver_id: 7, drivers: { id: 7, name: "Ravi Kumar", is_active: true } }, error: null };
/** Logins that must see nothing about any driver. */
const NOBODY: [string, object][] = [
  ["a login not linked to a driver", { data: null, error: null }],
  ["a driver marked not active", { data: { driver_id: 7, drivers: { id: 7, name: "Ravi Kumar", is_active: false } }, error: null }],
  ["any driver before sql/57 is applied", { data: null, error: { code: "PGRST205" } }],
];

describe("what a driver does see is cut to what their screens show", () => {
  type Spy = { mock: { calls: unknown[][] } };
  /** The nth query built, to read what was asked of the database. */
  const query = (supa: ReturnType<typeof mockSupabaseAdmin>, n = 0) => supa.from.mock.results[n].value as Record<string, Spy>;

  it("drivers: only themselves, picker fields only, and no search by licence number", async () => {
    signInAs("driver");
    const supa = mockSupabaseAdmin({ driver_logins: ME, drivers: [{ data: [], error: null, count: 0 }] });
    const { GET } = await import("@/app/api/drivers/route");
    expect((await GET(new NextRequest("http://localhost/api/drivers?include_inactive=true&search=TS0"))).status).toBe(200);
    expect(query(supa, 1).select.mock.calls[0][0]).toBe("id, name, phone, place, is_active");
    expect(query(supa, 1).eq.mock.calls).toEqual([["id", 7], ["is_active", true]]);
    expect(query(supa, 1).or.mock.calls[0][0]).not.toContain("dl_number");
  });

  it.each(NOBODY)("drivers: nobody for %s", async (_who, driver_logins) => {
    signInAs("driver");
    const supa = mockSupabaseAdmin({ driver_logins });
    const { GET } = await import("@/app/api/drivers/route");
    expect((await (await GET(new NextRequest("http://localhost/api/drivers"))).json()).data).toEqual({ data: [], total: 0 });
    expect(supa.callCount("drivers")).toBe(0);
  });

  describe("attendance", () => {
    const tables = (driver_logins: object) => ({
      driver_logins,
      drivers: { data: [], error: null },
      driver_attendance: { data: [], error: null },
      driver_shift_counts: { data: [], error: null },
      driver_pay_types: { data: [], error: null },
    });
    const read = async (role: string, search: string, driver_logins: object = ME) => {
      signInAs(role);
      const supa = mockSupabaseAdmin(tables(driver_logins));
      const { GET } = await import("@/app/api/driver-attendance/route");
      expect((await GET(new NextRequest(`http://localhost/api/driver-attendance${search}`))).status).toBe(200);
      const eq = (table: string) => supa.from.mock.calls.flatMap(([t], i) => (t === table ? query(supa, i).eq.mock.calls : []));
      return { drivers: eq("drivers"), marks: eq("driver_attendance") };
    };

    it.each(["?month=2026-06", "?date=2026-06-15", "", "?month=2026-06&driver_id=9"])("%s: a driver's own row only", async (search) => {
      expect(await read("driver", search)).toEqual({ drivers: [["id", 7]], marks: [["driver_id", 7]] });
    });

    it.each(NOBODY)("nobody's for %s", async (_who, driver_logins) => {
      for (const search of ["?month=2026-06", "?date=2026-06-15"])
        expect(await read("driver", search, driver_logins)).toEqual({ drivers: [["id", 0]], marks: [["driver_id", 0]] });
    });

    it("everyone's for the office", async () => {
      for (const role of ["staff", "admin"]) expect(await read(role, "?month=2026-06")).toEqual({ drivers: [], marks: [] });
    });

    it("shift history: their own, and 403 on another driver's", async () => {
      signInAs("driver");
      mockSupabaseAdmin({ driver_logins: ME, driver_shift_counts: { data: [], error: null } });
      const { GET } = await import("@/app/api/driver-attendance/shift-counts/[driverId]/route");
      const get = async (driverId: string) => (await GET(new NextRequest("http://localhost/x"), { params: Promise.resolve({ driverId }) })).status;
      expect(await get("7")).toBe(200);
      expect(await get("8")).toBe(403);
    });
  });

  it("drivers: the office still searches by licence number and sees people who left", async () => {
    signInAs("staff");
    const supa = mockSupabaseAdmin({ drivers: [{ data: [], error: null, count: 0 }] });
    const { GET } = await import("@/app/api/drivers/route");
    await GET(new NextRequest("http://localhost/api/drivers?include_inactive=true&search=TS0"));
    expect(query(supa).select.mock.calls[0][0]).toBe("*");
    expect(query(supa).eq.mock.calls).toHaveLength(0);
    expect(query(supa).or.mock.calls[0][0]).toContain("dl_number");
  });

  it("vehicles: no owner, papers or document paths", async () => {
    signInAs("driver");
    const supa = mockSupabaseAdmin(
      { vehicles: [{ data: [{ id: 1, vehicle_number: "KA01AB1234" }], error: null, count: 1 }] },
      { get_vehicles_summary: [{ data: [], error: null }] },
    );
    const { GET } = await import("@/app/api/vehicles/route");
    const body = await (await GET(new NextRequest("http://localhost/api/vehicles"))).json();
    const columns = String(query(supa).select.mock.calls[0][0]);
    expect(columns).toContain("vehicle_number");
    expect(columns).not.toMatch(/\*|owner|insurance|fc_|path|created_by/);
    expect(body.data.data).toEqual([{ id: 1, vehicle_number: "KA01AB1234" }]);
  });

  it.each(["ownerType=OWN", "ownerName=Acme", "fcStatus=expired", "insuranceStatus=expired", "papers=due"])(
    "vehicles: refuses the filter %s, which would tell what the columns hide",
    async (filter) => {
      signInAs("driver");
      const supa = mockSupabaseAdmin({});
      const { GET } = await import("@/app/api/vehicles/route");
      expect((await GET(new NextRequest(`http://localhost/api/vehicles?${filter}`))).status).toBe(403);
      expect(supa.from).not.toHaveBeenCalled();
    },
  );

  const fills = [
    { id: 1, driver_name: "Suresh", created_by: "office", verified_by: "boss@example.test" },
    { id: 2, driver_name: "Ravi Kumar", created_by: "u1", verified_by: "u@example.test" },
    { id: 3, driver_name: "ravi  kumar", created_by: "office", verified_by: "boss@example.test" },
  ];
  const readFills = async () => {
    mockSupabaseAdmin({ driver_logins: ME, diesel_records: [{ data: fills, error: null, count: 3 }] });
    const { GET } = await import("@/app/api/diesel-records/route");
    return (await (await GET(new NextRequest("http://localhost/api/diesel-records"))).json()).data.data;
  };

  it("diesel: nobody else's name, id or email address", async () => {
    signInAs("driver");
    expect(await readFills()).toEqual([
      { id: 1, driver_name: "Another driver", created_by: null, verified_by: null },
      fills[1],
      { ...fills[2], created_by: null, verified_by: null },
    ]);
  });

  const addFill = async (supa: ReturnType<typeof mockSupabaseAdmin>) => {
    const { POST } = await import("@/app/api/diesel-records/route");
    const body = { vehicle_id: 1, driver_name: "Suresh", fill_type: "full", fuel_litres: 40, current_odo: 1000 };
    const res = await POST(new NextRequest("http://localhost/api/diesel-records", { method: "POST", body: JSON.stringify(body) }));
    const inserts = supa.from.mock.results.flatMap((r) => (r.value as Record<string, Spy>).insert.mock.calls.flat(2)) as { driver_name?: string }[];
    return { status: res.status, body: await res.json(), saved: inserts.find((row) => row.driver_name)?.driver_name };
  };

  it("diesel: a driver's fill is saved under their own name, whatever name is sent", async () => {
    signInAs("driver");
    const supa = mockSupabaseAdmin({
      driver_logins: ME,
      vehicles: { data: { id: 1, vehicle_number: "KA01AB1234", expected_kml: null, tank_capacity: null }, error: null },
      diesel_records: [{ data: null, error: null }, { data: { id: 5 }, error: null }],
      activity_log: { data: null, error: null },
    });
    expect(await addFill(supa)).toMatchObject({ status: 201, saved: "Ravi Kumar" });
  });

  it.each(NOBODY)("diesel: %s can't add a fill", async (_who, driver_logins) => {
    signInAs("driver");
    expect(await addFill(mockSupabaseAdmin({ driver_logins }))).toMatchObject({ status: 403, body: { code: "DRIVER_NOT_LINKED" }, saved: undefined });
  });

  it("diesel: the office still sees who entered and checked a fill", async () => {
    signInAs("staff");
    expect(await readFills()).toEqual(fills);
  });

  it("attachments: refused before the request is even read", async () => {
    signInAs("driver");
    const supa = mockSupabaseAdmin({});
    const { GET, POST, DELETE } = await import("@/app/api/attachments/route");
    const view = await import("@/app/api/attachments/view/route");
    const url = "http://localhost/api/attachments";
    expect((await GET(new NextRequest(url))).status).toBe(403);
    expect((await POST(new NextRequest(url, { method: "POST", body: "x" }))).status).toBe(403);
    expect((await DELETE(new NextRequest(`${url}?id=1`, { method: "DELETE" }))).status).toBe(403);
    expect((await view.GET(new NextRequest(`${url}/view?id=1`))).status).toBe(403);
    expect(supa.from).not.toHaveBeenCalled();
  });
});
