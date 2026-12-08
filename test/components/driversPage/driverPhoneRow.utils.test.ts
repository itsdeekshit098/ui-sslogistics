import { describe, expect, it } from "vitest";
import { driverFactsLine, driverToday } from "@/components/driversPage/driverPhoneRow.utils";
import type { AttendanceDayDriver } from "@/components/attendancePage/attendancePage.types";

function mark(over: Partial<AttendanceDayDriver> = {}): AttendanceDayDriver {
  return { driver_id: 1, shifts: [], status: null, shift_count: 3, pay_type: "MONTHLY", ...over } as AttendanceDayDriver;
}

describe("driverToday", () => {
  it("is null before today has loaded", () => {
    expect(driverToday(undefined)).toBeNull();
  });

  it("flags absent in red and not-marked and leave in amber", () => {
    expect(driverToday(mark({ status: "ABSENT" }))).toMatchObject({ kind: "absent", tone: "danger" });
    expect(driverToday(mark({ status: "LEAVE" }))).toMatchObject({ kind: "leave", tone: "warning" });
    expect(driverToday(mark())).toEqual({ kind: "unmarked", line: "Today: not marked", tone: "warning" });
  });

  it("counts a full day against the driver's own shift count", () => {
    expect(driverToday(mark({ shifts: ["A", "B"], shift_count: 2 }))?.line).toBe("Today: full day");
    expect(driverToday(mark({ shifts: ["B"] }))?.line).toBe("Today: shift B");
    expect(driverToday(mark({ shifts: ["C", "A"] }))?.line).toBe("Today: shifts A, C");
  });
});

describe("driverFactsLine", () => {
  const driver = { place: "Chennai", dl_number: "TN0120200001234" };

  it("shows the licence when nothing is unusual", () => {
    expect(driverFactsLine(driver, mark())).toBe("Chennai · DL TN0120200001234");
  });

  it("says so for per-trip pay or fewer shifts instead", () => {
    expect(driverFactsLine(driver, mark({ pay_type: "PER_TRIP" }))).toBe("Chennai · paid per trip");
    expect(driverFactsLine(driver, mark({ shift_count: 1 }))).toBe("Chennai · runs 1 shift a day");
    expect(driverFactsLine(driver, mark({ shift_count: 2 }))).toBe("Chennai · runs 2 shifts a day");
  });

  it("is null with nothing to say", () => {
    expect(driverFactsLine({ place: null, dl_number: null }, undefined)).toBeNull();
  });
});
