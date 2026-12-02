import { describe, it, expect } from "vitest";
import { dieselInputProblem } from "@/app/api/diesel-records/diesel.utils";

const NOW = Date.parse("2026-11-29T10:00:00Z");
const problem = (body: Record<string, unknown>) => dieselInputProblem(body, NOW);

describe("dieselInputProblem", () => {
  it("accepts a normal entry, including a later time the same day", () => {
    expect(problem({ driver_name: "Ravi", fuel_litres: 40, price_per_l: 95.5, current_odo: 120000, fill_date: "2026-11-29T15:00:00.000Z" })).toBeNull();
    expect(problem({})).toBeNull();
  });

  it.each([["Cash"], ["Card"], ["UPI"], ["Fleet"], [null], [""], [undefined]])("accepts payment method %s", (payment_method) => {
    expect(problem({ payment_method })).toBeNull();
  });

  it.each([["cash"], ["Cheque"], [{ a: 1 }], [5]])("refuses payment method %j with a 400, not a database error", (payment_method) => {
    expect(problem({ payment_method })?.status).toBe(400);
  });

  it.each([
    [{ fill_date: "2999-01-01T10:00:00Z" }],
    [{ fill_date: "nonsense" }],
    [{ fill_date: "2026-02-30T10:00:00Z" }],
    [{ fill_date: "1990-01-01T10:00:00Z" }],
    [{ fill_date: 5 }],
    [{ fuel_litres: 1e20 }],
    [{ price_per_l: "1e20" }],
    [{ current_odo: 1e20 }],
    [{ driver_name: { a: 1 } }],
    [{ notes: "x".repeat(501) }],
  ])("refuses %j with a 400", (body) => {
    expect(problem(body)?.status).toBe(400);
  });
});
