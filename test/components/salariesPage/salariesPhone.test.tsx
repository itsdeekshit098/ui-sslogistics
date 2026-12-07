// @vitest-environment jsdom
import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup, within } from "@testing-library/react";
import { SalaryPhoneSummary } from "@/components/salariesPage/salariesPhone";
import type { SalarySheet } from "@/components/salariesPage/salariesPage.types";

afterEach(cleanup);

describe("SalaryPhoneSummary", () => {
  it("counts per-trip pay in the first line, so the lines add up to net pay", () => {
    // One monthly driver (₹30,000, ₹2,000 cut) and one per-trip driver
    // (12 × ₹500 = ₹6,000); the server's monthly_salary total has only the first.
    const sheet = {
      month: "2026-11",
      today: "2026-12-06",
      days_in_month: 30,
      is_provisional: false,
      drivers: [],
      totals: {
        monthly_salary: 30000,
        attendance_cut: 2000,
        advances: 1000,
        deductions: 500,
        net_pay: 32500,
        drivers_without_salary: 0,
      },
    } as SalarySheet;
    render(<SalaryPhoneSummary sheet={sheet} />);
    const summary = screen.getByTestId("salaries-summary");
    expect(within(summary).getByText("Salaries and trip pay").nextSibling?.textContent).toBe("₹36,000");
    expect(within(summary).getByText("Absence cuts").nextSibling?.textContent).toBe("− ₹2,000");
    expect(within(summary).getByText("Advances and deductions").nextSibling?.textContent).toBe("− ₹1,500");
  });
});
