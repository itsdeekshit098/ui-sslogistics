import { describe, expect, it } from "vitest";
import {
  actionArea,
  actionLabel,
  actionTone,
  dayHeading,
  detailRows,
  entrySubject,
  groupByDay,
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
