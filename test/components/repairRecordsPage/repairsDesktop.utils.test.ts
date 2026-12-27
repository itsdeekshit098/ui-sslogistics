import { describe, expect, it } from "vitest";
import { openRepairs, type OpenRow } from "@/app/api/repair-records/repair.open";
import { offRoadText, stillOpenText } from "@/components/repairRecordsPage/repairsDesktop.utils";

const row = (vehicle_id: number, repair_date: string, status: string, issue = "Brakes"): OpenRow => ({ vehicle_id, repair_date, issues: [issue], category: "mechanical", vehicles: { vehicle_number: "TS08UA7733", status } });

describe("what is still open", () => {
  it("says so when everything is fixed", () => {
    const open = openRepairs([]);
    expect(stillOpenText(open)).toBe("Everything is fixed");
    expect(offRoadText(open, "2026-12-24").value).toBe("None");
  });

  it("counts a vehicle once however many repairs it has, since its first", () => {
    const open = openRepairs([row(2, "2026-11-01", "Active", "Horn"), row(1, "2026-12-20", "Maintenance"), row(1, "2026-12-22", "Maintenance")]);
    expect(open.still_open.count).toBe(3);
    expect(stillOpenText(open).replace(/\u00a0/g, " ")).toBe("Oldest: Horn, TS 08 UA 7733");
    expect(open.off_road).toEqual({ vehicles: 1, since: "2026-12-20" });
    expect(offRoadText(open, "2026-12-24")).toEqual({ value: "1 vehicle", sub: "4 days so far" });
  });
});
