// @vitest-environment jsdom
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { callApi } from "@/lib/callApi";
import { changesSummary, HomeSummaryProvider, useHomeSummary } from "@/hooks/useHomeSummary";

let toClose = 3;
let summaryCalls = 0;
let summaryStatus = 200;
/** When set, summary replies wait for it. */
let gate: Promise<void> | null = null;

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });

beforeEach(() => {
  toClose = 3;
  summaryCalls = 0;
  summaryStatus = 200;
  gate = null;
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    if (url === "/api/home/summary") {
      summaryCalls += 1;
      const n = toClose;
      await gate;
      if (summaryStatus !== 200) return json(summaryStatus, { success: false, error: "Down" });
      return json(200, { success: true, data: { today: "2026-12-23", today_stats: {}, needs_you: { trips_to_close: n } } });
    }
    if (url.includes("refused")) return json(400, { success: false, error: "No" });
    if (init?.method && init.method !== "GET") toClose -= 1;
    return json(200, { success: true, data: null });
  });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function Count() {
  return <p>to close {useHomeSummary().summary?.needs_you.trips_to_close ?? "?"}</p>;
}
const show = (enabled = true) =>
  render(
    <HomeSummaryProvider enabled={enabled} path="/admin/trip-bookings">
      <Count />
    </HomeSummaryProvider>,
  );
const settle = () => act(() => new Promise<void>((r) => setTimeout(r, 20)));

describe("the phone's red counts", () => {
  it("follow a save at once, without a page change", async () => {
    show();
    await waitFor(() => expect(screen.getByText("to close 3")).toBeTruthy());
    await act(() => callApi("/api/trip-bookings/complete", { method: "POST", body: {} }));
    await waitFor(() => expect(screen.getByText("to close 2")).toBeTruthy());
    expect(summaryCalls).toBe(2);
  });

  it("are asked for again when a save lands while they are loading", async () => {
    let open = () => {};
    gate = new Promise((r) => (open = r));
    show();
    await act(() => callApi("/api/trip-bookings?id=1", { method: "DELETE" }));
    open();
    await waitFor(() => expect(screen.getByText("to close 2")).toBeTruthy());
    expect(summaryCalls).toBe(2);
  });

  it("are left alone by a read, a refused save and a save that counts nothing", async () => {
    show();
    await waitFor(() => expect(screen.getByText("to close 3")).toBeTruthy());
    await act(async () => {
      await callApi("/api/trip-bookings");
      await callApi("/api/loans/refused", { method: "POST" });
      await callApi("/api/notifications/mark-read", { method: "POST" });
    });
    await settle();
    expect(summaryCalls).toBe(1);
  });

  it("do not retry by themselves when the server fails", async () => {
    summaryStatus = 500;
    show();
    await settle();
    expect(summaryCalls).toBe(1);
  });

  it("are never asked for on desktop", async () => {
    show(false);
    await act(() => callApi("/api/loans", { method: "POST" }));
    await settle();
    expect(summaryCalls).toBe(0);
  });
});

describe("changesSummary", () => {
  it.each([
    ["/api/loans", true],
    ["/api/loans/3/payments", true],
    ["/api/vehicles/documents", true],
    ["/api/driver-attendance", true],
    ["/api/driver-salaries/3/settle", false],
    ["/api/auth/signout", false],
  ])("%s → %s", (path, expected) => expect(changesSummary(path)).toBe(expected));
});
