import { describe, expect, it } from "vitest";
import { deniedPage, deniedReason } from "@/lib/pageAccess";
import { roleLabel } from "@/lib/roleLabels";

describe("deniedPage", () => {
  it("is the page only when the role really can't open it", () => {
    expect(deniedPage("/admin/salaries", "staff")).toBe("/admin/salaries");
    expect(deniedPage("/admin/loans/4", "driver")).toBe("/admin/loans/4");
    expect(deniedPage("/admin/salaries", "admin")).toBeNull();
  });

  it("ignores anything that isn't a page address, and a role not known yet", () => {
    expect(deniedPage("/admin/<b>x</b>", "staff")).toBeNull();
    expect(deniedPage("https://x.example", "staff")).toBeNull();
    expect(deniedPage(null, "staff")).toBeNull();
    expect(deniedPage("/admin/salaries", null)).toBeNull();
  });
});

describe("deniedReason", () => {
  it.each([
    ["/admin/salaries", "Salaries are for admins only. Ask an admin if you need it."],
    ["/admin/loans/4", "Loans are for admins only. Ask an admin if you need it."],
    ["/admin/warranty", "Warranty is for admins only. Ask an admin if you need it."],
    ["/admin/vehicles", "Vehicles are for the office only. Ask the office if you need it."],
    ["/admin/sessions", "Sessions are for the super admin only. Ask them if you need it."],
    ["/admin/ui-library", "This page is for admins only. Ask an admin if you need it."],
  ])("%s", (path, words) => {
    expect(deniedReason(path)).toBe(words);
  });
});

it("roleLabel names each role as people say it", () => {
  expect(["superadmin", "admin", "staff", "driver", null].map(roleLabel)).toEqual(["Super admin", "Admin", "Staff", "Driver", undefined]);
});
