// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { SalaryPanel } from "@/components/salariesPage/salaryPanel";
import type { SalaryDriverDetail, SalaryEntry } from "@/components/salariesPage/salariesPage.types";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

const detail = (over: Partial<SalaryDriverDetail> = {}, row: Partial<SalaryDriverDetail["row"]> = {}): SalaryDriverDetail => ({
  month: "2026-06",
  days_in_month: 30,
  is_provisional: false,
  row: {
    driver_id: 1, name: "Ravi Kumar", place: "Uppal", is_active: true, pay_type: "MONTHLY", monthly_salary: 30000, rate_per_trip: null, trip_count: null,
    days_present: 28, absent_days: 2, leave_days: 0, holiday_days: 0, unmarked_days: 0, unpaid_days: 2, attendance_cut: 2000, advances: 0, deductions: 0,
    net_pay: 28000, owed_from_last_month: 0, carry_forward_in: 0, is_settled: false, ...row,
  },
  rates: [{ id: 1, driver_id: 1, monthly_salary: 30000, effective_from: "2026-01-01", note: null, created_at: "2026-01-01" }],
  payTypes: [], tripCount: null, entries: [], settlement: null, ...over,
});
const entry = (over: Partial<SalaryEntry>): SalaryEntry => ({
  id: 9, driver_id: 1, entry_type: "ADVANCE", amount: 1500, entry_date: "2026-06-04", period_month: "2026-06-01", description: "Family", reverses_entry_id: null,
  created_at: "2026-06-04T00:00:00Z", is_reversed: false, is_reversal: false, is_carry_forward: false, ...over,
});

const answer = (data: unknown, ok = true) => Promise.resolve({ ok, json: async () => (ok ? { success: true, data } : { success: false, error: data }) });
let writes: { url: string; method: string; body: unknown }[] = [];
let refuse: string | null = null;

const open = async (data: SalaryDriverDetail) => {
  vi.stubGlobal("fetch", vi.fn((url: string, init?: RequestInit) => {
    if (!init?.method || init.method === "GET") return answer(data);
    writes.push({ url, method: init.method, body: init.body ? JSON.parse(init.body as string) : null });
    return refuse ? answer(refuse, false) : answer({});
  }));
  const onChanged = vi.fn();
  render(<SalaryPanel driverId={1} month="2026-06" onClose={vi.fn()} onChanged={onChanged} />);
  await screen.findByTestId("salary-panel");
  return onChanged;
};

beforeEach(() => {
  writes = [];
  refuse = null;
  vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("SalaryPanel", () => {
  it("pays a month, says where a difference goes, and refuses an empty amount", async () => {
    const onChanged = await open(detail());
    fireEvent.click(screen.getByTestId("salary-pay"));
    const amount = screen.getByLabelText(/amount paid/i);
    expect(amount).toHaveValue("28,000");
    fireEvent.change(amount, { target: { value: "" } });
    fireEvent.click(screen.getByTestId("salary-pay-save"));
    expect(writes).toHaveLength(0);
    fireEvent.change(amount, { target: { value: "27000" } });
    expect(screen.getByTestId("settle-gap")).toHaveTextContent("₹1,000 less than the net pay. It is added to their July pay.");
    fireEvent.click(screen.getByTestId("salary-pay-save"));
    await waitFor(() => expect(onChanged).toHaveBeenCalled());
    expect(writes).toEqual([{ url: "/api/driver-salaries/1/settle", method: "POST", body: { period_month: "2026-06", amount_paid: 27000, note: null } }]);
  });

  it("keeps the form and its amount when the server refuses", async () => {
    refuse = "That month is settled";
    const onChanged = await open(detail());
    fireEvent.click(screen.getByRole("button", { name: "Give advance" }));
    fireEvent.change(screen.getByLabelText(/amount/i), { target: { value: "500" } });
    expect(screen.getByTestId("salary-entry-after")).toHaveTextContent("₹27,500");
    fireEvent.click(screen.getByTestId("salary-entry-save"));
    expect(await screen.findByText("That month is settled")).toBeInTheDocument();
    expect(screen.getByLabelText(/amount/i)).toHaveValue("500");
    expect(onChanged).not.toHaveBeenCalled();
  });

  it("undoes an advance after asking", async () => {
    const onChanged = await open(detail({ entries: [entry({})] }));
    fireEvent.click(screen.getByRole("button", { name: "Undo advance of ₹1,500" }));
    expect(screen.getByRole("heading", { name: "Undo this advance?" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Undo advance" }));
    await waitFor(() => expect(onChanged).toHaveBeenCalled());
    expect(writes[0].url).toBe("/api/driver-salaries/1/entries/9/reverse");
  });

  it("locks a paid month, and undoing the payment opens it", async () => {
    const onChanged = await open(
      detail(
        { entries: [entry({})], settlement: { id: 30, period_month: "2026-06-01", net_pay_computed: 28000, amount_paid: 28000, note: null, carry_forward: 0, carry_forward_entry_id: null, created_at: "2026-07-05T06:00:00Z" } },
        { is_settled: true },
      ),
    );
    expect(screen.getByText("Paid 5 Jul")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Give advance" })).toBeNull();
    expect(screen.queryByRole("button", { name: /undo advance/i })).toBeNull();
    fireEvent.click(screen.getByTestId("salary-undo-payment"));
    fireEvent.click(screen.getAllByRole("button", { name: "Undo payment" }).at(-1)!);
    await waitFor(() => expect(onChanged).toHaveBeenCalled());
    expect(writes).toEqual([{ url: "/api/driver-salaries/1/settle/30", method: "DELETE", body: null }]);
  });

  it("can't pay a month that is still running", async () => {
    await open(detail({ is_provisional: true }));
    expect(screen.queryByTestId("salary-pay")).toBeNull();
    expect(screen.getByText("You can pay from 1 July.")).toBeInTheDocument();
  });

  it("does not offer Undo on what was carried from last month", async () => {
    await open(detail({ entries: [entry({ entry_type: "DEDUCTION", is_carry_forward: true })] }, { owed_from_last_month: 1500 }));
    expect(screen.getAllByText("Owed from last month").length).toBeGreaterThan(0);
    expect(screen.queryByRole("button", { name: /^undo/i })).toBeNull();
  });
});
