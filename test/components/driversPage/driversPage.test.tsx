// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { renderWithStore } from "../../support/renderWithStore";
import { DriversPage } from "@/components/driversPage";

vi.mock("@/context/AuthContext", () => ({
  useAuth: () => ({ userRole: "admin", loading: false }),
}));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }), useSearchParams: () => new URLSearchParams() }));

const driver = { id: 7, name: "Ravi Kumar", phone: "9999999999", is_active: true };

const fetchMock = vi.fn(async (url: string, init?: RequestInit) =>
  init?.method === "DELETE"
    ? new Response(JSON.stringify({ success: false, error: "Driver has records" }), { status: 409 })
    : new Response(JSON.stringify({ success: true, data: { data: [driver], total: 1 } })),
);

const urls = () => fetchMock.mock.calls.map((call) => String(call[0]));

beforeAll(() => {
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

afterEach(() => {
  cleanup();
  fetchMock.mockClear();
  vi.unstubAllGlobals();
});

describe("DriversPage data loading", () => {
  it("loads page 1, then loads again with the typed search", async () => {
    vi.stubGlobal("fetch", fetchMock);
    renderWithStore(<DriversPage />);

    expect(await screen.findByText("Ravi Kumar")).toBeInTheDocument();
    expect(urls()).toHaveLength(1);
    expect(urls()[0]).toContain("page=1");

    fireEvent.change(screen.getByTestId("drivers-search-input"), { target: { value: "ravi" } });

    await waitFor(() => expect(urls()).toHaveLength(2), { timeout: 2000 });
    expect(urls()[1]).toContain("search=ravi");
  });

  it("shows the server's message when a delete is refused, and keeps the row", async () => {
    vi.stubGlobal("fetch", fetchMock);
    renderWithStore(<DriversPage />);
    await screen.findByText("Ravi Kumar");

    fireEvent.click(screen.getByTestId("drivers-more-7"));
    fireEvent.click(await screen.findByTestId("drivers-delete-btn-7"));
    // The dialog's code is loaded on demand, so wait for the confirm button itself.
    await waitFor(() =>
      fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: /^Delete/ })),
    );

    expect(await screen.findByText("Driver has records")).toBeInTheDocument();
    expect(screen.getAllByText("Ravi Kumar").length).toBeGreaterThan(0);
  });
});
