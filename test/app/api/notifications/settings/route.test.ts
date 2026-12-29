import { beforeEach, describe, expect, it } from "vitest";
import { mockSupabaseAdmin } from "@test/supabaseMock";
import { requireAdminAuth } from "@test/authMock";
import { ADMIN_USER, forbiddenError } from "@test/fixtures";

const load = () => import("@/app/api/notifications/settings/route");
const put = (body: unknown) => new Request("http://localhost/api/notifications/settings", { method: "PUT", body: typeof body === "string" ? body : JSON.stringify(body) });
const DEFAULTS = { coming_up: true, others: false, show_amounts: true };
const NO_TABLE = { data: null, error: { code: "PGRST205" } };

beforeEach(() => {
  requireAdminAuth.mockReset();
  requireAdminAuth.mockResolvedValue(ADMIN_USER);
});

describe("/api/notifications/settings", () => {
  it("is for the office only", async () => {
    requireAdminAuth.mockRejectedValue(forbiddenError());
    mockSupabaseAdmin({});
    const { GET, PUT } = await load();
    expect((await GET()).status).toBe(403);
    expect((await PUT(put({ others: true }))).status).toBe(403);
  });

  it("answers the defaults for someone who changed nothing, and before the table exists", async () => {
    mockSupabaseAdmin({ notification_settings: [{ data: null, error: null }, NO_TABLE] });
    const { GET } = await load();
    expect((await (await GET()).json()).data).toEqual(DEFAULTS);
    expect((await (await GET()).json()).data).toEqual(DEFAULTS);
  });

  it("does not hide a failed read behind the defaults", async () => {
    mockSupabaseAdmin({ notification_settings: { data: null, error: { code: "57014", message: "timeout" } } });
    const { GET } = await load();
    expect((await GET()).status).toBe(500);
  });

  it("saves only what was sent, for the person asking", async () => {
    const supa = mockSupabaseAdmin({ notification_settings: { data: { ...DEFAULTS, others: true }, error: null } });
    const { PUT } = await load();
    const res = await PUT(put({ others: true, user_id: "someone-else", nonsense: 1 }));
    expect((await res.json()).data).toEqual({ ...DEFAULTS, others: true });
    const sent = supa.from.mock.results[0].value.upsert.mock.calls[0][0];
    expect(sent).toEqual({ user_id: ADMIN_USER.id, others: true, updated_at: expect.any(String) });
  });

  it.each([["{"], [[]], [{}], [{ late: false }], [{ others: "false" }], [{ others: null }], [{ show_amounts: 0 }]])("refuses %j", async (body) => {
    mockSupabaseAdmin({});
    const { PUT } = await load();
    expect((await PUT(put(body))).status).toBe(400);
  });

  it("says so when the table is not there yet", async () => {
    mockSupabaseAdmin({ notification_settings: NO_TABLE });
    const { PUT } = await load();
    expect((await PUT(put({ others: true }))).status).toBe(503);
  });
});
