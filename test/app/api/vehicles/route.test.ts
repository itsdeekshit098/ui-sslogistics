import { describe, it, expect, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { mockSupabaseAdmin } from "@test/supabaseMock";
import {
  requireUserAuth,
  requireAdminAuth,
  requireStrictAdminAuth,
} from "@test/authMock";
import { logActivity } from "@test/activityLogMock";
import { notifyRoles } from "@test/notificationsMock";
import { ADMIN_USER, forbiddenError } from "@test/fixtures";

async function importRoute() {
  return await import("@/app/api/vehicles/route");
}

function jsonRequest(url: string, method: string, body?: unknown) {
  return new NextRequest(url, {
    method,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
}

const MINIMAL_CAR = { vehicle_number: "KA01AB1234", vehicle_type: "CAR", seating_capacity: 4 };

beforeEach(() => {
  requireUserAuth.mockReset();
  requireAdminAuth.mockReset();
  requireStrictAdminAuth.mockReset();
  logActivity.mockReset();
  notifyRoles.mockReset();
});

describe("GET /api/vehicles", () => {
  it("rejects when requireUserAuth fails", async () => {
    requireUserAuth.mockRejectedValue(forbiddenError());
    mockSupabaseAdmin({});
    const { GET } = await importRoute();

    const res = await GET(new NextRequest("http://localhost/api/vehicles"));

    expect(res.status).toBe(403);
  });

  it("lists vehicles with zeroed stats when the summary RPC fails, rather than 500ing the whole list", async () => {
    requireUserAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin(
      { vehicles: [{ data: [{ id: 1, vehicle_number: "KA01AB1234" }], error: null, count: 1 }] },
      { get_vehicles_summary: [{ data: null, error: { message: "not applied yet" } }] },
    );
    const { GET } = await importRoute();

    const res = await GET(new NextRequest("http://localhost/api/vehicles"));
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.data.stats).toEqual({ total: 0, active: 0, maintenance: 0, idle: 0 });
  });

  it("populates stats from the summary RPC when it succeeds", async () => {
    requireUserAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin(
      { vehicles: [{ data: [], error: null, count: 0 }] },
      {
        get_vehicles_summary: [
          { data: [{ total_count: 10, active_count: 8, maintenance_count: 1, idle_count: 1 }], error: null },
        ],
      },
    );
    const { GET } = await importRoute();

    const res = await GET(new NextRequest("http://localhost/api/vehicles"));
    const body = await res.json();

    expect(body.data.stats).toEqual({ total: 10, active: 8, maintenance: 1, idle: 1 });
  });

  it.each(["fcStatus=expired", "papers=due"])("counts the tiles from the same vehicles as the list with %s", async (filter) => {
    requireUserAuth.mockResolvedValue(ADMIN_USER);
    const supa = mockSupabaseAdmin(
      {
        vehicles: [
          { data: [{ id: 1 }], error: null, count: 3 },
          { data: [{ status: "Active" }, { status: "Active" }, { status: "Maintenance" }], error: null, count: 3 },
        ],
      },
      {},
    );
    const { GET } = await importRoute();

    const res = await GET(new NextRequest(`http://localhost/api/vehicles?${filter}&pageSize=1`));

    expect((await res.json()).data.stats).toEqual({ total: 3, active: 2, maintenance: 1, idle: 0 });
    expect(supa.rpcCallCount("get_vehicles_summary")).toBe(0);
  });

  it("computes fc_status/insurance_status per row", async () => {
    requireUserAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin(
      {
        vehicles: [
          {
            data: [{ id: 1, fc_end_date: "2020-01-01", insurance_end_date: "2099-01-01" }],
            error: null,
            count: 1,
          },
        ],
      },
      { get_vehicles_summary: [{ data: [], error: null }] },
    );
    const { GET } = await importRoute();

    const res = await GET(new NextRequest("http://localhost/api/vehicles"));
    const body = await res.json();

    expect(body.data.data[0].fc_status).toBe("expired");
    expect(body.data.data[0].insurance_status).toBe("active");
  });

  it("surfaces a 500 when the list query itself errors", async () => {
    requireUserAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({ vehicles: [{ data: null, error: { message: "timeout" } }] });
    const { GET } = await importRoute();

    const res = await GET(new NextRequest("http://localhost/api/vehicles"));

    expect(res.status).toBe(500);
  });
});

describe("POST /api/vehicles", () => {
  it("rejects when requireAdminAuth fails", async () => {
    requireAdminAuth.mockRejectedValue(forbiddenError());
    mockSupabaseAdmin({});
    const { POST } = await importRoute();

    const res = await POST(jsonRequest("http://localhost/api/vehicles", "POST", MINIMAL_CAR));

    expect(res.status).toBe(403);
  });

  it("400s when TRUCK has no truck_type", async () => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({});
    const { POST } = await importRoute();

    const res = await POST(
      jsonRequest("http://localhost/api/vehicles", "POST", {
        vehicle_number: "KA01AB1234",
        vehicle_type: "TRUCK",
      }),
    );

    expect(res.status).toBe(400);
  });

  it("400s when CONTAINER is missing container_length/axle_type/container_body_type", async () => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({});
    const { POST } = await importRoute();

    const res = await POST(
      jsonRequest("http://localhost/api/vehicles", "POST", {
        vehicle_number: "KA01AB1234",
        vehicle_type: "CONTAINER",
      }),
    );

    expect(res.status).toBe(400);
  });

  it("400s when a CAR has no seating_capacity", async () => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({});
    const { POST } = await importRoute();

    const res = await POST(
      jsonRequest("http://localhost/api/vehicles", "POST", {
        vehicle_number: "KA01AB1234",
        vehicle_type: "CAR",
      }),
    );

    expect(res.status).toBe(400);
  });

  it("400s on an invalid fuel_type", async () => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({});
    const { POST } = await importRoute();

    const res = await POST(
      jsonRequest("http://localhost/api/vehicles", "POST", { ...MINIMAL_CAR, fuel_type: "COAL" }),
    );

    expect(res.status).toBe(400);
  });

  it("400s when insurance end date is before the start date", async () => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({});
    const { POST } = await importRoute();

    const res = await POST(
      jsonRequest("http://localhost/api/vehicles", "POST", {
        ...MINIMAL_CAR,
        insurance_start_date: "2026-06-01",
        insurance_end_date: "2026-01-01",
      }),
    );

    expect(res.status).toBe(400);
  });

  it("400s when setting insurance dates without an insurance document uploaded", async () => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({});
    const { POST } = await importRoute();

    const res = await POST(
      jsonRequest("http://localhost/api/vehicles", "POST", {
        ...MINIMAL_CAR,
        insurance_start_date: "2026-01-01",
        insurance_end_date: "2026-12-31",
      }),
    );
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error).toMatch(/Upload the Insurance document/);
  });

  it("allows insurance dates when insurance_url is present in the same request", async () => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      vehicles: [{ data: { id: 1 }, error: null }],
    });
    const { POST } = await importRoute();

    const res = await POST(
      jsonRequest("http://localhost/api/vehicles", "POST", {
        ...MINIMAL_CAR,
        insurance_start_date: "2026-01-01",
        insurance_end_date: "2026-12-31",
        insurance_url: "https://example.com/doc.pdf",
      }),
    );

    expect(res.status).toBe(201);
  });

  it("400s when owner_name does not resolve to an existing entity", async () => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      entities: [{ data: null, error: null }],
    });
    const { POST } = await importRoute();

    const res = await POST(
      jsonRequest("http://localhost/api/vehicles", "POST", { ...MINIMAL_CAR, owner_name: "Nobody" }),
    );
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error).toMatch(/Unknown Owner/);
  });

  it("derives owner_type from the resolved entity's relationship", async () => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      entities: [{ data: { id: 5, name: "Acme", relationship: "EXTERNAL" }, error: null }],
      vehicles: [{ data: { id: 1 }, error: null }],
    });
    const { POST } = await importRoute();

    const res = await POST(
      jsonRequest("http://localhost/api/vehicles", "POST", { ...MINIMAL_CAR, owner_entity_id: 5 }),
    );

    expect(res.status).toBe(201);
  });

  it("400s when the supplied owner_type contradicts the resolved entity", async () => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      entities: [{ data: { id: 5, name: "Acme", relationship: "EXTERNAL" }, error: null }],
    });
    const { POST } = await importRoute();

    const res = await POST(
      jsonRequest("http://localhost/api/vehicles", "POST", {
        ...MINIMAL_CAR,
        owner_entity_id: 5,
        owner_type: "OWN",
      }),
    );

    expect(res.status).toBe(400);
  });

  it("creates the vehicle, logs the audit entry, and notifies admin/staff", async () => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      vehicles: [{ data: { id: 42 }, error: null }],
    });
    const { POST } = await importRoute();

    const res = await POST(jsonRequest("http://localhost/api/vehicles", "POST", MINIMAL_CAR));
    const body = await res.json();

    expect(res.status).toBe(201);
    expect(body.data.id).toBe(42);
    expect(logActivity).toHaveBeenCalledWith(expect.objectContaining({ action: "CREATE_VEHICLE" }));
    expect(notifyRoles).toHaveBeenCalledWith(
      expect.objectContaining({ type: "vehicle_created", excludeUserId: ADMIN_USER.id }),
    );
  });

  it("409s when the vehicle number already exists", async () => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      vehicles: [{ data: null, error: { code: "23505" } }],
    });
    const { POST } = await importRoute();

    const res = await POST(jsonRequest("http://localhost/api/vehicles", "POST", MINIMAL_CAR));

    expect(res.status).toBe(409);
  });

  it("trims the vehicle_number to avoid near-duplicate rows with trailing whitespace", async () => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      vehicles: [{ data: { id: 1 }, error: null }],
    });
    const { POST } = await importRoute();

    const res = await POST(
      jsonRequest("http://localhost/api/vehicles", "POST", {
        ...MINIMAL_CAR,
        vehicle_number: "  KA01AB1234  ",
      }),
    );

    expect(res.status).toBe(201);
  });
});

