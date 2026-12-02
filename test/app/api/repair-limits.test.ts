import { describe, it, expect } from "vitest";
import { partLimitsProblem, repairLimitsProblem } from "@/app/api/repair-records/repair.utils";

const part = (o: Record<string, unknown> = {}) =>
  partLimitsProblem({ part_name: "Battery", cost: 500, purchase_date: "2026-01-31", warranty_duration: 12, warranty_duration_unit: "months", ...o }, "2026-11-29");
const repair = (o: Record<string, unknown> = {}) =>
  repairLimitsProblem({ cost: 100.5, issues: ["Wiring"], description: "ok", ...o }, Date.parse("2026-11-29T10:00:00Z"));

describe("repair and part limits", () => {
  it("passes ordinary values", () => {
    expect(part()).toBeNull();
    expect(part({ cost: 0 })).toBeNull();
    expect(repair()).toBeNull();
    expect(repair({ repair_date: "2026-11-29T15:00:00.000Z" })).toBeNull();
  });

  it.each([[{ cost: 1e20 }], [{ cost: "" }], [{ purchase_date: "2026-02-30" }], [{ purchase_date: "2999-01-01" }], [{ warranty_duration: 1e9, warranty_duration_unit: "years" }], [{ part_name: "x".repeat(201) }], [{ notes: { a: 1 } }], [{ repair_record_id: 1.5 }]])(
    "refuses a part with %j",
    (o) => expect(part(o)).not.toBeNull(),
  );

  it.each([[{ cost: 1e20 }], [{ repair_date: "2999-01-01" }], [{ repair_date: "2026-02-30" }], [{ repair_date: "nonsense" }], [{ description: { a: 1 } }], [{ description: "x".repeat(2001) }], [{ issues: [{ a: 1 }] }], [{ issues: [""] }]])(
    "refuses a repair with %j",
    (o) => expect(repair(o)).not.toBeNull(),
  );
});

describe("repair id messages", () => {
  it("says what is missing, not that an id is invalid", async () => {
    const { readFileSync } = await import("node:fs");
    const source = readFileSync("src/app/api/repair-records/route.ts", "utf8");
    expect(source).toContain("Technician is required");
    expect(source).toContain("vendor is required");
  });
});
