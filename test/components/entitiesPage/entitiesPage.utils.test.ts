import { describe, expect, it } from "vitest";
import { entityLine } from "@/components/entitiesPage/entitiesPage.utils";

describe("entityLine", () => {
  it("says what it is and how many vehicles are in its name", () => {
    expect(entityLine({ entity_kind: "FIRM", vehicle_count: 5 })).toBe("Firm · 5 vehicles");
    expect(entityLine({ entity_kind: "PERSON", vehicle_count: 1 })).toBe("Person · 1 vehicle");
    expect(entityLine({ entity_kind: "PERSON", vehicle_count: 0 })).toBe("Person · no vehicles");
  });
});