describe("PUT /api/vehicles", () => {
  it("rejects when requireAdminAuth fails", async () => {
    requireAdminAuth.mockRejectedValue(forbiddenError());
    mockSupabaseAdmin({});
    const { PUT } = await importRoute();

    const res = await PUT(
      jsonRequest("http://localhost/api/vehicles", "PUT", { id: 1, ...MINIMAL_CAR }),
    );

    expect(res.status).toBe(403);
  });

  it("400s when id is missing", async () => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({});
    const { PUT } = await importRoute();

    const res = await PUT(jsonRequest("http://localhost/api/vehicles", "PUT", MINIMAL_CAR));

    expect(res.status).toBe(400);
  });

  it("400s when setting FC dates without an fc document already saved and none supplied in the body", async () => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      vehicles: [{ data: { fc_url: null }, error: null }],
    });
    const { PUT } = await importRoute();

    const res = await PUT(
      jsonRequest("http://localhost/api/vehicles", "PUT", {
        id: 1,
        fc_start_date: "2026-01-01",
        fc_end_date: "2026-12-31",
      }),
    );

    expect(res.status).toBe(400);
  });

  it("allows setting FC dates when the document is already saved on the vehicle", async () => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      vehicles: [
        { data: { fc_url: "https://example.com/fc.pdf" }, error: null },
        { data: { vehicle_number: "KA01AB1234" }, error: null },
      ],
    });
    const { PUT } = await importRoute();

    const res = await PUT(
      jsonRequest("http://localhost/api/vehicles", "PUT", {
        id: 1,
        fc_start_date: "2026-01-01",
        fc_end_date: "2026-12-31",
      }),
    );

    expect(res.status).toBe(200);
  });

  it("400s when a single end date lands before the stored start date", async () => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      vehicles: [
        { data: { fc_url: "https://example.com/fc.pdf" }, error: null },
        { data: { fc_start_date: "2025-11-16" }, error: null },
      ],
    });
    const { PUT } = await importRoute();

    const res = await PUT(
      jsonRequest("http://localhost/api/vehicles", "PUT", { id: 1, fc_end_date: "2025-01-01" }),
    );

    expect(res.status).toBe(400);
  });

  it.each([
    ["permit", "Permit"],
    ["pollution", "Pollution"],
    ["tax", "Road tax"],
  ])("holds the %s to the same date rules", async (paper, name) => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
    const { PUT } = await importRoute();
    const put = (body: object) => PUT(jsonRequest("http://localhost/api/vehicles", "PUT", { id: 1, ...body }));

    mockSupabaseAdmin({});
    const backwards = await put({ [`${paper}_start_date`]: "2027-01-02", [`${paper}_end_date`]: "2027-01-01" });
    expect([backwards.status, (await backwards.json()).error]).toEqual([400, `${name} end date must be on or after the start date`]);

    mockSupabaseAdmin({ vehicles: [{ data: { [`${paper}_url`]: null }, error: null }] });
    const noFile = await put({ [`${paper}_end_date`]: "2027-01-01" });
    expect([noFile.status, (await noFile.json()).error]).toEqual([400, expect.stringContaining(name)]);
  });

  it("turns the database's date-order check into a 400, not a 500", async () => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      vehicles: [
        {
          data: null,
          error: {
            code: "23514",
            message: 'new row for relation "vehicles" violates check constraint "vehicles_fc_dates_order"',
          },
        },
      ],
    });
    const { PUT } = await importRoute();

    const res = await PUT(jsonRequest("http://localhost/api/vehicles", "PUT", { id: 1, model: "x" }));

    expect(res.status).toBe(400);
    expect((await res.json()).error).toMatch(/FC end date must be on or after/);
  });

  it("rejects a status the column does not allow instead of a 500", async () => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
    const { PUT } = await importRoute();

    const res = await PUT(
      jsonRequest("http://localhost/api/vehicles", "PUT", { id: 1, status: "ACTIVE" }),
    );

    expect(res.status).toBe(400);
  });

  it("rejects a half-typed year in a validity date", async () => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
    const { PUT } = await importRoute();

    const res = await PUT(
      jsonRequest("http://localhost/api/vehicles", "PUT", {
        id: 1,
        fc_start_date: "0002-11-16",
      }),
    );

    expect(res.status).toBe(400);
  });

  it("updates the vehicle, logs the audit entry, and notifies", async () => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      vehicles: [{ data: { vehicle_number: "KA01AB1234" }, error: null }],
    });
    const { PUT } = await importRoute();

    const res = await PUT(
      jsonRequest("http://localhost/api/vehicles", "PUT", { id: 1, status: "Maintenance" }),
    );

    expect(res.status).toBe(200);
    expect(logActivity).toHaveBeenCalledWith(
      expect.objectContaining({ action: "UPDATE_VEHICLE", recordId: 1 }),
    );
    expect(notifyRoles).toHaveBeenCalledWith(expect.objectContaining({ type: "vehicle_updated" }));
  });

  it("409s when renaming onto an existing vehicle number", async () => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      vehicles: [{ data: null, error: { code: "23505" } }],
    });
    const { PUT } = await importRoute();

    const res = await PUT(
      jsonRequest("http://localhost/api/vehicles", "PUT", { id: 1, vehicle_number: "DUP123" }),
    );

    expect(res.status).toBe(409);
  });

  describe("as staff", () => {
    const put = async (body: unknown) => {
      requireAdminAuth.mockResolvedValue({ ...ADMIN_USER, role: "staff" });
      const { PUT } = await importRoute();
      return PUT(jsonRequest("http://localhost/api/vehicles", "PUT", body));
    };

    it("saves the dates of a paper that is uploaded", async () => {
      mockSupabaseAdmin({
        vehicles: [
          { data: { fc_url: "docs/fc.pdf" }, error: null },
          { data: { fc_start_date: null, fc_end_date: null }, error: null },
          { data: { vehicle_number: "KA01AB1234" }, error: null },
        ],
      });
      expect((await put({ id: 1, fc_end_date: "2027-12-31" })).status).toBe(200);
    });

    it.each(["permit", "pollution", "tax"])("saves the dates of the %s", async (paper) => {
      mockSupabaseAdmin({
        vehicles: [
          { data: { [`${paper}_url`]: "docs/a.pdf" }, error: null },
          { data: { [`${paper}_start_date`]: null, [`${paper}_end_date`]: null }, error: null },
          { data: { vehicle_number: "KA01AB1234" }, error: null },
        ],
      });
      expect((await put({ id: 1, [`${paper}_end_date`]: "2027-12-31" })).status).toBe(200);
    });

    it("refuses dates for the RC, which has none", async () => {
      mockSupabaseAdmin({});
      expect((await put({ id: 1, rc_end_date: "2027-12-31" })).status).toBe(403);
    });

    it("says what is missing when sql/56 is not applied", async () => {
      mockSupabaseAdmin({
        vehicles: [
          { data: { permit_url: "docs/a.pdf" }, error: null },
          { data: null, error: { code: "42703", message: "column vehicles.permit_start_date does not exist" } },
          { data: null, error: { code: "PGRST204", message: "Could not find the 'permit_end_date' column of 'vehicles' in the schema cache" } },
        ],
      });
      const res = await put({ id: 1, permit_end_date: "2027-12-31" });
      expect(res.status).toBe(503);
      expect((await res.json()).error).toMatch(/sql\/56/);
    });

    it.each(["2027-02-31", "2027-13-01", "soon"])("400s on %s, which is not a real date", async (date) => {
      mockSupabaseAdmin({});
      expect((await put({ id: 1, fc_end_date: date })).status).toBe(400);
    });

    it.each([
      ["another field", { id: 1, status: "IDLE" }],
      ["another field beside a date", { id: 1, fc_end_date: "2027-12-31", vehicle_number: "KA01ZZ0001" }],
      ["a file path beside a date", { id: 1, fc_end_date: "2027-12-31", fc_url: "someone/else.pdf" }],
      ["a full edit form", { id: 1, ...MINIMAL_CAR }],
      ["nothing", { id: 1 }],
    ])("refuses %s", async (_what, body) => {
      mockSupabaseAdmin({});
      expect((await put(body)).status).toBe(403);
      expect(logActivity).not.toHaveBeenCalled();
    });
  });
});

