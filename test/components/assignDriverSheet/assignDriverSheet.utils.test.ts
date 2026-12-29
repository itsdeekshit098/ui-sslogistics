import { describe, expect, it } from "vitest";
import { busyDaysQuery, driverChoices, tripDaysLabel, vehicleChoices } from "@/components/assignDriverSheet/assignDriverSheet.utils";
import type { VehicleSummary } from "@/store/vehiclesSlice";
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
    expect(free.map((c) => [c.id, c.line])).toEqual([[1, "Medchal · 9876543210"]]);
    expect(taken.map((c) => [c.id, c.line])).toEqual([[2, "On a trip Sun 20 Dec: Kukatpally → Shamshabad"]]);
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

describe("vehicleChoices", () => {
  const vehicle = (id: number, vehicle_number: string, extra: Partial<VehicleSummary> = {}): VehicleSummary => ({
    id, vehicle_number, vehicle_type: "BUS", seating_capacity: 40, company: "Eicher", model: "Pro", status: "Active", fuel_type: null, expected_kml: null, tank_capacity: null, ...extra,
  });
  const FLEET = [vehicle(1, "TS09UA0001", { status: "Maintenance" }), vehicle(2, "TS09UB4521"), vehicle(3, "TS09UC0003", { seating_capacity: 25 }), vehicle(4, "TS09UD0004")];
  const ON_TRIP = [{ vehicle_id: 4, trip: BUSY[0].trip }];

  it("puts ready ones first, and warns about maintenance, too few seats and another trip", () => {
    const { free, taken } = vehicleChoices(FLEET, 40, ON_TRIP, "", TODAY);
    expect(free.map((c) => [c.id, c.line, c.warn])).toEqual([
      [2, "Eicher Pro · 40 seats", false],
      [1, "In maintenance · 40 seats", true],
      [3, "Eicher Pro · 25 seats, 40 booked", true],
    ]);
    expect(taken.map((c) => [c.id, c.line])).toEqual([[4, "On a trip Sun 20 Dec: Kukatpally → Shamshabad"]]);
  });

  it("finds a plate typed with or without spaces, and a make", () => {
    expect(vehicleChoices(FLEET, null, [], "ts 09 ub", TODAY).free.map((c) => c.id)).toEqual([2]);
    expect(vehicleChoices(FLEET, null, [], "ub4521", TODAY).free.map((c) => c.id)).toEqual([2]);
    expect(vehicleChoices(FLEET, null, [], "eicher", TODAY).free).toHaveLength(4);
  });
});

it("busyDaysQuery leaves the trip itself out and skips a missing end day", () => {
  const trip = { id: 7, from_location: "A", to_location: "B", start_date: "2026-12-20", end_date: null };
  expect(busyDaysQuery(trip)).toBe("start_date=2026-12-20&except_id=7");
  expect(busyDaysQuery({ ...trip, end_date: "2026-12-22" })).toContain("end_date=2026-12-22");
});
