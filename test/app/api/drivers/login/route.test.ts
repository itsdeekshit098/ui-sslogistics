import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { mockSupabaseAdmin } from "@test/supabaseMock";
import { requireStrictAdminAuth } from "@test/authMock";
import { logActivity } from "@test/activityLogMock";
import { ADMIN_USER, forbiddenError, unauthorizedError } from "@test/fixtures";

const auth = {
  createUser: vi.fn(),
  deleteUser: vi.fn(),
  getUserById: vi.fn(),
  listUsers: vi.fn(),
  updateUserById: vi.fn(),
};

const DRIVER = { id: 7, name: "Ravi Kumar", is_active: true };
const user = (over: object = {}) => ({
  id: "auth-7",
  email: "ravi@example.test",
  last_sign_in_at: null,
  app_metadata: { role: "driver", must_change_password: true },
  ...over,
});
const none = { data: null, error: null };
const linked = { data: { user_id: "auth-7" }, error: null };
const PASSWORD = /^[A-Z][a-z][a-z2-9][2-9]-[a-z2-9]{4}-[a-z2-9]{4}$/;

type Method = "GET" | "POST" | "PATCH" | "DELETE";
async function call(method: Method, body?: unknown, id = "7") {
  const route = await import("@/app/api/drivers/[id]/login/route");
  const req = new NextRequest(`http://localhost/api/drivers/${id}/login`, {
    method,
    ...(body === undefined ? {} : { body: typeof body === "string" ? body : JSON.stringify(body) }),
  });
  const res = await route[method](req, { params: Promise.resolve({ id }) });
  return { status: res.status, body: await res.json() };
}

/** The Supabase stand-in, with the auth admin calls beside the tables. */
function db(tables: Parameters<typeof mockSupabaseAdmin>[0]) {
  const supa = mockSupabaseAdmin(tables, { revoke_user_sessions: { data: null, error: null } });
  Object.assign(supa, { auth: { admin: auth } });
  return supa;
}

beforeEach(() => {
  vi.resetAllMocks();
  requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
  auth.createUser.mockResolvedValue({ data: { user: user() }, error: null });
  auth.deleteUser.mockResolvedValue({ error: null });
  auth.getUserById.mockResolvedValue({ data: { user: user() }, error: null });
  auth.updateUserById.mockResolvedValue({ data: { user: user() }, error: null });
  auth.listUsers.mockResolvedValue({ data: { users: [user()] }, error: null });
});

describe("who may manage a driver's login", () => {
  it.each(["GET", "POST", "PATCH", "DELETE"] as const)("%s is for admins only", async (method) => {
    const supa = db({});
    requireStrictAdminAuth.mockRejectedValue(forbiddenError());
    expect((await call(method, method === "POST" ? {} : undefined)).status).toBe(403);
    requireStrictAdminAuth.mockRejectedValue(unauthorizedError());
    expect((await call(method, method === "POST" ? {} : undefined)).status).toBe(401);
    expect(supa.from).not.toHaveBeenCalled();
  });

  it.each(["1.5", "0", "abc", "-1"])("refuses the driver id %s", async (id) => {
    db({});
    for (const method of ["GET", "PATCH", "DELETE"] as const) expect((await call(method, undefined, id)).status).toBe(400);
    expect((await call("POST", { email: "a@b.co" }, id)).status).toBe(400);
  });
});

describe("GET", () => {
  it("says there is no login, also before sql/57 is applied", async () => {
    db({ driver_logins: none });
    expect((await call("GET")).body.data).toEqual({ login: null });
    db({ driver_logins: { data: null, error: { code: "PGRST205" } } });
    expect((await call("GET")).body.data).toEqual({ login: null });
  });

  it("describes the login without its id or any password", async () => {
    db({ driver_logins: linked });
    expect((await call("GET")).body.data).toEqual({
      login: { email: "ravi@example.test", last_sign_in_at: null, first_password: true, blocked: false },
    });
  });
});

