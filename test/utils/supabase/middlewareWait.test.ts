import { expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const getMaintenanceStatus = vi.fn(async () => ({ maintenanceMode: false, message: null }));
let answer!: (user: unknown) => void;
vi.mock("@supabase/ssr", () => ({ createServerClient: () => ({}) }));
vi.mock("@/utils/supabase/userCache", () => ({ getCachedUser: () => new Promise((resolve) => { answer = resolve; }) }));
vi.mock("@/lib/systemSettings", () => ({ getMaintenanceStatus: () => getMaintenanceStatus() }));

import { updateSession } from "@/utils/supabase/middleware";

it("asks about maintenance while it still waits to hear who is signed in", async () => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "http://supabase.test";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon";
  const page = updateSession(new NextRequest("http://localhost/admin"));
  expect(getMaintenanceStatus).toHaveBeenCalledTimes(1);
  answer({ id: "u1", app_metadata: { role: "admin" } });
  expect((await page).status).toBe(200);
  expect(getMaintenanceStatus).toHaveBeenCalledTimes(1);
});
