// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AlertBanner } from "@/components/alertBanner";
import { wantsBanner } from "@/components/alertBanner/alertBanner.utils";

const mocks = vi.hoisted(() => ({ state: "off", send: undefined as ((row: unknown) => void) | undefined, push: vi.fn(), settings: { coming_up: true, others: false, show_amounts: true } }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mocks.push }) }));
vi.mock("@/components/pushNotifications", () => ({ usePushSwitch: () => ({ state: mocks.state }) }));
vi.mock("@/lib/callApi", () => ({ callApi: async () => ({ ok: true, data: mocks.settings }) }));
vi.mock("@/lib/notificationStream", () => ({
  listenForNotifications: ({ onRow }: { onRow: (row: unknown) => void }) => {
    mocks.send = onRow;
    return () => (mocks.send = undefined);
  },
}));

const LATE = { type: "loan_emi_overdue", title: "EMI ₹41,300 is 1 day late", body: "Shriram Finance", link_path: "/admin/loans/9", metadata: {} };
const DIESEL = { type: "diesel_record_created", title: "Srinivas added 120 L", body: "TS 09 UB 4521", link_path: "/admin/diesel-records?vehicle_id=1", metadata: {} };
const come = async (...rows: unknown[]) => {
  rows.forEach((row) => mocks.send?.(row));
  await act(() => vi.advanceTimersByTimeAsync(800));
};

beforeEach(() => {
  vi.useFakeTimers();
  mocks.state = "off";
  mocks.push.mockReset();
  mocks.settings = { coming_up: true, others: false, show_amounts: true };
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("AlertBanner", () => {
  it("shows what came, opens it on a tap, and goes by itself", async () => {
    render(<AlertBanner path="/admin" />);
    await come(LATE);
    fireEvent.click(screen.getByText("EMI ₹41,300 is 1 day late"));
    expect(mocks.push).toHaveBeenCalledWith("/admin/loans/9");
    expect(screen.queryByTestId("alert-banner")).toBeNull();

    await come(LATE);
    expect(screen.getByTestId("alert-banner")).toBeInTheDocument();
    await act(() => vi.advanceTimersByTimeAsync(6000));
    expect(screen.queryByTestId("alert-banner")).toBeNull();
  });

  it("is one banner for several at once", async () => {
    render(<AlertBanner path="/admin" />);
    await come(LATE, { ...LATE, title: "Another" });
    fireEvent.click(screen.getByText("2 new notifications"));
    expect(mocks.push).toHaveBeenCalledWith("/admin/notifications");
  });

  it("is not there with push on, or on the Notifications page: nobody is told twice", () => {
    mocks.state = "on";
    const { rerender } = render(<AlertBanner path="/admin" />);
    expect(mocks.send).toBeUndefined();
    mocks.state = "off";
    rerender(<AlertBanner path="/admin/notifications" />);
    expect(mocks.send).toBeUndefined();
  });

  it("follows the person's choices", async () => {
    render(<AlertBanner path="/admin" />);
    await come(DIESEL);
    expect(screen.queryByTestId("alert-banner")).toBeNull();
    mocks.settings = { coming_up: false, others: true, show_amounts: true };
    await come(DIESEL);
    expect(screen.getByText("Srinivas added 120 L")).toBeInTheDocument();
  });

  it("always wants what is late", () => {
    const off = { coming_up: false, others: false, show_amounts: true };
    expect(wantsBanner({ type: "loan_emi_overdue", metadata: {} }, off)).toBe(true);
    expect(wantsBanner({ type: "document_expiring", metadata: { days_left: -2 } }, off)).toBe(true);
    expect(wantsBanner({ type: "document_expiring", metadata: { days_left: 7 } }, off)).toBe(false);
    expect(wantsBanner({ type: "document_expiring", metadata: { days_left: 7 } }, { ...off, coming_up: true })).toBe(true);
  });
});