describe("POST makes a login", () => {
  it("creates a driver account, links it, and answers the password once", async () => {
    const supa = db({ drivers: { data: DRIVER, error: null }, driver_logins: [none, { error: null }] });
    const { status, body } = await call("POST", { email: "  Ravi@Example.test " });
    expect(status).toBe(201);
    expect(body.data.password).toMatch(PASSWORD);
    expect(auth.createUser).toHaveBeenCalledWith({
      email: "ravi@example.test",
      password: body.data.password,
      email_confirm: true,
      app_metadata: { role: "driver", must_change_password: true },
      user_metadata: { display_name: "Ravi Kumar" },
    });
    expect(supa.from.mock.results.at(-1)!.value.insert).toHaveBeenCalledWith([
      { driver_id: 7, user_id: "auth-7", created_by: ADMIN_USER.id },
    ]);
    expect(logActivity).toHaveBeenCalledWith(expect.objectContaining({ action: "CREATE_DRIVER_LOGIN", recordId: 7 }));
    expect(JSON.stringify(logActivity.mock.calls)).not.toContain(body.data.password);
  });

  it.each([undefined, "", "ravi", "a@b", "a b@c.de", 5, { a: 1 }, `${"a".repeat(250)}@b.co`])("refuses the email %j", async (email) => {
    db({});
    expect((await call("POST", { email })).status).toBe(400);
    expect(auth.createUser).not.toHaveBeenCalled();
  });

  it("refuses a body that isn't an object, an unknown driver, and one not active", async () => {
    db({});
    expect((await call("POST", "{oops")).status).toBe(400);
    db({ drivers: none });
    expect((await call("POST", { email: "a@b.co" })).status).toBe(404);
    db({ drivers: { data: { ...DRIVER, is_active: false }, error: null } });
    expect((await call("POST", { email: "a@b.co" })).status).toBe(400);
    expect(auth.createUser).not.toHaveBeenCalled();
  });

  it("creates nothing while sql/57 is missing, or when they already have one", async () => {
    db({ drivers: { data: DRIVER, error: null }, driver_logins: { data: null, error: { code: "PGRST205" } } });
    expect((await call("POST", { email: "a@b.co" })).body.code).toBe("LOGINS_NOT_READY");
    db({ drivers: { data: DRIVER, error: null }, driver_logins: { data: { id: 1 }, error: null } });
    expect((await call("POST", { email: "a@b.co" })).body.code).toBe("HAS_LOGIN");
    expect(auth.createUser).not.toHaveBeenCalled();
  });

  it("takes back the account it just made when linking fails, as on a double click", async () => {
    db({ drivers: { data: DRIVER, error: null }, driver_logins: [none, { error: { code: "23505" } }] });
    const { status, body } = await call("POST", { email: "a@b.co" });
    expect([status, body.code]).toEqual([409, "HAS_LOGIN"]);
    expect(auth.deleteUser).toHaveBeenCalledWith("auth-7");
  });
});

describe("POST with an email that already has a login", () => {
  const exists = () => auth.createUser.mockResolvedValue({ data: { user: null }, error: { code: "email_exists" } });

  it("offers to link a free driver login, and links it only when asked", async () => {
    exists();
    db({ drivers: { data: DRIVER, error: null }, driver_logins: none });
    const first = await call("POST", { email: "ravi@example.test" });
    expect([first.status, first.body.code]).toEqual([409, "LOGIN_EXISTS"]);

    db({ drivers: { data: DRIVER, error: null }, driver_logins: [none, none, { error: null }] });
    const second = await call("POST", { email: "ravi@example.test", link_existing: true });
    expect(second.status).toBe(201);
    expect(second.body.data.password).toBeUndefined();
    expect(auth.updateUserById).not.toHaveBeenCalled();
    expect(auth.deleteUser).not.toHaveBeenCalled();
    expect(logActivity).toHaveBeenCalledWith(expect.objectContaining({ action: "LINK_DRIVER_LOGIN" }));
  });

  it.each(["admin", "superadmin", "staff", undefined])("never links or changes a login whose role is %s", async (role) => {
    exists();
    auth.listUsers.mockResolvedValue({ data: { users: [user({ app_metadata: { role } })] }, error: null });
    for (const link_existing of [true, false]) {
      const supa = db({ drivers: { data: DRIVER, error: null }, driver_logins: none });
      const { status, body } = await call("POST", { email: "ravi@example.test", link_existing });
      expect(status).toBe(409);
      expect(body.code).toBeUndefined();
      expect(supa.callCount("driver_logins")).toBe(1);
    }
    expect(auth.updateUserById).not.toHaveBeenCalled();
  });

  it("names the driver who already has it", async () => {
    exists();
    db({ drivers: { data: DRIVER, error: null }, driver_logins: [none, { data: { drivers: { name: "Suresh" } }, error: null }] });
    expect((await call("POST", { email: "ravi@example.test" })).body.error).toBe("This email is already the login of Suresh");
  });

  it("turns a removed login back on, but not one a super admin blocked", async () => {
    const banned_until = "2999-01-01T00:00:00Z";
    const off = user({ banned_until, app_metadata: { role: "driver", turned_off: true } });
    auth.listUsers.mockResolvedValue({ data: { users: [off] }, error: null });
    auth.getUserById.mockResolvedValue({ data: { user: off }, error: null });
    db({ drivers: { data: DRIVER, error: null }, driver_logins: [none, none, { error: null }] });
    expect((await call("POST", { email: "ravi@example.test", link_existing: true })).body.data.login.blocked).toBe(false);
    expect(auth.updateUserById).toHaveBeenCalledWith("auth-7", { ban_duration: "none", app_metadata: { turned_off: false } });

    auth.updateUserById.mockClear();
    auth.listUsers.mockResolvedValue({ data: { users: [user({ banned_until })] }, error: null });
    db({ drivers: { data: DRIVER, error: null }, driver_logins: none });
    expect((await call("POST", { email: "ravi@example.test", link_existing: true })).status).toBe(409);
    expect(auth.updateUserById).not.toHaveBeenCalled();
  });
});

