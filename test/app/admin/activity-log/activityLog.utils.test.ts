import { describe, expect, it } from "vitest";
import {
  actionArea,
  actionLabel,
  actionTone,
  dayHeading,
  detailRows,
  entrySubject,
  changeTitle,
  groupByDay,
  groupRepeats,
  lineSubject,
  markedDays,
  periodStart,
  timeOfDay,
} from "@/app/admin/activity-log/activityLog.utils";

describe("detailRows", () => {
  it("lists the details, then every change, without the editor's id", () => {
    const changes = { a: 1, b: 2, c: 3, d: 4, e_field: "", updated_by: "user-1" };

    const rows = detailRows({ loan_id: 7, changes });

    expect(rows.map((row) => row.label)).toEqual(["Loan Id", "A", "B", "C", "D", "E Field"]);
    expect(rows.at(-1)?.value).toBe("—");
  });

  it("keeps a detail and a change of the same name apart", () => {
    const rows = detailRows({ name: "Old", changes: { name: "New" } });

    expect(new Set(rows.map((row) => row.key)).size).toBe(2);
  });

  it("writes nested values out in full and keeps false and zero", () => {
    const rows = detailRows({ items: [{ amount: 5 }], is_active: false, count: 0 });

    expect(JSON.parse(rows[0].value)).toEqual([{ amount: 5 }]);
    expect(rows.slice(1).map((row) => row.value)).toEqual(["false", "0"]);
  });

  it("is empty when nothing was recorded, or only that it was deleted", () => {
    expect(detailRows({})).toEqual([]);
    expect(detailRows({ deleted: true })).toEqual([]);
  });
});

describe("entrySubject", () => {
  it("prefers a vehicle number, then a name, then the parent record, then its own number", () => {
    expect(entrySubject({ vehicle_number: "KA01", name: "X" }, 4)).toBe("KA01");
    expect(entrySubject({ changes: { name: "Ravi" } }, 4)).toBe("Ravi");
    expect(entrySubject({ driver_id: 107, shifts: 2 }, 12)).toBe("Driver #107");
    expect(entrySubject({ amount: 5 }, 61)).toBe("#61");
    expect(entrySubject({}, null)).toBeNull();
  });
});

describe("actions", () => {
  it("reads as something that happened", () => {
    expect(actionLabel("UPDATE_VEHICLE_OWNER")).toBe("Updated vehicle owner");
    expect(actionLabel("UNSETTLE_DRIVER_SALARY")).toBe("Undid salary settlement");
    expect(actionLabel("SOMETHING_NEW")).toBe("Something new");
  });

  it("colours by what was done", () => {
    expect(actionTone("CREATE_LOAN")).toBe("success");
    expect(actionTone("SET_DRIVER_PAY_TYPE")).toBe("info");
    expect(actionTone("REVERSE_LOAN_PAYMENT")).toBe("warning");
    expect(actionTone("DELETE_DRIVER")).toBe("destructive");
    expect(actionTone("SOMETHING_NEW")).toBe("neutral");
  });

  it("picks the area from the table, most specific first", () => {
    expect(actionArea("SET_DRIVER_SALARY", "driver_salary_rates")).toBe("salary");
    expect(actionArea("SET_DRIVER_SHIFT_COUNT", "driver_shift_counts")).toBe("attendance");
    expect(actionArea("UPDATE_DRIVER", "drivers")).toBe("driver");
    expect(actionArea("UPLOAD_DOCUMENT", "vehicles")).toBe("document");
    expect(actionArea("CREATE_FUNDING_ENTRY", "funding_entries")).toBe("funding");
    expect(actionArea("X", "unknown")).toBe("other");
  });
});

describe("days and times (India)", () => {
  it("names today, yesterday and older days", () => {
    expect(dayHeading("2026-11-29", "2026-11-29")).toBe("Today");
    expect(dayHeading("2026-11-28", "2026-11-29")).toBe("Yesterday");
    expect(dayHeading("2026-12-31", "2027-01-01")).toBe("Yesterday");
    expect(dayHeading("2026-11-27", "2026-11-29")).toMatch(/27 Nov/);
    expect(dayHeading("2025-11-27", "2026-11-29")).toMatch(/2025/);
  });

  it("groups by the India day, not the UTC one", () => {
    // 20:00 UTC on the 28th is 01:30 on the 29th in India.
    const groups = groupByDay([
      { created_at: "2026-11-28T20:00:00Z" },
      { created_at: "2026-11-28T10:00:00Z" },
      { created_at: "2026-11-28T09:00:00Z" },
    ]);

    expect(groups.map((g) => [g.day, g.entries.length])).toEqual([
      ["2026-11-29", 1],
      ["2026-11-28", 2],
    ]);
    expect(timeOfDay("2026-11-28T20:00:00Z")).toMatch(/1:30/);
  });
});

