// @vitest-environment jsdom
import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useLatestOnly } from "@/hooks/useLatestOnly";
import { listEmptyMessage } from "@/hooks/useStoredList";
import { calendarUrl, fundingsUrl } from "@/components/loansPage/loansPage.utils";

describe("useLatestOnly", () => {
  it("accepts only the newest request", () => {
    const { result } = renderHook(() => useLatestOnly());
    const first = result.current();
    const second = result.current();
    expect(first()).toBe(false);
    expect(second()).toBe(true);
  });
});

describe("listEmptyMessage", () => {
  it("never says there are none when the list didn't load", () => {
    expect(listEmptyMessage(false, "No drivers found.")).toBe("No drivers found.");
    expect(listEmptyMessage(true, "No drivers found.")).toMatch(/Couldn't load/);
  });
});

describe("calendarUrl", () => {
  it("asks for the whole month, leap years included", () => {
    expect(calendarUrl("2028-02-01")).toBe("/api/loans/calendar?from=2028-02-01&to=2028-02-29");
    expect(calendarUrl("2026-12-01")).toBe("/api/loans/calendar?from=2026-12-01&to=2026-12-31");
  });
});

describe("fundingsUrl", () => {
  it("sends only the filters that are set", () => {
    expect(fundingsUrl("LENT", { status: "", funder: "", sort: "newest" })).toBe(
      "/api/fundings?page_size=50&direction=LENT&sort=newest",
    );
    expect(fundingsUrl("BORROWED", { status: "OPEN", funder: "7", sort: "rate" })).toBe(
      "/api/fundings?page_size=50&direction=BORROWED&sort=rate&status=OPEN&funder_id=7",
    );
  });
});
