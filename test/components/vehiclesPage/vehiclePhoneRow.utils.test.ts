import { describe, expect, it } from "vitest";
import type { Vehicle } from "@/components/vehiclesPage/vehiclesPage.types";
import { formatDayMonth as dayMonth } from "@/lib/format";
import { urgentDoc, vehicleBadge, vehiclePapersLine, vehicleRowStatus, vehicleSpecLine, vehicleStateLine } from "@/components/vehiclesPage/vehiclePhoneRow.utils";

const base: Vehicle = {
  id: 1, vehicle_number: "TN 09 AB 1234", vehicle_type: "TRUCK", seating_capacity: null, company: "Tata", model: "Signa",
  status: "Active", last_service_date: "2026-11-18", owner_type: "OWN", owner_name: null,
  fc_end_date: "2027-06-01", fc_status: "active", insurance_end_date: "2027-03-01", insurance_status: "active",
};

describe("vehicle phone row", () => {
  it("formats a date as day and month without shifting it", () => {
    expect(dayMonth("2026-12-01")).toBe("1 Dec");
  });

  it("puts an expired document before one that is only expiring", () => {
    const v = { ...base, fc_end_date: "2026-12-16", fc_status: "expiring_soon" as const, insurance_end_date: "2026-12-20", insurance_status: "expired" as const };
    expect(urgentDoc(v)?.name).toBe("Insurance");
    expect(vehicleBadge(v)).toEqual({ label: "Insurance expired", variant: "destructive-subtle" });
    expect(vehicleStateLine(v)).toBe("Insurance ended 20 Dec · serviced 18 Nov");
  });

  it("names a permit, pollution certificate or road tax that ends first", () => {
    const v = { ...base, pollution_end_date: "2026-12-20", pollution_status: "expired" as const, tax_end_date: "2026-12-30", tax_status: "expiring_soon" as const };
    expect(vehiclePapersLine(v)).toEqual({ content: "Pollution expired 20 Dec", tone: "danger" });
    expect(vehiclePapersLine({ ...v, pollution_status: "active" })).toEqual({ content: "Road tax ends 30 Dec", tone: "warning" });
  });

  it("shows a vehicle that isn't running by its status, not its papers", () => {
    expect(vehicleBadge({ ...base, status: "Maintenance" })?.label).toBe("In repair");
  });

  it("names an outside owner when the papers are fine, and says when it was never serviced", () => {
    const v = { ...base, owner_type: "EXTERNAL" as const, owner_name: "P. Venkatesh", last_service_date: null };
    expect(vehicleStateLine(v)).toBe("External · P. Venkatesh · no service yet");
    expect(vehicleBadge(v)?.label).toBe("Valid");
  });

  it("has no badge when no document dates are known", () => {
    expect(vehicleBadge({ ...base, fc_status: null, insurance_status: null })).toBeNull();
  });

  it("says nothing about papers that are in order, and names the one that needs doing", () => {
    expect(vehiclePapersLine(base)).toBeNull();
    expect(vehiclePapersLine({ ...base, insurance_status: "expired", insurance_end_date: "2026-10-31" })).toEqual({
      content: "Insurance expired 31 Oct",
      tone: "danger",
    });
    expect(vehiclePapersLine({ ...base, fc_status: "expiring_soon", fc_end_date: "2027-01-05" })?.tone).toBe("warning");
    expect(vehiclePapersLine({ ...base, fc_status: "expiring_soon", fc_end_date: "2026-12-12" })?.tone).toBe("warning");
    expect(vehiclePapersLine({ ...base, fc_status: null, fc_end_date: null, insurance_status: null, insurance_end_date: null })?.content).toBe(
      "No paper dates yet",
    );
  });

  it("shows a status beside the number only for a vehicle that is not running", () => {
    expect(vehicleRowStatus(base)).toBeNull();
    expect(vehicleRowStatus({ ...base, status: "Maintenance" })?.label).toBe("Maintenance");
    expect(vehicleRowStatus({ ...base, status: "Idle" })?.label).toBe("Idle");
  });

  it("leaves out a model the type already says", () => {
    expect(vehicleSpecLine({ ...base, vehicle_type: "TEMPO_TRAVELLER", seating_capacity: 17, model: "Traveller" } as Vehicle)).toBe("Tempo Traveller · 17 seats");
    expect(vehicleSpecLine({ ...base, vehicle_type: "BUS", seating_capacity: 45, model: "Falcon" } as Vehicle)).toBe("Bus · 45 seats · Falcon");
  });
});