describe("DELETE /api/vehicles", () => {
  const dependentTables = [
    "repair_records",
    "warranty",
    "repair_parts",
    "external_trips",
    "diesel_records",
    "trip_bookings",
    "loans",
  ];
  const vehicleRow = {
    vehicle_number: "KA01AB1234",
    vehicle_type: "CAR",
    company: null,
    model: null,
    rc_url: null,
    fc_url: null,
    insurance_url: null,
    permit_url: null,
    pollution_url: null,
    tax_url: null,
  };
  const zeroCountFor = (except?: string): Record<string, { count: number | null; error: unknown }[]> =>
    Object.fromEntries(
      dependentTables.map((t) => [t, [{ count: t === except ? 2 : 0, error: null }]]),
    );

  it("rejects when requireStrictAdminAuth fails", async () => {
    requireStrictAdminAuth.mockRejectedValue(forbiddenError());
    mockSupabaseAdmin({});
    const { DELETE } = await importRoute();

    const res = await DELETE(new NextRequest("http://localhost/api/vehicles?id=1"));

    expect(res.status).toBe(403);
  });

  it("400s when id is missing", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({});
    const { DELETE } = await importRoute();

    const res = await DELETE(new NextRequest("http://localhost/api/vehicles"));

    expect(res.status).toBe(400);
  });

  it("404s when the vehicle does not exist", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      vehicles: [{ data: null, error: { message: "not found" } }],
    });
    const { DELETE } = await importRoute();

    const res = await DELETE(new NextRequest("http://localhost/api/vehicles?id=1"));

    expect(res.status).toBe(404);
  });

  it("blocks deletion when any dependent table has rows", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      vehicles: [{ data: vehicleRow, error: null }],
      ...zeroCountFor("loans"),
    });
    const { DELETE } = await importRoute();

    const res = await DELETE(new NextRequest("http://localhost/api/vehicles?id=1"));
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error).toMatch(/2 loans/);
  });

  it("blocks permanent deletion while allow_permanent_delete is false", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      vehicles: [
        { data: vehicleRow, error: null },
        { data: { allow_permanent_delete: false }, error: null },
      ],
      ...zeroCountFor(),
    });
    const { DELETE } = await importRoute();

    const res = await DELETE(new NextRequest("http://localhost/api/vehicles?id=1"));
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.code).toBe("VEHICLE_DELETE_LOCKED");
  });

  it("deletes the vehicle, its storage documents and photos, and logs + notifies", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      vehicles: [
        { data: { ...vehicleRow, rc_url: "docs/rc.pdf" }, error: null },
        { data: { allow_permanent_delete: true }, error: null },
        { error: null }, // delete
      ],
      attachments: [{ data: [{ storage_path: "photos/img1.jpg" }], error: null }],
      ...zeroCountFor(),
    });
    const supa = mockSupabaseAdmin(
      {
        vehicles: [
          { data: { ...vehicleRow, rc_url: "docs/rc.pdf" }, error: null },
          { data: { allow_permanent_delete: true }, error: null },
          { error: null },
        ],
        attachments: [{ data: [{ storage_path: "photos/img1.jpg" }], error: null }],
        ...zeroCountFor(),
      },
    );
    const { DELETE } = await importRoute();

    const res = await DELETE(new NextRequest("http://localhost/api/vehicles?id=1"));

    expect(res.status).toBe(200);
    expect(supa.storageRemoveCallCount("vehicle-documents")).toBe(1);
    expect(supa.storageRemoveCallCount("attachments")).toBe(1);
    expect(logActivity).toHaveBeenCalledWith(
      expect.objectContaining({ action: "DELETE_VEHICLE", recordId: 1 }),
    );
    expect(notifyRoles).toHaveBeenCalledWith(expect.objectContaining({ type: "vehicle_deleted" }));
  });

  it("skips storage cleanup entirely when the vehicle has no documents or photos", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    const supa = mockSupabaseAdmin({
      vehicles: [
        { data: vehicleRow, error: null },
        { data: { allow_permanent_delete: true }, error: null },
        { error: null },
      ],
      attachments: [{ data: [], error: null }],
      ...zeroCountFor(),
    });
    const { DELETE } = await importRoute();

    const res = await DELETE(new NextRequest("http://localhost/api/vehicles?id=1"));

    expect(res.status).toBe(200);
    expect(supa.storageRemoveCallCount()).toBe(0);
  });

  it("skips a dependent table that doesn't exist, rather than erroring", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    const responses = zeroCountFor();
    responses.external_trips = [{ count: null, error: { code: "42P01" } }];
    mockSupabaseAdmin({
      vehicles: [
        { data: vehicleRow, error: null },
        { data: { allow_permanent_delete: true }, error: null },
        { error: null },
      ],
      attachments: [{ data: [], error: null }],
      ...responses,
    });
    const { DELETE } = await importRoute();

    const res = await DELETE(new NextRequest("http://localhost/api/vehicles?id=1"));

    expect(res.status).toBe(200);
  });
});

