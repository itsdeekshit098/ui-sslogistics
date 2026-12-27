import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const getCachedUser = vi.fn();
vi.mock("@supabase/ssr", () => ({ createServerClient: () => ({}) }));
vi.mock("@/utils/supabase/userCache", () => ({ getCachedUser: (...a: unknown[]) => getCachedUser(...a) }));
vi.mock("@/lib/systemSettings", () => ({ getMaintenanceStatus: async () => ({ maintenanceMode: false, message: null }) }));

import { updateSession } from "@/utils/supabase/middleware";

const signIn = (must: boolean) => getCachedUser.mockResolvedValue({ id: "u1", app_metadata: { role: "driver", must_change_password: must } });
const open = async (path: string) => {
  const res = await updateSession(new NextRequest(`http://localhost${path}`));
  const to = res.headers.get("location");
  return { status: res.status, to: to && new URL(to).pathname, code: res.status === 403 ? (await res.json()).code : undefined };
};

beforeEach(() => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "http://supabase.test";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon";
});

describe("someone still on their first password", () => {
  beforeEach(() => signIn(true));

  it.each(["/api/driver-attendance", "/api/diesel-records", "/api/home/summary", "/api/vehicles", "/api/notifications/stream"])(
    "is refused %s",
    async (path) => {
      expect(await open(path)).toMatchObject({ status: 403, code: "PASSWORD_CHANGE_REQUIRED" });
    },
  );

  it.each(["/admin", "/admin/attendance?view=month"])("is sent from %s to choose their own", async (path) => {
    expect((await open(path)).to).toBe("/change-password");
  });

  it.each(["/change-password", "/api/auth/change-password", "/api/auth/session", "/api/auth/signout"])("may open %s", async (path) => {
    expect(await open(path)).toMatchObject({ status: 200, to: null });
  });
});

describe("the change-password page", () => {
  it("sends everyone else away", async () => {
    signIn(false);
    expect((await open("/change-password")).to).toBe("/admin");
    getCachedUser.mockResolvedValue(null);
    expect((await open("/change-password")).to).toBe("/login");
  });
});
