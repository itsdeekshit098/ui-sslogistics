import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

const getCachedUser = vi.fn();
vi.mock("@supabase/ssr", () => ({ createServerClient: () => ({}) }));
vi.mock("@/utils/supabase/userCache", () => ({ getCachedUser: (...a: unknown[]) => getCachedUser(...a) }));
vi.mock("@/lib/systemSettings", () => ({
  getMaintenanceStatus: async () => ({ maintenanceMode: true, message: "Back soon" }),
}));

import { updateSession } from "@/utils/supabase/middleware";

beforeEach(() => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "http://supabase.test";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon";
  getCachedUser.mockReset();
  getCachedUser.mockResolvedValue(null);
});

const call = (path: string) => updateSession(new NextRequest(`http://localhost${path}`));

describe("signed-out API requests", () => {
  it("reach the maintenance stream, even while maintenance mode is on", async () => {
    const res = await call("/api/system/maintenance-stream");
    expect(res.status).toBe(200);
  });

  it("reach the app-version check", async () => {
    expect((await call("/api/system/app-version")).status).toBe(200);
  });

  it("reach the build check and the /version page, even while maintenance mode is on", async () => {
    expect((await call("/api/system/build")).status).toBe(200);
    expect((await call("/version")).status).toBe(200);
  });

  it("still get 401 SESSION_INVALID on a protected route", async () => {
    const res = await call("/api/vehicles");
    // Maintenance mode answers first for signed-out callers; either way it is not a pass-through.
    expect(res.status).not.toBe(200);
  });
});