describe("POST when Supabase fails without a clear reason", () => {
  beforeEach(() => auth.createUser.mockResolvedValue({ data: { user: null }, error: { code: "unexpected_failure" } }));

  it("reads it as taken when the email was made at the same moment", async () => {
    db({ drivers: { data: DRIVER, error: null }, driver_logins: [none, { data: { drivers: { name: "Ravi Kumar" } }, error: null }] });
    expect((await call("POST", { email: "ravi@example.test" })).status).toBe(409);
  });

  it("is a server error otherwise", async () => {
    auth.listUsers.mockResolvedValue({ data: { users: [] }, error: null });
    db({ drivers: { data: DRIVER, error: null }, driver_logins: none });
    expect((await call("POST", { email: "ravi@example.test" })).status).toBe(500);
  });
});

describe("PATCH makes a new first password", () => {
  it("replaces the old one and signs the driver out", async () => {
    const supa = db({ drivers: { data: DRIVER, error: null }, driver_logins: linked });
    const { status, body } = await call("PATCH");
    expect(status).toBe(200);
    expect(body.data.password).toMatch(PASSWORD);
    expect(auth.updateUserById).toHaveBeenCalledWith("auth-7", {
      password: body.data.password,
      app_metadata: { must_change_password: true },
    });
    expect(supa.rpc).toHaveBeenCalledWith("revoke_user_sessions", { target_user_id: "auth-7" });
    expect(JSON.stringify(logActivity.mock.calls)).not.toContain(body.data.password);
  });

  it("won't touch a login that has since become an office one", async () => {
    auth.getUserById.mockResolvedValue({ data: { user: user({ app_metadata: { role: "superadmin" } }) }, error: null });
    db({ drivers: { data: DRIVER, error: null }, driver_logins: linked });
    expect((await call("PATCH")).status).toBe(409);
    expect(auth.updateUserById).not.toHaveBeenCalled();
  });

  it("404s without a login", async () => {
    db({ drivers: { data: DRIVER, error: null }, driver_logins: none });
    expect((await call("PATCH")).status).toBe(404);
  });
});

describe("DELETE removes a login", () => {
  it("blocks it and ends its sessions before unlinking", async () => {
    const supa = db({ drivers: { data: DRIVER, error: null }, driver_logins: [linked, { error: null }] });
    expect((await call("DELETE")).status).toBe(200);
    expect(auth.updateUserById).toHaveBeenCalledWith("auth-7", { ban_duration: "876600h", app_metadata: { turned_off: true } });
    expect(supa.rpcCallCount("revoke_user_sessions")).toBe(1);
    expect(supa.callCount("driver_logins")).toBe(2);
    expect(auth.deleteUser).not.toHaveBeenCalled();
  });

  it("keeps the link when the login can't be blocked", async () => {
    auth.updateUserById.mockResolvedValue({ data: null, error: new Error("down") });
    const supa = db({ drivers: { data: DRIVER, error: null }, driver_logins: linked });
    expect((await call("DELETE")).status).toBe(500);
    expect(supa.callCount("driver_logins")).toBe(1);
  });

  it("unlinks an office login without blocking it", async () => {
    auth.getUserById.mockResolvedValue({ data: { user: user({ app_metadata: { role: "staff" } }) }, error: null });
    db({ drivers: { data: DRIVER, error: null }, driver_logins: [linked, { error: null }] });
    expect((await call("DELETE")).status).toBe(200);
    expect(auth.updateUserById).not.toHaveBeenCalled();
  });
});
