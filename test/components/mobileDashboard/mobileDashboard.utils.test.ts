import { describe, it, expect } from "vitest";
import { homeCounts, monthShort, needsYouRows, todayTiles, tripDates } from "@/components/mobileDashboard/mobileDashboard.utils";

const NONE = {
  trips_to_close: 0,
  drivers_unmarked: 0,
  bookings_without_driver: 0,
  documents_expiring: 0,
  documents_expired: 0,
  emis_overdue: 0,
};

describe("Home's Needs you today", () => {
  it("shows nothing when nothing waits, or when the role may not see it", () => {
    expect(needsYouRows(NONE)).toEqual([]);
    expect(
      needsYouRows({ trips_to_close: null, drivers_unmarked: null, bookings_without_driver: null, documents_expiring: null, documents_expired: null, emis_overdue: null }),
    ).toEqual([]);
  });

  it("puts papers, EMIs, trips to close, attendance and drivers in that order", () => {
    const rows = needsYouRows({ trips_to_close: 2, drivers_unmarked: 4, bookings_without_driver: 1, documents_expiring: 3, documents_expired: 0, emis_overdue: 1 });
    expect(rows.map((r) => r.id)).toEqual(["papers", "emis", "close", "attendance", "driver"]);
    expect(rows.map((r) => r.title)).toEqual(["3 papers due", "1 EMI overdue", "2 trips to close", "4 not marked", "A trip needs a driver"]);
    expect(rows.map((r) => r.action)).toEqual(["Renew", "Pay", "Close", "Mark", "Assign"]);
  });

  it("says when papers have already expired, and how many more are due", () => {
    const [row] = needsYouRows({ ...NONE, documents_expired: 1, documents_expiring: 2 });
    expect(row).toMatchObject({ title: "1 paper expired", tone: "danger" });
    expect(row.line).toContain("2 more due");
  });
});

describe("red counts", () => {
  it("adds counts by the page the work is on, and drops zero and null", () => {
    expect(homeCounts({ ...NONE, trips_to_close: 2, documents_expired: 1, emis_overdue: null })).toEqual({
      "/admin/trip-bookings": 2,
      "/admin/vehicles": 1,
    });
  });
});

describe("dates and words", () => {
  it("writes a trip's dates short", () => {
    expect(tripDates("2026-12-12", "2026-12-14")).toBe("12–14 Dec");
    expect(tripDates("2026-12-18", null)).toBe("18 Dec");
    expect(tripDates("2026-12-30", "2027-01-02")).toBe("30 Dec – 2 Jan");
  });

  it("names the month", () => {
    expect(monthShort("2026-12-08")).toBe("Dec");
  });
});

describe("summary replies", () => {
  it("accepts only a reply with the summary's parts", async () => {
    const { isHomeSummary } = await import("@/hooks/useHomeSummary");
    expect(isHomeSummary({})).toBe(false);
    expect(isHomeSummary(null)).toBe(false);
    expect(isHomeSummary({ today: "2026-12-08", today_stats: {}, needs_you: {} })).toBe(true);
  });
});

describe("Home's Today tiles", () => {
  const STATS = { trips_on_road: 2, drivers_marked: 3, drivers_to_mark: 5, vehicles_active: 7, vehicles_total: 8, vehicles_papers_due: 2, diesel_litres_month: 1250 };
  const NEEDS = { trips_to_close: 4, drivers_unmarked: 2, bookings_without_driver: 0, documents_expiring: 1, documents_expired: 2, emis_overdue: 0 };

  it("gives each role its tiles before the figures arrive, with no values yet", () => {
    expect(todayTiles("admin", "2026-12-08", null).map((t) => t.id)).toEqual(["trips", "attendance", "vehicles", "papers"]);
    expect(todayTiles("staff", "2026-12-08", null).map((t) => t.id)).toEqual(["trips", "vehicles", "papers"]);
    expect(todayTiles("driver", "2026-12-08", null).map((t) => t.id)).toEqual(["diesel"]);
    expect(todayTiles("admin", "2026-12-08", null).every((t) => t.value === null)).toBe(true);
  });

  it("says one vehicle, and turns calm when no papers are due", () => {
    const one = todayTiles("staff", "2026-12-08", { today_stats: { ...STATS, vehicles_papers_due: 1 }, needs_you: NEEDS });
    expect(one[2]).toMatchObject({ unit: "vehicle due", tone: "danger" });
    const none = todayTiles("staff", "2026-12-08", { today_stats: { ...STATS, vehicles_papers_due: 0 }, needs_you: NEEDS });
    expect(none[2]).toMatchObject({ value: "0", tone: "success" });
  });

  it("fills in the server's figures once they arrive", () => {
    const tiles = todayTiles("superadmin", "2026-12-08", { today_stats: STATS, needs_you: NEEDS });
    expect(tiles.map((t) => t.value)).toEqual(["4", "3/5", "7/8", "2"]);
    expect(tiles[0].unit).toBe("to close");
    expect(tiles[0].href).toBe("/admin/trip-bookings?tab=to_close");
    expect(tiles[3]).toMatchObject({ label: "Insurance / FC", unit: "vehicles due", tone: "danger", href: "/admin/vehicles?papers=due" });
    const driver = todayTiles("driver", "2026-12-08", { today_stats: STATS, needs_you: NEEDS });
    expect(driver.map((t) => [t.label, t.value])).toEqual([["Diesel in Dec", "1,250"]]);
  });
});
