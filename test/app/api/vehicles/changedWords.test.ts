import { describe, expect, it } from "vitest";
import { changedWords } from "@/app/api/vehicles/changed-words.utils";

const before = { status: "Active", model: "407", insurance_end_date: "2026-12-01", tank_capacity: 60, truck_type: null };

describe("what an edit changed", () => {
  it.each([
    [{ ...before, insurance_end_date: "2027-12-01" }, "Insurance date"],
    [{ ...before, insurance_start_date: "2026-12-02", insurance_end_date: "2027-12-01" }, "Insurance date"],
    [{ ...before, status: "Idle", model: "709" }, "Model and status"],
    [{ ...before, status: "Idle", model: "709", tank_capacity: 70 }, "Status and 2 more"],
    [{ ...before, tank_capacity: "60", truck_type: "", updated_by: "u1" }, "Vehicle details"],
    [{ ...before, truck_type: "OPEN" }, "Vehicle details"],
  ])("%j", (sent, words) => {
    const said = changedWords(before, sent);
    if (words === "Model and status") expect(["Model and status", "Status and model"]).toContain(said);
    else expect(said).toBe(words);
  });

  it("claims nothing without the row as it was", () => {
    expect(changedWords(null, { status: "Idle" })).toBe("Vehicle details");
  });
});
