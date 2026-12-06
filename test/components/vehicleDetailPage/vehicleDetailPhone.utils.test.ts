import { describe, expect, it } from "vitest";
import type { Vehicle } from "@/components/vehiclesPage/vehiclesPage.types";
import { daysUntil, expiryTile, vehiclePapers, vehicleSubLine } from "@/components/vehicleDetailPage/vehicleDetailPhone.utils";

const TODAY = "2026-12-04";
const base = {
  id: 1, vehicle_number: "TN 09 AB 1234", vehicle_type: "TRUCK", truck_type: "TIPPER_TRUCK", seating_capacity: null, company: "Tata", model: "Signa",
  status: "Active", owner_type: "OWN", owner_name: null,
} as unknown as Vehicle;

describe("vehicle detail on a phone", () => {
  it("counts days either side of today", () => {
    expect(daysUntil("2026-12-16", TODAY)).toBe(12);
    expect(daysUntil("2026-12-01", TODAY)).toBe(-3);
  });

  it("describes the vehicle in one line, leaving out a missing detail", () => {
    expect(vehicleSubLine(base)).toBe("Truck · Tipper Truck · Own");
    expect(vehicleSubLine({ ...base, truck_type: null } as Vehicle)).toBe("Truck · Own");
  });

  it("says how long a paper has left, loudest when it has ended", () => {
    expect(expiryTile(null, null, TODAY)).toEqual({ value: "Not set", tone: "neutral" });
    expect(expiryTile("expiring_soon", "2026-12-16", TODAY)).toMatchObject({ subtext: "in 12 days", tone: "warning" });
    expect(expiryTile("expired", "2026-12-01", TODAY)).toMatchObject({ subtext: "ended 3 days ago", tone: "critical" });
    expect(expiryTile("active", "2027-03-03", TODAY)).toMatchObject({ subtext: "89 days left", tone: "neutral" });
  });

  it("lists FC and insurance on their own and the other four together", () => {
    const v = { ...base, fc_url: "a", fc_end_date: "2026-12-16", fc_status: "expiring_soon", rc_url: "r", tax_url: "t" } as unknown as Vehicle;
    const { papers, uploaded, total } = vehiclePapers(v);
    expect(papers.map((p) => p.badge?.label ?? null)).toEqual(["Due soon", null, null]);
    expect(papers[1].line).toBe("Not uploaded");
    expect(papers[2].line).toBe("2 of 4 files · missing permit, pollution");
    expect([uploaded, total]).toEqual([3, 6]);
  });
});
