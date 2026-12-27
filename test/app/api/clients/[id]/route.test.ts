import { describe, it, expect, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { mockSupabaseAdmin } from "@test/supabaseMock";
import { requireStrictAdminAuth } from "@test/authMock";
import { ADMIN_USER, forbiddenError } from "@test/fixtures";

async function importRoute() {
  return await import("@/app/api/clients/[id]/route");
}

function params(id: string) {
  return { params: Promise.resolve({ id }) };
}

beforeEach(() => {
  requireStrictAdminAuth.mockReset();
});

describe("GET /api/clients/[id]", () => {
  it("rejects a non-admin", async () => {
    requireStrictAdminAuth.mockRejectedValue(forbiddenError());
    mockSupabaseAdmin({});
    const { GET } = await importRoute();

    const res = await GET(new NextRequest("http://localhost/api/clients/1"), params("1"));

    expect(res.status).toBe(403);
  });

  it("400s on a non-numeric client id", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({});
    const { GET } = await importRoute();

    const res = await GET(new NextRequest("http://localhost/api/clients/abc"), params("abc"));
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error).toBe("Invalid client ID");
  });

  it("surfaces a 500 when the client fetch errors", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      clients: [{ data: null, error: { message: "connection reset" } }],
    });
    const { GET } = await importRoute();

    const res = await GET(new NextRequest("http://localhost/api/clients/1"), params("1"));

    expect(res.status).toBe(500);
  });

  it("404s when the client doesn't exist", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({ clients: [{ data: null, error: null }] });
    const { GET } = await importRoute();

    const res = await GET(new NextRequest("http://localhost/api/clients/1"), params("1"));

    expect(res.status).toBe(404);
  });

  it("surfaces a 500 when the contacts query errors", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      clients: [{ data: { id: 1, name: "Acme" }, error: null }],
      client_balances: [{ data: { outstanding: 500 }, error: null }],
      client_contacts: [{ data: null, error: { message: "connection reset" } }],
      client_deployments: [{ data: [], error: null }],
    });
    const { GET } = await importRoute();

    const res = await GET(new NextRequest("http://localhost/api/clients/1"), params("1"));

    expect(res.status).toBe(500);
  });

  it("surfaces a 500 when the deployments query errors", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      clients: [{ data: { id: 1, name: "Acme" }, error: null }],
      client_balances: [{ data: { outstanding: 500 }, error: null }],
      client_contacts: [{ data: [], error: null }],
      client_deployments: [{ data: null, error: { message: "connection reset" } }],
    });
    const { GET } = await importRoute();

    const res = await GET(new NextRequest("http://localhost/api/clients/1"), params("1"));

    expect(res.status).toBe(500);
  });

  it("returns the client profile with balance, contacts and an active-only fleet mix", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      clients: [{ data: { id: 1, name: "Acme" }, error: null }],
      client_balances: [{ data: { outstanding: 500 }, error: null }],
      client_contacts: [
        { data: [{ id: 5, name: "Jane", is_primary: true }], error: null },
      ],
      client_ledger_entries: [{ data: null, error: null, count: 4 }],
      client_deployments: [
        {
          data: [
            { id: 10, is_active: true, vehicle_type: "BUS", quantity: 2 },
            { id: 11, is_active: true, vehicle_type: "BUS", quantity: 1 },
            { id: 12, is_active: false, vehicle_type: "TRUCK", quantity: 5 },
          ],
          error: null,
        },
      ],
    });
    const { GET } = await importRoute();

    const res = await GET(new NextRequest("http://localhost/api/clients/1"), params("1"));
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.data.client.id).toBe(1);
    expect(body.data.balance).toEqual({ outstanding: 500 });
    expect(body.data.contacts).toHaveLength(1);
    expect(body.data.deployments).toHaveLength(3);
    // Inactive TRUCK deployment is excluded from the fleet mix.
    expect(body.data.fleet_mix).toEqual({ BUS: 3 });
    expect(body.data.delete_block).toBe("Not possible: there are bills or payments");
  });

  it("returns null balance and empty lists when none exist", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      clients: [{ data: { id: 1, name: "Acme" }, error: null }],
      client_balances: [{ data: null, error: null }],
      client_contacts: [{ data: null, error: null }],
      client_deployments: [{ data: null, error: null }],
      client_ledger_entries: [{ data: null, error: null, count: 0 }],
    });
    const { GET } = await importRoute();

    const res = await GET(new NextRequest("http://localhost/api/clients/1"), params("1"));
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.data.balance).toBeNull();
    expect(body.data.contacts).toEqual([]);
    expect(body.data.deployments).toEqual([]);
    expect(body.data.fleet_mix).toEqual({});
    expect(body.data.delete_block).toBeNull();
  });
});

describe("GET /api/clients/[id] bill_count", () => {
  it("counts the bills still standing, not the undone ones", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      clients: [{ data: { id: 1, name: "Acme" }, error: null }],
      client_balances: [{ data: null, error: null }],
      client_contacts: [{ data: [], error: null }],
      client_deployments: [{ data: [], error: null }],
      client_ledger_entries: [
        { data: null, error: null, count: 4 },
        { data: [{ id: 11 }, { id: 12 }, { id: 13 }], error: null },
        { data: [{ reverses_entry_id: 12 }, { reverses_entry_id: 40 }], error: null },
      ],
    });
    const { GET } = await importRoute();

    const body = await (await GET(new NextRequest("http://localhost/api/clients/1"), params("1"))).json();

    expect(body.data.bill_count).toBe(2);
  });
});

describe("GET /api/clients/[id] with an id that is not a whole number", () => {
  it.each(["1.5", "0", "-1", "1e2", "abc"])("answers 400 for %j", async (id) => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({});
    const { GET } = await importRoute();
    const res = await GET(new NextRequest("http://localhost/api/clients/x"), params(id));
    expect(res.status).toBe(400);
  });
});
