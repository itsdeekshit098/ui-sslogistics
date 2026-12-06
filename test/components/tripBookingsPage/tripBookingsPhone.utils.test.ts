import { describe, it, expect } from "vitest";
import {
  balanceDue,
  dateRange,
  dayHeading,
  daysBetween,
  groupByDay,
  previousDay,
  telHref,
  tripPhase,
} from "@/components/tripBookingsPage/tripBookingsPhone.utils";

describe("trip phone helpers", () => {
  it("steps back a day across a month end", () => {
    expect(previousDay("2026-12-01")).toBe("2026-11-30");
    expect(previousDay("2026-03-01")).toBe("2026-02-28");
  });

  it("counts both ends of a trip", () => {
    expect(daysBetween("2026-12-04", "2026-12-05")).toBe(2);
    expect(daysBetween("2026-12-04", "2026-12-04")).toBe(1);
  });

  it("names today, tomorrow and yesterday", () => {
    expect(dayHeading("2026-12-04", "2026-12-04")).toBe("Today · Fri 4 Dec");
    expect(dayHeading("2026-12-05", "2026-12-04")).toBe("Tomorrow · Sat 5 Dec");
    expect(dayHeading("2026-12-03", "2026-12-04")).toBe("Yesterday · Thu 3 Dec");
    expect(dayHeading("2026-12-07", "2026-12-04")).toBe("Mon 7 Dec");
  });

  it("writes a one-day and a two-day range", () => {
    expect(dateRange("2026-12-05", null)).toBe("Sat 5 Dec · 1 day");
    expect(dateRange("2026-12-04", "2026-12-05")).toBe("Fri 4 Dec → Sat 5 Dec · 2 days");
    // An end before the start is treated as a one-day trip.
    expect(dateRange("2026-12-05", "2026-12-01")).toBe("Sat 5 Dec · 1 day");
  });

  it("knows when a trip is booked, on the road or ended", () => {
    const t = (start: string, end: string | null) => ({ status: "confirmed" as const, start_date: start, end_date: end });
    expect(tripPhase(t("2026-12-06", null), "2026-12-04")).toBe("booked");
    expect(tripPhase(t("2026-12-04", "2026-12-05"), "2026-12-04")).toBe("on_road");
    expect(tripPhase(t("2026-12-03", "2026-12-05"), "2026-12-04")).toBe("on_road");
    expect(tripPhase(t("2026-12-01", "2026-12-02"), "2026-12-04")).toBe("ended");
    expect(tripPhase({ ...t("2026-12-01", null), status: "completed" }, "2026-12-04")).toBe("completed");
  });

  it("groups consecutive rows by start day", () => {
    const rows = [{ start_date: "a" }, { start_date: "a" }, { start_date: "b" }];
    expect(groupByDay(rows).map((g) => [g.date, g.rows.length])).toEqual([["a", 2], ["b", 1]]);
  });

  it("works out the balance still due", () => {
    expect(balanceDue({ quoted_amount: 30000, advance_amount: 8000 })).toBe(22000);
    expect(balanceDue({ quoted_amount: 5000, advance_amount: 8000 })).toBe(0);
    expect(balanceDue({ quoted_amount: null, advance_amount: 8000 })).toBeNull();
  });

  it("makes a dial link only from a real number", () => {
    expect(telHref("90030 33445")).toBe("tel:9003033445");
    expect(telHref("")).toBeNull();
    expect(telHref(null)).toBeNull();
  });
});
