import { describe, expect, it } from "vitest";
import { desktopTabOf, filtersForDesktopTab, quickChoiceOf, quickRange, shortSpan } from "@/components/tripBookingsPage/tripBookingsDesktop.utils";

const TODAY = "2026-12-24"; // a Thursday

describe("the trips tabs", () => {
  it("files a trip under one tab", () => {
    expect(desktopTabOf({ status: "confirmed", start_date: "2026-12-23" }, TODAY)).toBe("to_close");
    expect(desktopTabOf({ status: "confirmed", start_date: TODAY }, TODAY)).toBe("upcoming");
    expect(desktopTabOf({ status: "cancelled", start_date: "2026-12-01" }, TODAY)).toBe("cancelled");
  });

  it("asks for the trips that began before today, keeping the search", () => {
    expect(filtersForDesktopTab("to_close", TODAY, { search: "Ravi" })).toMatchObject({ status: "confirmed", toDate: "2026-12-23", search: "Ravi" });
    expect(filtersForDesktopTab("upcoming", TODAY)).toMatchObject({ status: "confirmed", upcoming: true });
  });
});

it("writes a span of days without repeating what is the same", () => {
  expect(shortSpan("2026-12-12", "2026-12-14", TODAY)).toBe("12 – 14 Dec");
  expect(shortSpan("2026-11-30", "2026-12-02", TODAY)).toBe("30 Nov – 2 Dec");
  expect(shortSpan("2026-12-18", null, TODAY)).toBe("18 Dec");
  expect(shortSpan("2026-12-30", "2027-01-02", TODAY)).toBe("30 Dec 2026 – 2 Jan 2027");
});

describe("quick dates", () => {
  it("runs a week from Monday to Sunday, and a month to its last day", () => {
    expect(quickRange("week", TODAY)).toEqual({ from: "2026-12-21", to: "2026-12-27" });
    expect(quickRange("week", "2026-12-27")).toEqual({ from: "2026-12-21", to: "2026-12-27" });
    expect(quickRange("month", "2028-02-10")).toEqual({ from: "2028-02-01", to: "2028-02-29" });
    expect(quickRange("last_month", "2026-01-31")).toEqual({ from: "2025-12-01", to: "2025-12-31" });
  });

  it("knows which quick choice two days are", () => {
    expect(quickChoiceOf("2026-12-01", "2026-12-31", TODAY)).toBe("month");
    expect(quickChoiceOf("2026-12-02", "2026-12-31", TODAY)).toBe("choose");
  });
});
