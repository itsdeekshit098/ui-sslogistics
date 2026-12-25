import { describe, expect, it } from "vitest";
import { payTypeHelp, settleGapWords } from "@/components/salariesPage/salariesPhone.utils";

describe("settleGapWords", () => {
  it("adds a shortfall to the next month and takes an overpayment off it", () => {
    expect(settleGapWords(24000, 24500, "2026-12")).toBe("₹500 less than the net pay. It is added to their December pay.");
    expect(settleGapWords(25000, 24500, "2026-12")).toBe("₹500 more than the net pay. It is taken off their December pay.");
  });
  it("is quiet when nothing is left over or nothing is typed, and has no float noise", () => {
    expect(settleGapWords(24500, 24500, "2026-12")).toBeNull();
    expect(settleGapWords(null, 24500, "2026-12")).toBeNull();
    expect(settleGapWords(0.3, 0.1 + 0.2, "2026-12")).toBeNull();
  });
  it("counts paying nothing against a negative net pay as taken off the next month", () => {
    expect(settleGapWords(0, -700, "2027-01")).toBe("₹700 more than the net pay. It is taken off their January pay.");
  });
});

it("payTypeHelp says days off don't cut a per-trip driver's pay", () => {
  expect(payTypeHelp("PER_TRIP")).toBe("Paid for each trip driven. Days off do not cut pay.");
  expect(payTypeHelp("MONTHLY")).toMatch(/absent or leave day/);
});
