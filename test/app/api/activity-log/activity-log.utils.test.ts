import { describe, it, expect, vi } from "vitest";

const found = vi.fn();
vi.mock("@/lib/supabase", () => ({
  supabaseAdmin: {
    from: (table: string) => ({
      select: () => {
        const limited = { limit: () => Promise.resolve(found(table)) };
        return { in: () => Promise.resolve(found(table)), ilike: () => limited, or: () => limited };
      },
    }),
  },
}));

import { applyLogFilters, findSubjects, readLogFilters, withSubjectNames } from "@/app/api/activity-log/activity-log.utils";

describe("readLogFilters", () => {
  it("keeps sensible values and drops the rest", () => {
    expect(
      readLogFilters(new URLSearchParams("person= Ravi &kind=delete&from=2026-08-01&to=nonsense")),
    ).toEqual({ person: "Ravi", search: "", area: null, kind: "delete", from: "2026-08-01", to: null });
    expect(readLogFilters(new URLSearchParams("area=money&search= TS 09 ")).area).toBe("money");
    expect(readLogFilters(new URLSearchParams("area=toString")).area).toBeNull();
    expect(readLogFilters(new URLSearchParams("kind=drop")).kind).toBeNull();
    // A day that is not on the calendar gave a 500.
    expect(readLogFilters(new URLSearchParams("from=2026-02-31")).from).toBeNull();
  });
});

describe("applyLogFilters", () => {
  it("bounds the dates by India days", () => {
    const calls: [string, ...unknown[]][] = [];
    const query: Record<string, (...args: unknown[]) => unknown> = {};
    for (const name of ["or", "gte", "lte"]) {
      query[name] = (...args) => (calls.push([name, ...args]), query);
    }
    applyLogFilters(query, { person: "", kind: null, from: "2026-08-01", to: "2026-08-02" });
    expect(calls).toEqual([
      ["gte", "created_at", "2026-08-01T00:00:00+05:30"],
      ["lte", "created_at", "2026-08-02T23:59:59.999+05:30"],
    ]);
  });
});

describe("search and area", () => {
  it("looks for who did it and for what it was done to, whatever way it was kept", async () => {
    found.mockImplementation((table: string) => ({ data: table === "vehicles" ? [{ id: 9 }, { id: 4 }] : [], error: null }));
    const subjects = await findSubjects("TS11UB3090");
    expect(subjects).toContain("details->>vehicle_id.in.(9,4)");
    expect(subjects).toContain("and(table_name.eq.vehicles,record_id.in.(9,4))");
    expect(subjects.some((s) => s.startsWith("details->>vehicle_number.ilike.") && s.includes("TS 11 UB 3090"))).toBe(true);
    expect(subjects.some((s) => s.includes("driver_id"))).toBe(false);

    const or = vi.fn(() => query);
    const query = { or };
    applyLogFilters(query, { person: "", search: "TS11UB3090", area: "attendance", kind: null, from: null, to: null }, subjects);
    const [search, area] = or.mock.calls.map((call) => String((call as unknown[])[0]));
    expect(search).toContain("user_email.ilike.");
    expect(search).toContain("record_id.in.(9,4)");
    expect(area).toBe("table_name.like.driver\\_attendance%,table_name.like.driver\\_shift%");
  });

  it("says so rather than showing too little when names can't be looked up", async () => {
    found.mockReturnValue({ data: null, error: { message: "down" } });
    await expect(findSubjects("Ravi")).rejects.toBeTruthy();
  });
});

describe("withSubjectNames", () => {
  it("names the driver an entry points at, and leaves unknown ones alone", async () => {
    found.mockReturnValue({ data: [{ id: 7, name: "Ravi" }], error: null });
    const rows = await withSubjectNames([
      { table_name: "driver_salary_rates", record_id: 3, details: { driver_id: 7 } },
      { table_name: "drivers", record_id: 99, details: {} },
    ]);
    expect(rows[0].subject_name).toBe("Ravi");
    expect(rows[1].subject_name).toBeUndefined();
  });

  it("still returns the rows when the name lookup fails", async () => {
    found.mockReturnValue({ data: null, error: { message: "down" } });
    const rows = await withSubjectNames([{ table_name: "drivers", record_id: 7, details: {} }]);
    expect(rows).toHaveLength(1);
    expect(rows[0].subject_name).toBeUndefined();
  });
});
