import { beforeEach, describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { mockSupabaseAdmin } from "@test/supabaseMock";
import { requireStrictAdminAuth } from "@test/authMock";
import { ADMIN_USER, forbiddenError } from "@test/fixtures";

const get = async (id: string) => {
  const { GET } = await import("@/app/api/entities/[id]/usage/route");
  return GET(new NextRequest(`http://localhost/api/entities/${id}/usage`), { params: Promise.resolve({ id }) });
};

beforeEach(() => {
  requireStrictAdminAuth.mockReset();
  requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
});

describe("GET /api/entities/[id]/usage", () => {
  it("is for admins only", async () => {
    requireStrictAdminAuth.mockRejectedValue(forbiddenError());
    mockSupabaseAdmin({});
    expect((await get("1")).status).toBe(403);
  });

  it.each(["abc", "1.5", "0", "-1"])("refuses the id %s", async (id) => {
    mockSupabaseAdmin({});
    expect((await get(id)).status).toBe(400);
  });

  it("counts everything that stops a delete", async () => {
    mockSupabaseAdmin({
      vehicles: [{ count: 2, error: null }],
      loans: [{ count: 3, error: null }],
      fundings: [{ count: 0, error: null }],
      entities: [{ count: 1, error: null }],
      clients: [{ count: 0, error: null }],
      bank_accounts: [{ count: 1, error: null }],
    });
    const res = await get("7");
    expect(res.status).toBe(200);
    expect((await res.json()).data).toEqual({ vehicles: 2, loans: 3, fundings: 0, firms: 1, clients: 0, bankAccounts: 1 });
  });

  it("answers 500 when a count fails, rather than saying nothing uses it", async () => {
    const ok = [{ count: 0, error: null }];
    mockSupabaseAdmin({ vehicles: ok, loans: [{ count: null, error: { message: "down" } }], fundings: ok, entities: ok, clients: ok, bank_accounts: ok });
    expect((await get("7")).status).toBe(500);
  });
});