/** The query builder of the Nth `.from(table)` call, to inspect its chain calls. */
function builderOf(supa: ReturnType<typeof mockSupabaseAdmin>, index = 0) {
  return supa.from.mock.results[index].value as Record<string, { mock: { calls: unknown[][] } }>;
}

describe("GET /api/vehicles — query checks", () => {
  const okList = () =>
    mockSupabaseAdmin(
      { vehicles: [{ data: [], error: null, count: 0 }] },
      { get_vehicles_summary: [{ data: [], error: null }] },
    );

  it("treats a fractional page as page 1 instead of sending a fractional range", async () => {
    requireUserAuth.mockResolvedValue(ADMIN_USER);
    const supa = okList();
    const { GET } = await importRoute();

    const res = await GET(new NextRequest("http://localhost/api/vehicles?page=1.5&pageSize=10"));

    expect(res.status).toBe(200);
    expect(builderOf(supa).range.mock.calls[0]).toEqual([0, 9]);
  });

  it("papers=due keeps vehicles with any dated paper ending by the cut-off", async () => {
    requireUserAuth.mockResolvedValue(ADMIN_USER);
    const supa = okList();
    const { GET } = await importRoute();

    const res = await GET(new NextRequest("http://localhost/api/vehicles?papers=due"));

    expect(res.status).toBe(200);
    const [filter] = builderOf(supa).or.mock.calls[0] as [string];
    expect(filter.split(",").map((f) => f.replace(/\d{4}-\d{2}-\d{2}$/, "DATE"))).toEqual(
      ["fc", "insurance", "permit", "pollution", "tax"].map((p) => `${p}_end_date.lte.DATE`),
    );
  });

  it.each(["permit", "pollution", "tax"])("filters by a paper's own status: %sStatus", async (paper) => {
    requireUserAuth.mockResolvedValue(ADMIN_USER);
    const supa = okList();
    const { GET } = await importRoute();

    expect((await GET(new NextRequest(`http://localhost/api/vehicles?${paper}Status=soon`))).status).toBe(400);
    expect((await GET(new NextRequest(`http://localhost/api/vehicles?${paper}Status=expired`))).status).toBe(200);
    expect(builderOf(supa).lt.mock.calls[0][0]).toBe(`${paper}_end_date`);
  });

  it("gives permit, pollution and road tax a status, and the RC none", async () => {
    requireUserAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin(
      { vehicles: [{ data: [{ id: 1, permit_end_date: "2020-01-01", pollution_end_date: "2999-01-01", tax_end_date: null }], error: null, count: 1 }] },
      { get_vehicles_summary: [{ data: [], error: null }] },
    );
    const { GET } = await importRoute();

    const [row] = (await (await GET(new NextRequest("http://localhost/api/vehicles"))).json()).data.data;
    expect(row).toMatchObject({ permit_status: "expired", pollution_status: "active", tax_status: null });
    expect(row).not.toHaveProperty("rc_status");
  });

  it("sort=papers puts the most overdue vehicle first, pages after sorting and counts each chip", async () => {
    requireUserAuth.mockResolvedValue(ADMIN_USER);
    const row = (id: number, status: string, dates: object = {}) => ({ id, status, ...dates });
    const old = "2020-01-01";
    mockSupabaseAdmin({
      vehicles: [{ data: [row(1, "Active"), row(2, "Idle", { fc_end_date: old }), row(3, "Active", { fc_end_date: old, insurance_end_date: old }), row(4, "Maintenance", { tax_end_date: "2999-01-01" })], error: null }],
    });
    const { GET } = await importRoute();

    const { data } = await (await GET(new NextRequest("http://localhost/api/vehicles?sort=papers&page=1&pageSize=3"))).json();

    expect(data.data.map((v: { id: number }) => v.id)).toEqual([3, 2, 1]);
    expect(data.total).toBe(4);
    expect(data.chips).toEqual({ all: 4, papers_due: 2, active: 2, idle: 1, maintenance: 1 });
  });

  it("finds vehicles whose paper was never uploaded", async () => {
    requireUserAuth.mockResolvedValue(ADMIN_USER);
    const supa = okList();
    const { GET } = await importRoute();

    expect((await GET(new NextRequest("http://localhost/api/vehicles?permitStatus=missing"))).status).toBe(200);
    expect(builderOf(supa).is.mock.calls[0]).toEqual(["permit_url", null]);
  });

  describe("before sql/56 is applied", () => {
    const missing = { data: null, error: { code: "42703", message: "column vehicles.permit_end_date does not exist" }, count: null };
    const get = async (query: string, answers: unknown[]) => {
      requireUserAuth.mockResolvedValue(ADMIN_USER);
      const supa = mockSupabaseAdmin({ vehicles: answers as never }, { get_vehicles_summary: [{ data: [], error: null }] });
      const { GET } = await importRoute();
      return { supa, res: await GET(new NextRequest(`http://localhost/api/vehicles?${query}`)) };
    };

    it("papers=due still answers from FC and insurance", async () => {
      const { supa, res } = await get("papers=due", [missing, { data: [{ id: 1 }], error: null, count: 1 }]);
      expect(res.status).toBe(200);
      expect((await res.json()).data.total).toBe(1);
      const second = supa.from.mock.results.at(-1)!.value as { or: { mock: { calls: string[][] } } };
      expect(second.or.mock.calls[0][0]).not.toContain("permit");
    });

    it("a filter on one of the new papers says what is missing", async () => {
      const { res } = await get("permitStatus=expired", [missing, missing]);
      expect(res.status).toBe(503);
      expect((await res.json()).error).toMatch(/sql\/56/);
    });
  });

  it("refuses an unknown papers value instead of quietly listing everything", async () => {
    requireUserAuth.mockResolvedValue(ADMIN_USER);
    okList();
    const { GET } = await importRoute();

    const res = await GET(new NextRequest("http://localhost/api/vehicles?papers=all"));

    expect(res.status).toBe(400);
  });

  it("caps the page size at 200", async () => {
    requireUserAuth.mockResolvedValue(ADMIN_USER);
    const supa = okList();
    const { GET } = await importRoute();

    await GET(new NextRequest("http://localhost/api/vehicles?pageSize=500"));

    expect(builderOf(supa).range.mock.calls[0]).toEqual([0, 199]);
  });

  it("400s on an unknown fcStatus or insuranceStatus instead of ignoring it", async () => {
    requireUserAuth.mockResolvedValue(ADMIN_USER);
    okList();
    const { GET } = await importRoute();

    const fc = await GET(new NextRequest("http://localhost/api/vehicles?fcStatus=soon"));
    const ins = await GET(new NextRequest("http://localhost/api/vehicles?insuranceStatus=x"));

    expect(fc.status).toBe(400);
    expect(ins.status).toBe(400);
  });

  it("escapes a backslash in the search text, not only % and _", async () => {
    requireUserAuth.mockResolvedValue(ADMIN_USER);
    const supa = okList();
    const { GET } = await importRoute();

    await GET(new NextRequest("http://localhost/api/vehicles?search=" + encodeURIComponent("KA\\_1")));

    const filter = builderOf(supa).or.mock.calls[0][0] as string;
    // Each LIKE escape is itself escaped inside the quoted .or() value.
    expect(filter).toContain(String.raw`vehicle_number.ilike."%KA\\\\\\_1%"`);
  });

  it("counts a plate saved with spaces when it is typed without them", async () => {
    requireUserAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin(
      { vehicles: [{ data: [], error: null, count: 1 }] },
      {
        get_vehicles_summary: [
          { data: [{ total_count: 0, active_count: 0 }], error: null },
          { data: [{ total_count: 1, active_count: 1 }], error: null },
        ],
      },
    );
    const { GET } = await importRoute();

    const res = await GET(new NextRequest("http://localhost/api/vehicles?search=AP39KJ"));

    expect((await res.json()).data.stats).toMatchObject({ total: 1, active: 1 });
  });

  it("asks for the stats at the same time as the list, not after it", async () => {
    requireUserAuth.mockResolvedValue(ADMIN_USER);
    const supa = mockSupabaseAdmin(
      { vehicles: [{ data: null, error: { message: "timeout" } }] },
      { get_vehicles_summary: [{ data: [], error: null }] },
    );
    const { GET } = await importRoute();

    const res = await GET(new NextRequest("http://localhost/api/vehicles"));

    expect(res.status).toBe(500);
    // Sequential code never reached the RPC when the list failed.
    expect(supa.rpcCallCount("get_vehicles_summary")).toBe(1);
  });
});

