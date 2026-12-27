// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { MaintenanceScreen, ReopenWhenLive } from "@/components/maintenanceScreen";

const state = vi.hoisted(() => ({ live: false, user: null as null | { id: string } }));
vi.mock("@/context/MaintenanceContext", () => ({ useMaintenance: () => ({ live: state.live }) }));
vi.mock("@/context/AuthContext", () => ({ useAuth: () => ({ user: state.user }) }));
vi.mock("next/navigation", () => ({ useRouter: () => ({}) }));

const assign = vi.fn();
beforeEach(() => {
  vi.useFakeTimers();
  assign.mockReset();
  Object.assign(state, { live: false, user: null });
  vi.stubGlobal("location", { ...window.location, assign });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("opens the app by itself only after the server says it is live", () => {
  const { rerender } = render(<ReopenWhenLive />);
  act(() => void vi.advanceTimersByTime(60_000));
  expect(assign).not.toHaveBeenCalled();
  state.live = true;
  rerender(<ReopenWhenLive />);
  act(() => void vi.advanceTimersByTime(6_000));
  expect(assign).toHaveBeenCalledExactlyOnceWith("/admin");
});

it("shows the admin's message; signed out, there is a way for an admin to sign in", () => {
  render(<MaintenanceScreen message="Back at 6 pm" />);
  expect(screen.getAllByText("Back at 6 pm")).toHaveLength(2); // the phone's words and desktop's; CSS shows one
  expect(screen.getByRole("link", { name: "Sign in", hidden: true })).toHaveAttribute("href", "/login");
  cleanup();
  state.user = { id: "1" };
  render(<MaintenanceScreen />);
  expect(screen.getByRole("button", { name: "Sign out", hidden: true })).toBeInTheDocument();
});
