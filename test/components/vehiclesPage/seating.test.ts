import { describe, it, expect } from "vitest";
import { validateVehicleNumbers } from "@/app/api/vehicles/vehicles.utils";
import { validateVehicleForm } from "@/components/vehiclesPage/vehiclesPage.utils";

describe("a seating capacity of 0", () => {
  it("is refused by the server and the form", () => {
    expect(validateVehicleNumbers({ seating_capacity: 0 })?.status).toBe(400);
    expect(validateVehicleNumbers({ seating_capacity: 1 })).toBeNull();
    const form = { vehicle_type: "BUS", seating_capacity: 0 } as never;
    expect(validateVehicleForm(form).seating_capacity).toBe("Seating Capacity must be between 1 and 100");
  });
});
