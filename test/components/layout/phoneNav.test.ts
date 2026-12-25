import { describe, expect, it } from "vitest";
import { navSections, phoneNavSections } from "@/components/layout/navConfig";
import { bottomNavItems } from "@/components/layout/mobileBottomNav/mobileBottomNav.constants";
import type { UserRole } from "@/lib/routePermissions";

const groups = (role: UserRole) =>
  Object.fromEntries(
    phoneNavSections(role, bottomNavItems(role).map((t) => t.href)).map((g) => [g.label, g.tiles.map((t) => t.label)]),
  );

describe("the More screen's groups", () => {
  it("gives an admin the four groups in order, without Trips, which is a tab", () => {
    expect(groups("superadmin")).toEqual({
      Vehicles: ["All vehicles", "Diesel", "Repairs", "Warranty"],
      People: ["Drivers", "Attendance", "Salaries", "Mechanics"],
      Money: ["Loans", "Clients", "Firms", "Banks"],
      Admin: ["Activity", "Sessions", "Settings"],
    });
  });

  it("shows staff and drivers no money", () => {
    for (const role of ["staff", "driver"] as const) {
      const labels = Object.values(groups(role)).flat();
      for (const hidden of ["Loans", "Clients", "Banks", "Salaries", "Sessions"]) expect(labels).not.toContain(hidden);
    }
  });

  it("keeps Trips for a role without the Trips tab", () => {
    expect(phoneNavSections("admin", ["/admin"])[0].tiles[0].label).toBe("Trips");
  });

  it("keeps red for problems: repairs and warranty are violet", () => {
    const tone = (href: string) => navSections.flatMap((s) => s.items).find((i) => i.href === href)?.tone;
    expect(tone("/admin/repair-records")).toBe("violet");
    expect(tone("/admin/warranty")).toBe("violet");
  });
});
