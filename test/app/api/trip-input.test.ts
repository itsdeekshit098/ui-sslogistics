import { describe, it, expect } from "vitest";
import { tripInputProblem } from "@/app/api/external-trips/trip.utils";

describe("tripInputProblem", () => {
  it("passes ordinary values, including a future booking date", () => {
    expect(tripInputProblem({ start_date: "2027-01-05", end_date: null, quoted_amount: 1000, advance_amount: 0, seating_capacity: 40, cost_items: [{ label: "Diesel", amount: 100 }] })).toBeNull();
    expect(tripInputProblem({})).toBeNull();
  });

  it.each([
    [{ start_date: "nonsense" }],
    [{ start_date: "2026-02-30" }],
    [{ start_date: "tomorrow" }],
    [{ start_date: "9999-01-01" }],
    [{ end_date: { a: 1 } }],
    [{ quoted_amount: 1e20 }],
    [{ advance_amount: "1e20" }],
    [{ amount_received: 1e20 }],
    [{ seating_capacity: 2.5 }],
    [{ seating_capacity: 1e9 }],
    [{ cost_items: [{ label: { a: 1 }, amount: 1 }] }],
    [{ cost_items: [{ label: "a", amount: 1e20 }] }],
    [{ customer_name: { a: 1 } }],
  ])("refuses %j with a 400", (body) => {
    expect(tripInputProblem(body)?.status).toBe(400);
  });
});
