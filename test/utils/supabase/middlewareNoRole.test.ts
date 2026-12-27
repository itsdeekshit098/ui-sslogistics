import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const getCachedUser = vi.fn();
const createServerClient = vi.fn((...args: unknown[]) => ({ args }));
vi.mock("@supabase/ssr", () => ({ createServerClient: (...a: unknown[]) => createServerClient(...a) }));
vi.mock("@/utils/supabase/userCache", () => ({ getCachedUser: (...a: unknown[]) => getCachedUser(...a) }));
vi.mock("@/lib/systemSettings", () => ({ getMaintenanceStatus: async () => ({ maintenanceMode: false, message: null }) }));

import { updateSession } from "@/utils/supabase/middleware";

const open = (path: string) => updateSession(new NextRequest(`http://localhost${path}`));

beforeEach(() => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "http://supabase.test";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon";
  getCachedUser.mockResolvedValue({ id: "u1", email: "someone@test.com", app_metadata: {} });
});

describe("someone signed in without a role", () => {
  it.each(["/api/auth/session", "/api/auth/signout"])("may still reach %s, which /unauthorized needs", async (path) => {
    expect((await open(path)).status).toBe(200);
  });

  it.each(["/api/vehicles", "/api/auth/change-password"])("is refused %s", async (path) => {
    expect((await open(path)).status).toBe(403);
  });

  it("is sent to /unauthorized without their email in the address", async () => {
    const to = new URL((await open("/admin/loans?x=1")).headers.get("location")!);
    expect(to.pathname + to.search).toBe("/unauthorized");
  });
});

it("keeps the sign-in cookies away from scripts on the page", async () => {
  await open("/admin");
  const options = createServerClient.mock.calls.at(-1)![2] as { cookieOptions: Record<string, unknown> };
  expect(options.cookieOptions).toMatchObject({ httpOnly: true, sameSite: "lax", path: "/" });
});
