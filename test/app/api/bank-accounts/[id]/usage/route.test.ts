import { beforeEach, describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { mockSupabaseAdmin } from "@test/supabaseMock";
import { requireStrictAdminAuth } from "@test/authMock";
import { ADMIN_USER, forbiddenError } from "@test/fixtures";

const get = async (id: string) => {
  const { GET } = await import("@/app/api/bank-accounts/[id]/usage/route");
  return GET(new NextRequest(`http://localhost/api/bank-accounts/${id}/usage`), { params: Promise.resolve({ id }) });
};

beforeEach(() => {
  requireStrictAdminAuth.mockReset();
  requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
});

describe("GET /api/bank-accounts/[id]/usage", () => {
  it("is for admins only", async () => {
    requireStrictAdminAuth.mockRejectedValue(forbiddenError());
    mockSupabaseAdmin({});
    expect((await get("1")).status).toBe(403);
  });

  it("refuses an id that is not a whole number", async () => {
    mockSupabaseAdmin({});
    expect((await get("1.5")).status).toBe(400);
  });

  it("names the loans and the clients that use the account", async () => {
    const loan = { id: 4, loan_type: "VEHICLE_LOAN", loan_number: "HL-9", lenders: { name: "HDFC" }, vehicles: null };
    mockSupabaseAdmin({ loans: [{ data: [loan], error: null }], clients: [{ data: [{ id: 2, name: "Acme" }], error: null }] });
    const res = await get("7");
    expect((await res.json()).data).toEqual({ loans: [loan], clients: [{ id: 2, name: "Acme" }] });
  });

  it.each(["loans", "clients"])("answers 500 when the %s cannot be read", async (table) => {
    const ok = [{ data: [], error: null }];
    mockSupabaseAdmin({ loans: ok, clients: ok, [table]: [{ data: null, error: { message: "down" } }] });
    expect((await get("7")).status).toBe(500);
  });
});
