// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { renderHook, act, cleanup } from "@testing-library/react";
import { usePendingNavigation } from "@/hooks/usePendingNavigation";

let pathname = "/admin/trip-bookings";
vi.mock("next/navigation", () => ({
  usePathname: () => pathname,
}));

function clickLink(href: string, init: MouseEventInit = {}, attrs: Record<string, string> = {}) {
  const link = document.createElement("a");
  link.setAttribute("href", href);
  for (const [k, v] of Object.entries(attrs)) link.setAttribute(k, v);
  document.body.appendChild(link);
  act(() => {
    link.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, button: 0, ...init }));
  });
  link.remove();
}

beforeEach(() => {
  pathname = "/admin/trip-bookings";
  window.history.replaceState(null, "", pathname);
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("usePendingNavigation", () => {
  it("names the page a tapped link goes to, until the router shows it", () => {
    const { result, rerender } = renderHook(() => usePendingNavigation(true));
    expect(result.current).toBeNull();

    clickLink("/admin/diesel-records");
    expect(result.current).toBe("/admin/diesel-records");

    pathname = "/admin/diesel-records";
    rerender();
    expect(result.current).toBeNull();

    // Coming back to the page it was tapped on later does not revive it.
    pathname = "/admin/trip-bookings";
    rerender();
    expect(result.current).toBeNull();
  });

  it("ignores links that do not leave the page or open elsewhere", () => {
    const { result } = renderHook(() => usePendingNavigation(true));
    clickLink("/admin/trip-bookings?tab=completed");
    clickLink("#top");
    clickLink("https://example.com/admin/loans");
    clickLink("/admin/loans", { metaKey: true });
    clickLink("/admin/loans", { button: 1 });
    clickLink("/admin/loans", {}, { target: "_blank" });
    clickLink("/api/export.csv", {}, { download: "" });
    clickLink("/admin/loans", {}, { "data-no-progress": "" });
    expect(result.current).toBeNull();
  });

  it("does nothing when turned off (desktop)", () => {
    const { result } = renderHook(() => usePendingNavigation(false));
    clickLink("/admin/diesel-records");
    expect(result.current).toBeNull();
  });

  it("gives up after 10 seconds, or when the back button is used", () => {
    const { result } = renderHook(() => usePendingNavigation(true));
    clickLink("/admin/diesel-records");
    act(() => vi.advanceTimersByTime(10_000));
    expect(result.current).toBeNull();

    clickLink("/admin/loans");
    expect(result.current).toBe("/admin/loans");
    act(() => {
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    expect(result.current).toBeNull();
  });
});
