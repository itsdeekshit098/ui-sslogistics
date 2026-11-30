import { describe, it, expect, beforeEach, vi } from "vitest";
import { mockSupabaseAdmin } from "@test/supabaseMock";
import { requireUserAuth } from "@test/authMock";
import { ADMIN_USER, forbiddenError } from "@test/fixtures";

async function importRoute() {
  return await import("@/app/api/vehicles/all/route");
}

beforeEach(() => {
  requireUserAuth.mockReset();
});

describe("GET /api/vehicles/all", () => {
  it("rejects when requireUserAuth fails", async () => {
    requireUserAuth.mockRejectedValue(forbiddenError());
    mockSupabaseAdmin({});
    const { GET } = await importRoute();

    const res = await GET();

    expect(res.status).toBe(403);
  });

  it("returns every vehicle as a plain list, with only the picker columns, capped at 200", async () => {
    requireUserAuth.mockResolvedValue(ADMIN_USER);
    const rows = [
      { id: 2, vehicle_number: "AP01", company: "Tata", model: "Ace" },
      { id: 1, vehicle_number: "KA01", company: null, model: null },
    ];
    const supa = mockSupabaseAdmin({ vehicles: [{ data: rows, error: null }] });
    const { GET } = await importRoute();

    const res = await GET();
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.data).toEqual(rows);
    const builder = supa.from.mock.results[0].value as Record<string, { mock: { calls: unknown[][] } }>;
    const columns = String(builder.select.mock.calls[0][0]);
    expect(columns).toContain("vehicle_number");
    expect(columns).not.toContain("*");
    expect(columns).not.toContain("_url");
    expect(builder.order.mock.calls[0]).toEqual(["vehicle_number", { ascending: true }]);
    expect(builder.limit.mock.calls[0]).toEqual([201]);
  });

  it.each([
    [200, 0],
    [201, 1],
  ])("with %i rows from the database, sends 200 and warns %i time(s)", async (count, warnings) => {
    requireUserAuth.mockResolvedValue(ADMIN_USER);
    const rows = Array.from({ length: count }, (_, i) => ({ id: i + 1 }));
    mockSupabaseAdmin({ vehicles: [{ data: rows, error: null }] });
    const { GET } = await importRoute();
    const { logger } = await import("@/lib/logger");
    const warn = vi.spyOn(logger, "warn").mockImplementation(() => {});

    const body = await (await GET()).json();

    expect(body.data).toHaveLength(200);
    expect(warn).toHaveBeenCalledTimes(warnings);
    warn.mockRestore();
  });

  it("returns an empty list when there are no vehicles", async () => {
    requireUserAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({ vehicles: [{ data: null, error: null }] });
    const { GET } = await importRoute();

    const body = await (await GET()).json();

    expect(body.data).toEqual([]);
  });

  it("surfaces a 500 when the query errors", async () => {
    requireUserAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({ vehicles: [{ data: null, error: { message: "timeout" } }] });
    const { GET } = await importRoute();

    expect((await GET()).status).toBe(500);
  });
});
