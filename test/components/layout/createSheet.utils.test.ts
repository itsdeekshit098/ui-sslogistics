import { describe, it, expect } from "vitest";
import { CREATE_ITEMS, createItemsFor } from "@/components/layout/createSheet";

const ids = (role: Parameters<typeof createItemsFor>[1]) => createItemsFor(CREATE_ITEMS, role).map((i) => i.id);

describe("the + sheet by role", () => {
  it("offers admins all eight, in the design's order", () => {
    expect(ids("admin")).toEqual(["booking", "completed", "attendance", "diesel", "repair", "client", "emi", "advance"]);
    expect(ids("superadmin")).toHaveLength(8);
  });

  it("offers staff no money and no attendance marking", () => {
    expect(ids("staff")).toEqual(["booking", "completed", "diesel", "repair"]);
  });

  it("offers drivers a diesel fill only, and a signed-out user nothing", () => {
    expect(ids("driver")).toEqual(["diesel"]);
    expect(ids(null)).toEqual([]);
  });
});
