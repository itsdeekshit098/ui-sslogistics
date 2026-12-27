// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";

const m = vi.hoisted(() => ({ role: "admin", state: "off", turnOnPush: vi.fn(), turnOffPush: vi.fn() }));
vi.mock("@/context/AuthContext", () => ({ useAuth: () => ({ user: { id: "u1", role: m.role } }) }));
vi.mock("@/lib/phonePush", () => ({
  pushState: () => m.state,
  subscribePushState: () => () => {},
  turnOnPush: m.turnOnPush,
  turnOffPush: m.turnOffPush,
  keepPush: vi.fn(),
}));
import { PushNotificationsCard } from "@/components/pushNotifications";

beforeEach(() => {
  m.role = "admin";
  m.state = "off";
  m.turnOnPush.mockReset().mockResolvedValue({ ok: true });
  m.turnOffPush.mockReset().mockResolvedValue({ ok: true });
});
afterEach(cleanup);

describe("PushNotificationsCard", () => {
  it("turns on for the signed-in person, and shows a refusal", async () => {
    m.turnOnPush.mockResolvedValue({ ok: false, error: "Not set up yet" });
    render(<PushNotificationsCard />);
    fireEvent.click(screen.getByRole("button", { name: "Turn on notifications" }));
    expect(m.turnOnPush).toHaveBeenCalledWith("u1");
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Not set up yet"));
  });

  it("turns off when on", async () => {
    m.state = "on";
    render(<PushNotificationsCard />);
    fireEvent.click(screen.getByRole("button", { name: "Turn off notifications" }));
    await waitFor(() => expect(m.turnOffPush).toHaveBeenCalled());
  });

  it("explains how to unblock, with no button that can't work", () => {
    m.state = "blocked";
    render(<PushNotificationsCard />);
    expect(screen.getByText(/phone’s settings/)).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("is hidden for drivers and where push is not possible", () => {
    m.role = "driver";
    const { container, rerender } = render(<PushNotificationsCard />);
    expect(container).toBeEmptyDOMElement();
    m.role = "admin";
    m.state = "unavailable";
    rerender(<PushNotificationsCard />);
    expect(container).toBeEmptyDOMElement();
  });
});
