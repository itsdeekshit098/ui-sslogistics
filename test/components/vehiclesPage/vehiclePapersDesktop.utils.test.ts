import { describe, expect, it } from "vitest";
import { daysAway, paperNames, papersCell, vehicleTypeCell } from "@/components/vehiclesPage/vehiclePapersDesktop.utils";
import type { Vehicle } from "@/components/vehiclesPage";

const TODAY = "2026-12-24";
const v = (x: Partial<Vehicle>) => ({ vehicle_type: "BUS", ...x }) as Vehicle;

describe("the Papers column", () => {
  it("counts days in words", () => {
    expect(daysAway("2026-12-24", TODAY)).toBe("today");
    expect(daysAway("2026-12-23", TODAY)).toBe("1 day ago");
    expect(daysAway("2026-12-29", TODAY)).toBe("in 5 days");
  });

  it("joins names, keeping FC in capitals", () => {
    expect(paperNames(["Insurance", "FC", "Permit"])).toBe("Insurance, FC and permit");
  });

  it("puts ended papers before those ending soon", () => {
    const cell = papersCell(v({ fc_status: "expired", fc_end_date: "2026-12-19", insurance_status: "expiring_soon", insurance_end_date: "2026-12-30" }), TODAY);
    expect(cell).toMatchObject({ top: "1 ended", sub: "FC, 5 days ago", tone: "danger", due: true });
    expect(cell.only).toBeUndefined();
    expect(papersCell(v({ fc_status: "expired", fc_end_date: "2026-12-19" }), TODAY).only).toBe("fc_url");
  });

  it("says when nothing was added, and when the next one ends", () => {
    expect(papersCell(v({}), TODAY).top).toBe("None added");
    const fine = papersCell(v({ insurance_url: "x", insurance_status: "active", insurance_end_date: "2027-05-01" }), TODAY);
    expect(fine.top).toBe("Up to date");
    expect(fine.sub).toMatch(/^Next: insurance, 1 May 2027 · 4 not added$/);
  });
});

it("writes the type over the seats and the make", () => {
  expect(vehicleTypeCell(v({ seating_capacity: 45, company: "Tata", model: "Starbus" })).sub).toBe("45 seats · Tata Starbus");
  expect(vehicleTypeCell(v({})).sub).toBeNull();
});
