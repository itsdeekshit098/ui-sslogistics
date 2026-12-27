// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { screen, fireEvent, cleanup, waitFor } from "@testing-library/react";
import { renderWithStore } from "../../support/renderWithStore";
import { FundingModal } from "@/components/fundingModal/fundingModal";

vi.mock("@/components/entityModal", () => ({ EntityModal: () => null }));
vi.mock("@/components/lenderModal", () => ({ LenderModal: () => null }));

const fetchMock = vi.fn();

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-06-15T10:00:00+05:30"));
  fetchMock.mockImplementation(async (url: string, init?: { method?: string }) => ({
    ok: true,
    json: async () =>
      init?.method === "POST"
        ? { success: true, data: {} }
        : { success: true, data: { data: [{ id: 9, name: "Ravi Funder", lender_kind: "PRIVATE", phone: null }] } },
  }));
  vi.stubGlobal("fetch", fetchMock);
  // jsdom has no matchMedia; the combobox asks whether the pointer is coarse
  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }),
  );
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  fetchMock.mockReset();
  vi.unstubAllGlobals();
});

describe("FundingModal", () => {
  it("defaults the date to today in India and previews a month's interest as you type", async () => {
    renderWithStore(<FundingModal isOpen onClose={vi.fn()} onSuccess={vi.fn()} />);
    expect(screen.getByLabelText(/^Date/)).toHaveTextContent("15 Jun 2026");

    fireEvent.change(screen.getByLabelText(/^Amount/), { target: { value: "100000" } });
    fireEvent.change(screen.getByLabelText(/^Interest\s*\*?$/), { target: { value: "2" } });
    expect(await screen.findByText("₹2,000")).toBeInTheDocument();
  });

  it("says what is missing and sends nothing", async () => {
    const onSuccess = vi.fn();
    renderWithStore(<FundingModal isOpen onClose={vi.fn()} onSuccess={onSuccess} />);
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText("Choose who lent it")).toBeInTheDocument();
    expect(screen.getByText("Enter an amount greater than zero")).toBeInTheDocument();
    expect(screen.getByText("Enter the interest")).toBeInTheDocument();
    expect(fetchMock.mock.calls.some(([, init]) => init?.method === "POST")).toBe(false);
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it("rejects an interest day outside 1–31 and refuses a pasted third decimal", async () => {
    renderWithStore(<FundingModal isOpen onClose={vi.fn()} onSuccess={vi.fn()} />);
    const amount = screen.getByLabelText(/^Amount/);
    fireEvent.change(amount, { target: { value: "12.34" } });
    fireEvent.change(amount, { target: { value: "12.345" } }); // a paste with a third decimal is refused whole
    expect(amount).toHaveValue("12.34");
    fireEvent.change(screen.getByLabelText(/Interest is due on/), { target: { value: "45" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText("Use a day from 1 to 31")).toBeInTheDocument();
    await waitFor(() => expect(fetchMock.mock.calls.some(([, i]) => i?.method === "POST")).toBe(false));
  });

  it("clears the funder's \"required\" message once a funder is picked", async () => {
    renderWithStore(<FundingModal isOpen onClose={vi.fn()} onSuccess={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText("Choose who lent it")).toBeInTheDocument();

    const funder = screen.getByRole("combobox", { name: /Who lent it/ });
    await waitFor(() => expect(funder).toBeEnabled()); // disabled while the funders load
    fireEvent.focus(funder); // the list opens on focus
    fireEvent.click(await screen.findByRole("option", { name: /Ravi Funder/ }));
    await waitFor(() => expect(screen.queryByText("Choose who lent it")).not.toBeInTheDocument());
    // the other messages stay until those fields are fixed
    expect(screen.getByText("Enter an amount greater than zero")).toBeInTheDocument();
  });

  it("keeps the phone's own form on a phone", async () => {
    vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
    renderWithStore(<FundingModal isOpen onClose={vi.fn()} onSuccess={vi.fn()} />);
    fireEvent.click(await screen.findByRole("button", { name: /^Save/ }));
    expect(await screen.findByText("Funder is required")).toBeInTheDocument();
  });
});
