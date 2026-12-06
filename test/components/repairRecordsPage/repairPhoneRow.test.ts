import { describe, expect, it } from "vitest";
import { repairTitle } from "@/components/repairRecordsPage/repairPhoneRow";

describe("repairTitle", () => {
  it("joins the issues as one line", () => {
    expect(repairTitle({ issues: ["Brake pads", "Wheel alignment"], category: "mechanical" })).toBe("Brake pads, wheel alignment");
  });

  it("uses the category when no issue was picked", () => {
    expect(repairTitle({ issues: [" "], category: "electrical" })).toBe("Electrical");
  });
});
