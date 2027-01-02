import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { requireStrictAdminAuth } from "@test/authMock";
import { logActivity } from "@test/activityLogMock";
import { ADMIN_USER } from "@test/fixtures";

/**
 * The same money save sent twice, on all four ledgers, against a small
 * stand-in database that refuses a repeated save_id as sql/61 does.
 */
type Row = Record<string, unknown>;
const db = vi.hoisted(() => ({ ledger: [] as Record<string, unknown>[], applied: true, lookupFails: false }));

const ONE_ROW: Record<string, Row> = {
  loans: { id: 5, status: "ACTIVE", start_date: "2026-01-01" },
  fundings: { id: 5, start_date: "2026-01-01", status: "OPEN" },
  clients: { id: 5, name: "Client", is_active: true },
  drivers: { id: 5 },
};
const missing = { code: "PGRST204", message: "Could not find the 'save_id' column" };

vi.mock("@/lib/supabase", () => ({
  supabaseAdmin: {
    from(table: string) {
      let added: Row | null = null;
      let wanted: Row | null = null;
      const run = async () => {
        if (added) {
          if ("save_id" in added && !db.applied) return { data: null, error: missing };
          if (added.save_id && db.ledger.some((r) => r.save_id === added!.save_id)) return { data: null, error: { code: "23505", message: "duplicate" } };
          const row = { id: db.ledger.length + 1, ...added };
          db.ledger.push(row);
          return { data: row, error: null };
        }
        if (wanted) {
          if (db.lookupFails) return { data: null, error: { message: "timeout" } };
          if (!db.applied) return { data: null, error: { code: "42703", message: "column save_id does not exist" } };
          return { data: db.ledger.find((r) => Object.entries(wanted!).every(([k, v]) => r[k] === v)) ?? null, error: null };
        }
        if (table === "loan_installment_state") {
          const paid = db.ledger.reduce((sum, r) => sum + Number(r.amount), 0);
          return { data: { id: 7, loan_id: 5, amount_remaining: 500 - paid, status: paid >= 500 ? "PAID" : "UPCOMING" }, error: null };
        }
        return { data: ONE_ROW[table] ?? null, error: null };
      };
      const builder: Record<string, unknown> = {
        insert: (rows: Row[]) => ((added = rows[0]), builder),
        match: (by: Row) => ((wanted = by), builder),
        then: (ok: (v: unknown) => unknown, no: (e: unknown) => unknown) => run().then(ok, no),
      };
      for (const name of ["select", "eq", "is", "in", "maybeSingle", "single", "order", "limit"]) builder[name] = () => builder;
      return builder;
    },
  },
}));

const LEDGERS = [
  ["a loan EMI", () => import("@/app/api/loans/[id]/payments/route"), { payment_type: "EMI", installment_id: 7, amount: 500, paid_on: "2026-02-01" }],
  ["private loan interest", () => import("@/app/api/fundings/[id]/entries/route"), { entry_type: "INTEREST_PAID", amount: 500, entry_date: "2026-02-01" }],
  ["a client payment", () => import("@/app/api/clients/[id]/entries/route"), { entry_type: "PAYMENT", amount: 500, entry_date: "2026-02-01" }],
  ["a salary advance", () => import("@/app/api/driver-salaries/[driverId]/entries/route"), { entry_type: "ADVANCE", amount: 500, entry_date: "2026-02-01" }],
] as const;

const A = "11111111-1111-4111-8111-111111111111";
const B = "22222222-2222-4222-8222-222222222222";

beforeEach(() => {
  Object.assign(db, { ledger: [], applied: true, lookupFails: false });
  requireStrictAdminAuth.mockReset().mockResolvedValue(ADMIN_USER);
  logActivity.mockReset();
});

describe.each(LEDGERS)("%s sent twice", (_name, load, body) => {
  const save = async (saveId?: string, id = "5") => {
    const { POST } = (await load()) as unknown as { POST: (r: Request, c: unknown) => Promise<Response> };
    const req = new NextRequest("http://localhost/x", { method: "POST", body: JSON.stringify(body), headers: saveId ? { "X-Save-Id": saveId } : {} });
    const res = await POST(req, { params: Promise.resolve({ id, driverId: id }) });
    return { status: res.status, body: await res.json() };
  };

  it("is recorded once, and the second answer is the first row", async () => {
    const first = await save(A);
    const again = await save(A);
    expect(first.status).toBe(201);
    expect(again).toMatchObject({ status: 200, body: { success: true, data: { already_saved: true } } });
    const row = (data: Row) => (data.payment ?? data.entry) as Row;
    expect(row(again.body.data).id).toBe(row(first.body.data).id);
    expect(db.ledger).toHaveLength(1);
  });

  it("is recorded once when both arrive at the same moment", async () => {
    const both = await Promise.all([save(A), save(A)]);
    expect(both.map((r) => r.status).sort()).toEqual([200, 201]);
    expect(db.ledger).toHaveLength(1);
  });

  it("stops when it cannot tell whether it was saved before", async () => {
    db.lookupFails = true;
    expect((await save(A)).status).toBe(500);
    expect(db.ledger).toHaveLength(0);
  });

  it("still saves before sql/61 is applied", async () => {
    db.applied = false;
    expect((await save(A)).status).toBe(201);
    expect(db.ledger).toHaveLength(1);
  });

  it("still saves without a number (the Flutter app), and ignores one that is not a number", async () => {
    expect((await save()).status).toBe(201);
    expect(db.ledger[0]).not.toHaveProperty("save_id");
    db.ledger = [];
    expect((await save("' or 1=1")).status).toBe(201);
    expect(db.ledger[0]).not.toHaveProperty("save_id");
  });
});

it("keeps two real payments of the same amount apart", async () => {
  const { POST } = await import("@/app/api/driver-salaries/[driverId]/entries/route");
  for (const id of [A, B]) {
    const req = new NextRequest("http://localhost/x", { method: "POST", body: JSON.stringify(LEDGERS[3][2]), headers: { "X-Save-Id": id } });
    expect((await POST(req, { params: Promise.resolve({ driverId: "5" }) })).status).toBe(201);
  }
  expect(db.ledger).toHaveLength(2);
});
