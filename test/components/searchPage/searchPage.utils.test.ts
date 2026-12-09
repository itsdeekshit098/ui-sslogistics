import { describe, it, expect } from "vitest";
import { scopesFor, searchHref } from "@/components/searchPage";

describe("phone search", () => {
  it("offers only the lists a role can open", () => {
    expect(scopesFor("admin").map((s) => s.id)).toEqual(["trips", "vehicles", "drivers", "clients", "loans"]);
    expect(scopesFor("staff").map((s) => s.id)).toEqual(["trips", "vehicles", "drivers"]);
    expect(scopesFor("driver")).toEqual([]);
    expect(scopesFor(null)).toEqual([]);
  });

  it("opens the list with what was typed, trimmed, encoded and capped", () => {
    expect(searchHref("/admin/vehicles", "  TS 09 ")).toBe("/admin/vehicles?search=TS+09");
    expect(searchHref("/admin/clients", "A&B")).toBe("/admin/clients?search=A%26B");
    expect(searchHref("/admin/drivers", "   ")).toBeNull();
    expect(searchHref("/admin/drivers", "x".repeat(150))).toBe(`/admin/drivers?search=${"x".repeat(100)}`);
  });
});
