import type { AttendanceMonth } from "@/components/attendancePage/attendancePage.types";
import { describe, expect, it } from "vitest";
import { dayTally, markLetters, markTone, mostlyUnmarked, shiftsToShow, withFullDay, withOff, withShiftlessPresent } from "@/components/attendancePage/attendancePage.utils";

describe("shiftsToShow", () => {
  it("offers only the driver's own shifts when the mark fits", () => {
    expect(shiftsToShow(2, { shifts: ["A"], status: null })).toEqual(["A", "B"]);
    expect(shiftsToShow(3, { shifts: [], status: null })).toEqual(["A", "B", "C"]);
  });

  it("keeps a stored shift the driver no longer runs, so it can be seen and cleared", () => {
    // Count cut to 1 part-way through a month that already had A + B marked.
    expect(shiftsToShow(1, { shifts: ["A", "B"], status: null })).toEqual(["A", "B"]);
    expect(shiftsToShow(2, { shifts: ["C"], status: null })).toEqual(["A", "B", "C"]);
  });
});

describe("marking on the desktop", () => {
  const none = { shifts: [], status: null };
  it("turns a mark on, and off again when pressed twice", () => {
    expect(withFullDay(none, 2)).toEqual({ shifts: ["A", "B"], status: null });
    expect(withFullDay({ shifts: ["A", "B"], status: null }, 2)).toEqual(none);
    expect(withOff({ shifts: ["A"], status: null }, "LEAVE")).toEqual({ shifts: [], status: "LEAVE" });
    expect(withOff({ shifts: [], status: "LEAVE" }, "LEAVE")).toEqual(none);
    expect(withShiftlessPresent(none).status).toBe("PRESENT");
    expect(withShiftlessPresent({ shifts: [], status: "PRESENT" })).toEqual(none);
  });

  it("gives each mark a colour and a letter", () => {
    expect([markTone(none), markTone({ shifts: ["A"], status: null }), markTone({ shifts: [], status: "ABSENT" }), markTone({ shifts: [], status: "HOLIDAY" })]).toEqual([null, "good", "bad", "warn"]);
    expect([markLetters(none, 3), markLetters({ shifts: ["A", "B"], status: null }, 2), markLetters({ shifts: ["A", "B"], status: null }, 3), markLetters({ shifts: [], status: "LEAVE" }, 3)]).toEqual(["·", "✓", "AB", "L"]);
  });

  it("counts only monthly drivers as marked or not", () => {
    const drivers = [
      { driver_id: 1, pay_type: "MONTHLY" as const },
      { driver_id: 2, pay_type: "MONTHLY" as const },
      { driver_id: 3, pay_type: "PER_TRIP" as const },
    ];
    const tally = dayTally(drivers, (id) => (id === 1 ? { shifts: ["A"], status: null } : id === 3 ? { shifts: [], status: "PRESENT" } : { shifts: [], status: null }));
    expect(tally).toMatchObject({ monthly: 2, marked: 1, monthlyPresent: 1, present: 2, absent: 0 });
  });

  it("notices a month that is mostly blank", () => {
    const month = (days: object) => ({ month: "2026-12", today: "2026-12-03", drivers: [{ driver_id: 1, is_active: true, pay_type: "MONTHLY", days }] }) as unknown as AttendanceMonth;
    expect(mostlyUnmarked(month({}))).toBe(true);
    expect(mostlyUnmarked(month({ "2026-12-01": { shifts: ["A"], status: null }, "2026-12-02": { shifts: ["A"], status: null } }))).toBe(false);
  });
});
