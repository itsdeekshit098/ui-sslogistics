import { describe, expect, it } from "vitest";
import { driverChoices, tripDaysLabel } from "@/components/assignDriverSheet/assignDriverSheet.utils";
import type { Driver } from "@/components/driversPage/driversPage.types";

const driver = (id: number, name: string, extra: Partial<Driver> = {}): Driver => ({
  id,
  name,
  phone: null,
  place: null,
  dl_number: null,
  photo_url: null,
  is_active: true,
  created_at: "",
  updated_at: "",
  ...extra,
});
const TODAY = "2026-12-08";
const DRIVERS = [driver(1, "Ravi", { place: "Medchal", phone: "9876543210" }), driver(2, "Imran"), driver(3, "Gone", { is_active: false })];
const BUSY = [
  { driver_id: 2, trip: { id: 8, from_location: "Kukatpally", to_location: "Shamshabad", start_date: "2026-12-20", end_date: null } },
  { driver_id: 3, trip: { id: 9, from_location: "A", to_location: "B", start_date: "2026-12-20", end_date: null } },
];

describe("driverChoices", () => {
  it("puts free drivers first, names a busy one's trip, and leaves out the inactive", () => {
    const { free, taken } = driverChoices(DRIVERS, BUSY, "", TODAY);
    expect(free.map((c) => [c.driver.id, c.line])).toEqual([[1, "Medchal · 9876543210"]]);
    expect(taken.map((c) => [c.driver.id, c.line])).toEqual([[2, "On a trip Sun 20 Dec: Kukatpally → Shamshabad"]]);
  });

  it("searches name, place and number", () => {
    expect(driverChoices(DRIVERS, [], "medch", TODAY).free).toHaveLength(1);
    expect(driverChoices(DRIVERS, [], "543", TODAY).free).toHaveLength(1);
    expect(driverChoices(DRIVERS, [], "zz", TODAY).free).toHaveLength(0);
  });
});

it("tripDaysLabel reads an end before the start as one day", () => {
  expect(tripDaysLabel({ start_date: "2026-12-12", end_date: "2026-12-14" }, TODAY)).toBe("Sat 12 – Mon 14 Dec");
  expect(tripDaysLabel({ start_date: "2026-12-12", end_date: null }, TODAY)).toBe("Sat 12 Dec");
});
