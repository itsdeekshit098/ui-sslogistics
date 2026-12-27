import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

const getCachedUser = vi.fn();
vi.mock("@supabase/ssr", () => ({ createServerClient: () => ({}) }));
vi.mock("@/utils/supabase/userCache", () => ({ getCachedUser: (...a: unknown[]) => getCachedUser(...a) }));
vi.mock("@/lib/systemSettings", () => ({
  getMaintenanceStatus: async () => ({ maintenanceMode: false, message: null }),
}));

import { AuthUnavailableError } from "@/lib/authOutage";
import { updateSession } from "@/utils/supabase/middleware";

beforeEach(() => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "http://supabase.test";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon";
  getCachedUser.mockReset();
  getCachedUser.mockResolvedValue(null);
});

function open(path: string, cookie?: string) {
  const req = new NextRequest(`http://localhost${path}`, cookie ? { headers: { cookie } } : undefined);
  return updateSession(req);
}

describe("a signed-out visit to an admin page", () => {
  it("goes to sign-in saying the session ended when an old sign-in cookie is left", async () => {
    const res = await open("/admin/vehicles?tab=all", "sb-abc-auth-token=stale");
    const to = new URL(res.headers.get("location")!);
    expect(to.pathname).toBe("/login");
    expect(to.search).toBe("?reason=session_expired&next=%2Fadmin%2Fvehicles%3Ftab%3Dall");
  });

  it("goes to sign-in with no reason for someone who was never signed in", async () => {
    const res = await open("/admin");
    const to = new URL(res.headers.get("location")!);
    expect(to.pathname).toBe("/login");
    expect(to.search).toBe("");
  });
});

describe("when Supabase can't be reached", () => {
  beforeEach(() => {
    getCachedUser.mockRejectedValue(new AuthUnavailableError());
  });

  it("refuses an API call without calling the session dead", async () => {
    const res = await open("/api/vehicles", "sb-abc-auth-token=live");
    expect(res.status).toBe(503);
    expect((await res.json()).code).toBe("AUTH_UNAVAILABLE");
  });

  it("still never opens an admin page, and does not claim the session ended", async () => {
    const to = new URL((await open("/admin/loans", "sb-abc-auth-token=live")).headers.get("location")!);
    expect(to.pathname + to.search).toBe("/login?next=%2Fadmin%2Floans");
  });
});

describe("a page the role may not open", () => {
  it("goes to Home naming the page, without its search", async () => {
    getCachedUser.mockResolvedValue({ id: "u", app_metadata: { role: "staff" } });
    const to = new URL((await open("/admin/salaries?month=2026-12")).headers.get("location")!);
    expect(to.pathname + to.search).toBe("/admin?denied=%2Fadmin%2Fsalaries");
  });
});
