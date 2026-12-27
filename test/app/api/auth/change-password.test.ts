import { beforeEach, describe, expect, it, vi } from "vitest";

const getUser = vi.fn();
const updateUser = vi.fn();
const refreshSession = vi.fn();
const updateUserById = vi.hoisted(() => vi.fn());
vi.mock("@/utils/supabase/server", () => ({
  createClient: async () => ({ auth: { getUser, updateUser, refreshSession } }),
}));
vi.mock("@/lib/supabase", () => ({ supabaseAdmin: { auth: { admin: { updateUserById } } } }));

import { POST } from "@/app/api/auth/change-password/route";

const signedIn = (must: boolean | undefined) =>
  getUser.mockResolvedValue({ data: { user: { id: "u1", app_metadata: { role: "driver", must_change_password: must } } }, error: null });
const send = async (body: unknown) => {
  const res = await POST(new Request("http://localhost/api/auth/change-password", { method: "POST", body: JSON.stringify(body) }));
  return { status: res.status, body: await res.json() };
};

beforeEach(() => {
  vi.resetAllMocks();
  signedIn(true);
  updateUser.mockResolvedValue({ error: null });
  updateUserById.mockResolvedValue({ error: null });
});

describe("POST /api/auth/change-password", () => {
  it("saves the new password, then lifts the first-password mark and renews the session", async () => {
    expect((await send({ password: "my own one" })).status).toBe(200);
    expect(updateUser).toHaveBeenCalledWith({ password: "my own one" });
    expect(updateUserById).toHaveBeenCalledWith("u1", { app_metadata: { must_change_password: false } });
    expect(refreshSession).toHaveBeenCalled();
  });

  it("is only for someone still on a first password", async () => {
    signedIn(false);
    expect((await send({ password: "my own one" })).status).toBe(403);
    signedIn(undefined);
    expect((await send({ password: "my own one" })).status).toBe(403);
    getUser.mockResolvedValue({ data: { user: null }, error: null });
    expect((await send({ password: "my own one" })).body.code).toBe("SESSION_INVALID");
    expect(updateUser).not.toHaveBeenCalled();
  });

  it.each([undefined, "", "short", 12345678, "é".repeat(40)])("refuses the password %j", async (password) => {
    expect((await send({ password })).status).toBe(400);
    expect(updateUser).not.toHaveBeenCalled();
  });

  it.each(["same_password", "weak_password", "reauthentication_needed"])("explains %s, and keeps the mark", async (code) => {
    updateUser.mockResolvedValue({ error: { code } });
    expect((await send({ password: "my own one" })).status).toBe(400);
    expect(updateUserById).not.toHaveBeenCalled();
  });

  it("tries the mark twice, then says so", async () => {
    updateUserById.mockResolvedValue({ error: new Error("down") });
    expect((await send({ password: "my own one" })).status).toBe(500);
    expect(updateUserById).toHaveBeenCalledTimes(2);
  });
});