describe("POST /api/vehicles — body checks", () => {
  const post = async (body: unknown) => {
    const { POST } = await importRoute();
    return POST(jsonRequest("http://localhost/api/vehicles", "POST", body));
  };

  beforeEach(() => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
  });

  it("400s on malformed JSON instead of a 500", async () => {
    mockSupabaseAdmin({});
    const { POST } = await importRoute();

    const res = await POST(
      new NextRequest("http://localhost/api/vehicles", { method: "POST", body: "{not json" }),
    );

    expect(res.status).toBe(400);
  });

  it("400s on a body that is not an object", async () => {
    mockSupabaseAdmin({});
    expect((await post([MINIMAL_CAR])).status).toBe(400);
    expect((await post(null)).status).toBe(400);
  });

  it("400s when the vehicle number is missing or blank", async () => {
    mockSupabaseAdmin({});
    expect((await post({ vehicle_type: "CAR", seating_capacity: 4 })).status).toBe(400);
    expect((await post({ ...MINIMAL_CAR, vehicle_number: "   " })).status).toBe(400);
  });

  it("400s when a text field is not text, rather than storing [object Object]", async () => {
    mockSupabaseAdmin({});
    expect((await post({ ...MINIMAL_CAR, company: { a: 1 } })).status).toBe(400);
    expect((await post({ ...MINIMAL_CAR, vehicle_number: 1234 })).status).toBe(400);
  });

  it("400s when a text field is too long", async () => {
    mockSupabaseAdmin({});
    expect((await post({ ...MINIMAL_CAR, model: "x".repeat(101) })).status).toBe(400);
    expect((await post({ ...MINIMAL_CAR, vehicle_number: "K".repeat(21) })).status).toBe(400);
  });

  it("400s on out-of-range or malformed numbers", async () => {
    mockSupabaseAdmin({});
    expect((await post({ ...MINIMAL_CAR, seating_capacity: 4.5 })).status).toBe(400);
    expect((await post({ ...MINIMAL_CAR, seating_capacity: "12abc" })).status).toBe(400);
    expect((await post({ ...MINIMAL_CAR, seating_capacity: 1000 })).status).toBe(400);
    expect((await post({ ...MINIMAL_CAR, expected_kml: -3 })).status).toBe(400);
    expect((await post({ ...MINIMAL_CAR, tank_capacity: 1e20 })).status).toBe(400);
    expect((await post({ ...MINIMAL_CAR, tank_capacity: true })).status).toBe(400);
  });

  it("accepts numeric strings and stores them as numbers", async () => {
    const supa = mockSupabaseAdmin({ vehicles: [{ data: { id: 7 }, error: null }] });

    const res = await post({ ...MINIMAL_CAR, seating_capacity: "7", expected_kml: "12.5" });

    expect(res.status).toBe(201);
    const inserted = (builderOf(supa).insert.mock.calls[0][0] as Record<string, unknown>[])[0];
    expect(inserted.seating_capacity).toBe(7);
    expect(inserted.expected_kml).toBe(12.5);
  });

  it("400s on a fractional owner id instead of querying with it", async () => {
    const supa = mockSupabaseAdmin({});

    const res = await post({ ...MINIMAL_CAR, owner_entity_id: 1.5 });

    expect(res.status).toBe(400);
    expect(supa.callCount("entities")).toBe(0);
  });
});