describe("groupRepeats", () => {
  const entry = (id: number, action: string, details: Record<string, unknown> = {}, user = "u1") => ({
    id,
    action,
    details,
    user_id: user,
    user_email: null,
    record_id: null,
    created_at: "2026-12-24T05:00:00Z",
  });

  it("puts the same change to the same thing by the same person together, and loses nothing", () => {
    const entries = [
      entry(6, "UPDATE_DRIVER", { name: "Kiran" }),
      entry(5, "UPDATE_DRIVER", { name: "Ravi" }),
      entry(4, "UPDATE_DRIVER", { name: "Kiran" }),
      entry(3, "UPDATE_DRIVER", { name: "Kiran" }, "u2"),
      entry(2, "MARK_DRIVER_ATTENDANCE", { date: "2026-12-24" }),
      entry(1, "MARK_DRIVER_ATTENDANCE", { date: "2026-12-23" }),
    ];
    const groups = groupRepeats(entries);
    expect(groups.map((g) => g.map((e) => e.id))).toEqual([[6, 4], [5], [3], [2, 1]]);
    expect(groups.flat()).toHaveLength(entries.length);
  });

  it("keeps two trips apart though the same driver was put on both", () => {
    const trip = (id: number, record_id: number) => ({ ...entry(id, "UPDATE_TRIP_BOOKING", { driver_name: "Srinivas" }), record_id });
    const groups = groupRepeats([trip(3, 37), trip(2, 39), trip(1, 37)]);
    expect(groups.map((g) => g.map((e) => e.id))).toEqual([[3, 1], [2]]);
    expect(lineSubject(trip(3, 37))).toBe("#37");
  });

  it("keeps entries apart when nothing says what they were about", () => {
    expect(groupRepeats([entry(2, "UPDATE_LOAN"), entry(1, "UPDATE_LOAN")])).toHaveLength(2);
  });
});

describe("the wide screen's words", () => {
  it("names the days attendance was marked for", () => {
    const day = (date: string) => ({ details: { date } });
    expect(markedDays([day("2026-12-24"), day("2026-12-23"), day("2026-12-24")])).toBe("24 and 23 December");
    expect(markedDays([day("2026-12-01"), day("2026-11-30")])).toBe("1 December and 30 November");
    expect(markedDays([{ details: {} }])).toBeNull();
  });

  it("says what was done to what", () => {
    expect(changeTitle("UPDATE_DRIVER", "Kiran")).toBe("Edited driver Kiran");
    expect(changeTitle("DELETE_DOCUMENT", "TS11UB3090")).toBe("Deleted paper of TS11UB3090");
    expect(changeTitle("DELETE_ENTITY", "Kiran")).toBe("Deleted firm or person Kiran");
    expect(changeTitle("LINK_DRIVER_LOGIN", "Kiran")).toBe("Linked the app login of Kiran");
    expect(changeTitle("RESET_DRIVER_LOGIN", "Kiran")).toBe("Made a new password for Kiran");
    expect(changeTitle("PURGE_ACTIVITY_LOG", null)).toBe("Cleared old activity log");
  });

  it("starts the week on Monday and the month on the 1st", () => {
    expect(periodStart("week", "2026-12-24")).toBe("2026-12-21");
    expect(periodStart("week", "2026-12-27")).toBe("2026-12-21");
    expect(periodStart("month", "2026-12-24")).toBe("2026-12-01");
  });
});

describe("stored codes in the details", () => {
  it("are written as words, but only where the field holds a code", () => {
    const shown = (details: Record<string, unknown>) => detailRows(details).map((row) => row.value);
    expect(shown({ vehicle_type: "TEMPO_TRAVELLER", status: "ACTIVE", changes: { loan_type: "VEHICLE_LOAN" } })).toEqual(["Tempo traveller", "Active", "Vehicle loan"]);
    expect(shown({ mandate_type: "NACH", truck_type: "LCV" })).toEqual(["NACH", "LCV"]);
    expect(shown({ name: "RAVI", driver_name: "RAVI_K" })).toEqual(["RAVI", "RAVI_K"]);
  });
});
