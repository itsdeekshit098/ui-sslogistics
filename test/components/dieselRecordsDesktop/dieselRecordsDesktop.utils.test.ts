import { describe, expect, it } from "vitest";
import { litresProblem, mileageCell } from "@/components/dieselRecordsDesktop/dieselRecordsDesktop.utils";

describe("mileageCell", () => {
  it("is low only under the vehicle's expected figure", () => {
    expect(mileageCell({ kml: 4.2, expected_kml: 5 })).toEqual({ text: "4.20 km/L", low: true });
    expect(mileageCell({ kml: 5, expected_kml: 5 }).low).toBe(false);
    expect(mileageCell({ kml: 2, expected_kml: null }).low).toBe(false);
    expect(mileageCell({ kml: null, expected_kml: 5 })).toEqual({ text: "—", low: false });
  });
});

describe("litresProblem", () => {
  const fill = (fuel_litres: number, fill_type: "full" | "partial", tank_capacity: number | null = 100) => ({ fuel_litres, fill_type, vehicles: { tank_capacity } }) as Parameters<typeof litresProblem>[0];
  it("flags more than the tank holds and a tiny full tank", () => {
    expect(litresProblem(fill(120, "partial"))).toBe("Tank holds 100 L");
    expect(litresProblem(fill(20, "full"))).toBe("Little for a full tank");
    expect(litresProblem(fill(20, "partial"))).toBeNull();
    expect(litresProblem(fill(500, "full", null))).toBeNull();
  });
});