describe("PUT /api/vehicles — id and body checks", () => {
  const put = async (body: unknown) => {
    const { PUT } = await importRoute();
    return PUT(jsonRequest("http://localhost/api/vehicles", "PUT", body));
  };

  beforeEach(() => {
    requireAdminAuth.mockResolvedValue(ADMIN_USER);
  });

  it("400s on malformed JSON instead of a 500", async () => {
    mockSupabaseAdmin({});
    const { PUT } = await importRoute();

    const res = await PUT(
      new NextRequest("http://localhost/api/vehicles", { method: "PUT", body: "{not json" }),
    );

    expect(res.status).toBe(400);
  });

  it("400s on an id that is not a whole positive number", async () => {
    mockSupabaseAdmin({});
    expect((await put({ id: 1.5, status: "Active" })).status).toBe(400);
    expect((await put({ id: "abc", status: "Active" })).status).toBe(400);
    expect((await put({ id: -2, status: "Active" })).status).toBe(400);
  });

  it("404s when the vehicle does not exist", async () => {
    mockSupabaseAdmin({ vehicles: [{ data: null, error: { code: "PGRST116" } }] });

    const res = await put({ id: 999, status: "Active" });

    expect(res.status).toBe(404);
  });

  it("400s when renaming the vehicle number to blank", async () => {
    mockSupabaseAdmin({});
    expect((await put({ id: 1, vehicle_number: "" })).status).toBe(400);
  });

  it("applies the same text and number checks as POST", async () => {
    mockSupabaseAdmin({});
    expect((await put({ id: 1, model: ["x"] })).status).toBe(400);
    expect((await put({ id: 1, tank_capacity: -1 })).status).toBe(400);
  });

  it("still accepts an id sent as a numeric string", async () => {
    mockSupabaseAdmin({ vehicles: [{ data: { vehicle_number: "KA01AB1234" }, error: null }] });
    expect((await put({ id: "1", status: "Active" })).status).toBe(200);
  });
});

describe("DELETE /api/vehicles — id checks", () => {
  it("400s on an id that is not a whole positive number", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    const supa = mockSupabaseAdmin({});
    const { DELETE } = await importRoute();

    const res = await DELETE(new NextRequest("http://localhost/api/vehicles?id=1.5"));

    expect(res.status).toBe(400);
    expect(supa.callCount("vehicles")).toBe(0);
  });
});
