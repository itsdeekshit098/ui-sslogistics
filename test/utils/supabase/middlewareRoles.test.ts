import { readdirSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import type { UserRole } from "@/lib/routePermissions";

const getCachedUser = vi.fn();
vi.mock("@supabase/ssr", () => ({ createServerClient: () => ({}) }));
vi.mock("@/utils/supabase/userCache", () => ({ getCachedUser: (...a: unknown[]) => getCachedUser(...a) }));
vi.mock("@/lib/systemSettings", () => ({ getMaintenanceStatus: async () => ({ maintenanceMode: false, message: null }) }));

import { updateSession } from "@/utils/supabase/middleware";

const ROLES: UserRole[] = ["superadmin", "admin", "staff", "driver"];

/**
 * Who may open each page, written out by hand on purpose: a page left out of
 * PAGE_ROLE_MAP is open to every role, and this is where that is noticed.
 */
const WHO: Record<string, UserRole[]> = {
  "/admin": ROLES,
  "/admin/attendance": ROLES,
  "/admin/diesel-records": ROLES,
  "/admin/notifications": ROLES,
  "/admin/search": ROLES,
  // Never drawn: external trips sends people on to Trips, and next.config.ts
  // sends the three unfinished ones to Home.
  "/admin/external-trips": ROLES,
  "/admin/trip-sheets": ROLES,
  "/admin/trip-sheets/new": ROLES,
  "/admin/reports": ROLES,
  "/admin/drivers": ["superadmin", "admin", "staff"],
  "/admin/entities": ["superadmin", "admin", "staff"],
  "/admin/repair-records": ["superadmin", "admin", "staff"],
  "/admin/technicians": ["superadmin", "admin", "staff"],
  "/admin/notifications/settings": ["superadmin", "admin", "staff"],
  "/admin/trip-bookings": ["superadmin", "admin", "staff"],
  "/admin/vehicle-owners": ["superadmin", "admin", "staff"],
  "/admin/vehicles": ["superadmin", "admin", "staff"],
  "/admin/vehicles/[id]": ["superadmin", "admin", "staff"],
  "/admin/activity-log": ["superadmin", "admin"],
  "/admin/bank-accounts": ["superadmin", "admin"],
  "/admin/clients": ["superadmin", "admin"],
  "/admin/clients/[id]": ["superadmin", "admin"],
  "/admin/fundings/[id]": ["superadmin", "admin"],
  "/admin/loans": ["superadmin", "admin"],
  "/admin/loans/[id]": ["superadmin", "admin"],
  "/admin/salaries": ["superadmin", "admin"],
  "/admin/ui-library": ["superadmin", "admin"],
  "/admin/ui-library/frame": ["superadmin", "admin"],
  "/admin/warranty": ["superadmin", "admin"],
  "/admin/sessions": ["superadmin"],
  "/admin/settings": ["superadmin"],
};

beforeEach(() => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "http://supabase.test";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon";
});

it("every admin page has its roles written down here", () => {
  const pages = readdirSync("src/app/admin", { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith("page.tsx"))
    .map((file) => `/admin/${file.replace(/\/?page\.tsx$/, "")}`.replace(/\/$/, ""));
  expect(pages.sort()).toEqual(Object.keys(WHO).sort());
});

describe.each(ROLES)("a %s", (role) => {
  beforeEach(() => getCachedUser.mockResolvedValue({ id: "u1", app_metadata: { role } }));

  it.each(Object.keys(WHO))("at %s", async (page) => {
    const path = page.replace("[id]", "7");
    const res = await updateSession(new NextRequest(`http://localhost${path}`));
    const to = res.headers.get("location");
    expect(to && new URL(to).pathname + new URL(to).search).toBe(
      WHO[page].includes(role) ? null : `/admin?denied=${encodeURIComponent(path)}`,
    );
  });
});

it("nobody signed out gets in", async () => {
  getCachedUser.mockResolvedValue(null);
  for (const page of Object.keys(WHO)) {
    const res = await updateSession(new NextRequest(`http://localhost${page.replace("[id]", "7")}`));
    expect(new URL(res.headers.get("location") ?? "http://none/").pathname, page).toBe("/login");
  }
});
