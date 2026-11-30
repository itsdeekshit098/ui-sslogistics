import { describe, it, expect, vi } from "vitest";

const found = vi.fn();
vi.mock("@/lib/supabase", () => ({
  supabaseAdmin: {
    from: (table: string) => ({
      select: () => ({ in: () => Promise.resolve(found(table)) }),
    }),
  },
}));

import { applyLogFilters, readLogFilters, withSubjectNames } from "@/app/api/activity-log/activity-log.utils";

describe("readLogFilters", () => {
  it("keeps sensible values and drops the rest", () => {
    expect(
      readLogFilters(new URLSearchParams("person= Ravi &kind=delete&from=2026-08-01&to=nonsense")),
    ).toEqual({ person: "Ravi", kind: "delete", from: "2026-08-01", to: null });
    expect(readLogFilters(new URLSearchParams("kind=drop")).kind).toBeNull();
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
