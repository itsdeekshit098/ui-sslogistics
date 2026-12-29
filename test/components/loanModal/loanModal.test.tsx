// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { screen, fireEvent, cleanup, waitFor } from "@testing-library/react";
import { renderWithStore as render } from "@test/renderWithStore";
import { LoanModal } from "@/components/loanModal/loanModal";
import type { Loan } from "@/components/loansPage/loansPage.types";

vi.mock("@/components/entityModal", () => ({ EntityModal: () => null }));
vi.mock("@/components/lenderModal", () => ({ LenderModal: () => null }));
vi.mock("@/components/bankAccountModal", () => ({ BankAccountModal: () => null }));
vi.mock("@/components/lookupSelect", () => ({
  LookupSelect: ({ value }: { value: string }) => <input aria-label="Loan Type" readOnly value={value} />,
}));

const loan = {
  id: 7,
  loan_type: "PERSONAL",
  borrower_entity_id: 501,
  lender_id: 601,
  loan_number: "LN-1",
  vehicle_id: null,
  collateral_description: null,
  principal_amount: 200000.5,
  disbursed_amount: null,
  interest_rate: 10.25,
  processing_fee: 1500,
  start_date: "2026-01-31",
  first_emi_date: "2026-02-28",
  emi_amount: 20000,
  emi_day_of_month: 28,
  total_installments: 12,
  outstanding_override: null,
  debit_account_id: null,
  mandate_type: null,
  status: "ACTIVE",
  closed_on: null,
  notes: null,
} as unknown as Loan;

const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockImplementation(async (url: string, init?: { method?: string }) => ({
    ok: true,
    // Every route answers in the real envelope; /api/vehicles/all is a plain list.
    json: async () =>
      init?.method && init.method !== "GET"
        ? { success: true, data: {} }
        : { success: true, data: url === "/api/vehicles/all" ? [] : { data: [] } },
  }));
  vi.stubGlobal("fetch", fetchMock);
  // jsdom has no matchMedia; the form asks whether it is on a phone (shorter placeholder)
  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }),
  );
});

afterEach(() => {
  cleanup();
  fetchMock.mockReset();
  vi.unstubAllGlobals();
});

describe("LoanModal (edit)", () => {
  it("shows the saved numbers and dates, and sends them back as numbers", async () => {
    const onSuccess = vi.fn();
    render(<LoanModal isOpen loanToEdit={loan} onClose={vi.fn()} onSuccess={onSuccess} />);

    expect(screen.getByLabelText(/^Loan amount/)).toHaveValue("2,00,000.5");
    expect(screen.getByLabelText(/^Interest rate/)).toHaveValue("10.25");
    expect(screen.getByLabelText(/^Processing fee/)).toHaveValue("1,500");
    expect(screen.getByLabelText(/^EMI day/)).toHaveValue("28");
    expect(screen.getByLabelText(/^Number of EMIs/)).toHaveValue("12");
    expect(screen.getByLabelText(/^Loan given on/)).toHaveTextContent("31 Jan 2026");
    expect(screen.getByLabelText(/^First EMI on/)).toHaveTextContent("28 Feb 2026");

    fireEvent.change(screen.getByLabelText(/^EMI\s*\*?$/), { target: { value: "21000" } });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

    await waitFor(() => expect(onSuccess).toHaveBeenCalled());
    const put = fetchMock.mock.calls.find(([, init]) => init?.method === "PUT")!;
    expect(JSON.parse(put[1].body)).toMatchObject({
      id: 7,
      principal_amount: 200000.5,
      interest_rate: 10.25,
      processing_fee: 1500,
      disbursed_amount: null,
      outstanding_override: null,
      emi_amount: 21000,
      emi_day_of_month: 28,
      total_installments: 12,
      start_date: "2026-01-31",
      first_emi_date: "2026-02-28",
    });
  });

  it("names the empty required fields instead of sending anything", async () => {
    render(<LoanModal isOpen onClose={vi.fn()} onSuccess={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Save loan" }));
    expect(await screen.findByText("Enter the loan amount")).toBeInTheDocument();
    expect(screen.getByText("Enter the EMI")).toBeInTheDocument();
    expect(screen.getByText("Use a day from 1 to 31")).toBeInTheDocument();
    expect(screen.getByText("Enter the number of EMIs")).toBeInTheDocument();
    expect(screen.getByLabelText(/^Loan amount/)).toHaveAttribute("aria-invalid", "true");
    expect(fetchMock.mock.calls.some(([, init]) => init?.method === "POST")).toBe(false);
  });

  it("clears the red errors on the fields it fills in when the start date is chosen", async () => {
    render(<LoanModal isOpen onClose={vi.fn()} onSuccess={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Save loan" }));
    expect(await screen.findByText("Choose the first EMI date")).toBeInTheDocument();
    expect(screen.getByText("Use a day from 1 to 31")).toBeInTheDocument();

    // Pick today as the start date from the calendar.
    fireEvent.click(screen.getByLabelText(/^Loan given on/));
    fireEvent.click(await screen.findByRole("button", { name: "Today" }));

    await waitFor(() => expect(screen.queryByText("Choose the first EMI date")).toBeNull());
    expect(screen.queryByText("Use a day from 1 to 31")).toBeNull();
    expect(screen.queryByText("Choose the date the loan was given")).toBeNull();
  });

  it("keeps the phone's own form and words on a phone", async () => {
    vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
    render(<LoanModal isOpen onClose={vi.fn()} onSuccess={vi.fn()} />);
    fireEvent.click(await screen.findByRole("button", { name: "Save loan" }));
    expect(await screen.findByText("Enter the principal amount")).toBeInTheDocument();
    expect(screen.getByText("Borrower is required")).toBeInTheDocument();
  });
});
