// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { screen, fireEvent, cleanup, waitFor } from "@testing-library/react";
import { renderWithStore } from "../../support/renderWithStore";
import { ClientModal } from "@/components/clientModal/clientModal";
import type { Client } from "@/components/clientsPage/clientsPage.types";

vi.mock("@/components/entityModal", () => ({ EntityModal: () => null }));
vi.mock("@/components/bankAccountModal", () => ({ BankAccountModal: () => null }));
vi.mock("@/components/lookupSelect", () => ({ LookupSelect: () => null }));

const client = {
  id: 7,
  name: "Acme",
  client_type: "VENDOR",
  location: null,
  address: null,
  gst_number: null,
  notes: null,
  is_active: true,
  party_kind: "COMPANY",
  entity_id: null,
  receiving_account_id: null,
  created_at: "",
  updated_at: "",
  balance: {},
  deployment_mix: {},
} as unknown as Client;

const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockImplementation(async (_url: string, init?: { method?: string }) => ({
    ok: true,
    json: async () => (init?.method === "PUT" ? { data: {} } : { data: { data: [] } }),
  }));
  vi.stubGlobal("fetch", fetchMock);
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

const putBody = () => {
  const call = fetchMock.mock.calls.find(([, init]) => init?.method === "PUT");
  return call ? JSON.parse(call[1].body) : null;
};

const onPhone = () =>
  vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }));

describe("ClientModal on a wide screen", () => {
  it("marks a client not active, and says what that does", async () => {
    renderWithStore(<ClientModal isOpen clientToEdit={client} onClose={vi.fn()} onSuccess={vi.fn()} />);
    fireEvent.click(screen.getByRole("radio", { name: "Not active" }));
    expect(screen.getByText(/no bill or payment can be added/)).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("client-form-save"));
    await waitFor(() => expect(putBody()).not.toBeNull());
    expect(putBody()).toMatchObject({ id: 7, name: "Acme", is_active: false });
  });

  it("asks for the name before saving, and sends nothing", () => {
    renderWithStore(<ClientModal isOpen onClose={vi.fn()} onSuccess={vi.fn()} />);
    fireEvent.click(screen.getByTestId("client-form-save"));
    expect(screen.getByLabelText(/^Name/)).toHaveAttribute("aria-invalid", "true");
    expect(fetchMock.mock.calls.some(([, init]) => init?.method === "POST")).toBe(false);
  });
});

describe("ClientModal active switch, on a phone", () => {
  beforeEach(onPhone);

  it("is on for an active client and is sent as false once switched off", async () => {
    renderWithStore(<ClientModal isOpen clientToEdit={client} onClose={vi.fn()} onSuccess={vi.fn()} />);
    const toggle = screen.getByRole("switch", { name: "Active" });
    expect(toggle).toHaveAttribute("aria-checked", "true");
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-checked", "false");
    fireEvent.click(screen.getByRole("button", { name: "Save client" }));
    await waitFor(() => expect(putBody()).not.toBeNull());
    expect(putBody().is_active).toBe(false);
  });

  it("starts off for an inactive client", () => {
    renderWithStore(
      <ClientModal isOpen clientToEdit={{ ...client, is_active: false }} onClose={vi.fn()} onSuccess={vi.fn()} />,
    );
    expect(screen.getByRole("switch", { name: "Active" })).toHaveAttribute("aria-checked", "false");
  });

  it("is not shown when adding a new client", () => {
    renderWithStore(<ClientModal isOpen onClose={vi.fn()} onSuccess={vi.fn()} />);
    expect(screen.queryByRole("switch", { name: "Active" })).not.toBeInTheDocument();
  });
});
