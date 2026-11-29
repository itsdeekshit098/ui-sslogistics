import { describe, it, expect } from "vitest";
import { todayInIndia } from "@/lib/dateOnly";
import { isFutureServiceDate, validateVehicleChoices } from "@/app/api/vehicles/vehicles.utils";

describe("validateVehicleChoices", () => {
  it("accepts a known type, a real date, and empty or absent values", () => {
    expect(validateVehicleChoices({ vehicle_type: "TRUCK", last_service_date: "2026-02-28" })).toBeNull();
    expect(validateVehicleChoices({ vehicle_type: "", last_service_date: null })).toBeNull();
    expect(validateVehicleChoices({})).toBeNull();
  });

  it.each([
    [{ vehicle_type: "spaceship" }],
    [{ vehicle_type: "car" }],
    [{ last_service_date: "2026-02-30" }],
    [{ last_service_date: "tomorrow" }],
    [{ last_service_date: 20260101 }],
  ])("refuses %j with a 400", (body) => {
    expect(validateVehicleChoices(body)?.status).toBe(400);
  });
});

describe("isFutureServiceDate", () => {
  it("is true only after today", () => {
    expect(isFutureServiceDate("2999-01-01")).toBe(true);
    expect(isFutureServiceDate("2020-01-01")).toBe(false);
    expect(isFutureServiceDate(todayInIndia())).toBe(false);
    expect(isFutureServiceDate("")).toBe(false);
    expect(isFutureServiceDate(null)).toBe(false);
  });
});
