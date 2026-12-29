// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AlertSettingsPage } from "@/components/alertSettingsPage";

const mocks = vi.hoisted(() => ({ toggle: vi.fn(), state: "off" }));
vi.mock("@/components/pushNotifications", () => ({ usePushSwitch: () => ({ state: mocks.state, busy: false, error: "", toggle: mocks.toggle }) }));

let save: { ok: boolean; body: unknown };
const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
  if (init?.method === "PUT") return { ok: save.ok, status: save.ok ? 200 : 503, json: async () => save.body };
  return { ok: true, status: 200, json: async () => ({ success: true, data: { coming_up: true, others: false, show_amounts: true } }) };
});

beforeEach(() => {
  mocks.state = "off";
  mocks.toggle.mockReset();
  fetchMock.mockClear();
  vi.stubGlobal("fetch", fetchMock);
  save = { ok: true, body: { success: true, data: {} } };
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Alerts on this phone", () => {
  it("shows the person's choices, with no way to turn off what is late", async () => {
    render(<AlertSettingsPage />);
    expect(await screen.findByRole("switch", { name: "Coming up" })).toBeChecked();
    expect(screen.getByRole("switch", { name: "What others did" })).not.toBeChecked();
    expect(screen.getByRole("switch", { name: "Show amounts" })).toBeChecked();
    expect(screen.queryByRole("switch", { name: "Anything late" })).toBeNull();
    fireEvent.click(screen.getByRole("switch", { name: "Alerts" }));
    expect(mocks.toggle).toHaveBeenCalledOnce();
  });

  it("saves one choice at a time", async () => {
    render(<AlertSettingsPage />);
    fireEvent.click(await screen.findByRole("switch", { name: "What others did" }));
    expect(screen.getByRole("switch", { name: "What others did" })).toBeChecked();
    await waitFor(() => expect(JSON.parse(String(fetchMock.mock.calls.at(-1)![1]!.body))).toEqual({ others: true }));
  });

  it("puts the switch back and says why when it was not saved", async () => {
    save = { ok: false, body: { success: false, error: "Alert settings are not set up on the server yet" } };
    render(<AlertSettingsPage />);
    fireEvent.click(await screen.findByRole("switch", { name: "What others did" }));
    expect(await screen.findByText("Alert settings are not set up on the server yet")).toBeInTheDocument();
    expect(screen.getByRole("switch", { name: "What others did" })).not.toBeChecked();
  });

  it("can't be turned on where the phone does not allow it", async () => {
    mocks.state = "blocked";
    render(<AlertSettingsPage />);
    expect(await screen.findByRole("switch", { name: "Alerts" })).toBeDisabled();
    expect(screen.getByText(/Blocked\. Allow notifications/)).toBeInTheDocument();
  });
});
