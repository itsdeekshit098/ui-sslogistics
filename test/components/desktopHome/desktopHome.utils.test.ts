import { describe, expect, it } from "vitest";
import { homeRows, joinNames, longDate, papersEndedLine, shortNames, weekDay, weekSoFar } from "@/components/desktopHome/desktopHome.utils";
import type { HomeDetails } from "@/app/api/home/details/home-details.types";
import { HOME_DETAILS, HOME_SUMMARY } from "../../../e2e/fixtures/smoke.fixtures";

const summary = HOME_SUMMARY as unknown as Parameters<typeof homeRows>[0];
const details = HOME_DETAILS as HomeDetails;
const row = (rows: ReturnType<typeof homeRows>, id: string) => rows.find((r) => r.id === id);

describe("names in a line", () => {
  it("joins them, and stops naming after four", () => {
    expect([joinNames([]), joinNames(["A"]), joinNames(["A", "B"]), joinNames(["A", "B", "C"])]).toEqual(["", "A", "A and B", "A, B and C"]);
    expect(shortNames(["A", "B", "C", "D"])).toBe("A, B, C and D");
    expect(shortNames(["A", "B", "C", "D", "E"])).toBe("A, B, C and 2 more");
  });

  it("says which vehicles have papers that ended, and how many", () => {
    const v = (vehicle_number: string, count: number) => ({ vehicle_number, count });
    const plain = (s: string) => s.replace(/\u00a0/g, " ");
    expect(plain(papersEndedLine([v("TS09UD0456", 1)]))).toBe("TS 09 UD 0456 has one");
    expect(plain(papersEndedLine([v("TS09UD0456", 2), v("TS08UA7733", 1), v("TS09UC1187", 1)]))).toBe("TS 09 UD 0456 has two, TS 08 UA 7733 and TS 09 UC 1187 one each");
  });
});

describe("homeRows", () => {
  it("puts names and money behind each count for an admin, with working links", () => {
    const rows = homeRows(summary, details, "admin");
    expect(rows.map((r) => r.id)).toEqual(["emis", "papers", "close", "driver", "attendance"]);
    expect(row(rows, "emis")).toMatchObject({ title: "1 EMI is overdue", line: "₹41,300 · State Bank of India, 44 days late", href: "/admin/loans?tab=calendar" });
    expect(row(rows, "close")).toMatchObject({ line: "₹53,500 still to collect from Anitha Rao", href: "/admin/trip-bookings?tab=to_close" });
    expect(row(rows, "attendance")?.line).toBe("4 of 8 done. Per-trip drivers are not counted");
    expect(rows.every((r) => r.href.startsWith("/admin/"))).toBe(true);
  });

  it("keeps the counts when the details did not load", () => {
    const rows = homeRows(summary, null, "admin");
    expect(rows.map((r) => r.id)).toEqual(["emis", "papers", "close", "driver", "attendance"]);
    expect(row(rows, "close")?.line).toBe("Started before today");
  });

  it("gives staff the open repair and no money", () => {
    const staff = { ...summary, money: null, needs_you: { ...summary.needs_you, emis_overdue: null } } as typeof summary;
    const rows = homeRows(staff, { ...details, money: null, to_close: { customers: ["Anitha Rao"], to_collect: null } }, "staff");
    expect(row(rows, "repairs")?.title).toBe("1 repair has been open for 36 days");
    expect(row(rows, "close")?.line).toBe("Anitha Rao");
    expect(rows.map((r) => r.title + r.line).join()).not.toContain("₹");
  });

  it("asks for interest once a month of it has built up", () => {
    const money = { ...details.money!, interest_due: { amount: 8750, count: 1, name: "Ramesh Gupta", funding_id: 3 } };
    expect(row(homeRows(summary, { ...details, money }, "admin"), "interest")).toMatchObject({ title: "₹8,750 interest is due", href: "/admin/fundings/3", action: "Pay" });
  });
});

describe("a driver's week", () => {
  const driver: Parameters<typeof weekDay>[2] = { shift_count: 2, pay_type: "MONTHLY" };

  it("runs from Monday to today", () => {
    expect(weekSoFar("2026-12-24")).toEqual(["2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24"]);
    expect(weekSoFar("2026-12-21")).toEqual(["2026-12-21"]);
    expect(weekSoFar("2026-12-27")).toHaveLength(7);
  });

  it("names each day's mark, with a full day being this driver's own shifts", () => {
    const day = (mark: Parameters<typeof weekDay>[3], who: Parameters<typeof weekDay>[2] = driver) => {
      const { label, tone } = weekDay("2026-12-21", "2026-12-24", who, mark);
      return `${label}/${tone}`;
    };
    expect(day({ shifts: ["A", "B"], status: null })).toBe("Full day/success");
    expect(day({ shifts: ["A", "B"], status: null }, { shift_count: 3, pay_type: "MONTHLY" })).toBe("A and B/success");
    expect(day({ shifts: [], status: "ABSENT" })).toBe("Absent/danger");
    expect(day({ shifts: [], status: "HOLIDAY" })).toBe("Holiday/warning");
    expect(day(undefined)).toBe("Not marked/neutral");
    expect(weekDay("2026-12-24", "2026-12-24", driver, undefined).day).toBe("Today");
    expect(weekDay("2026-12-21", "2026-12-24", driver, undefined).day).toBe("Mon 21");
  });
});

it("longDate writes the day in full", () => {
  expect(longDate("2026-12-24")).toBe("Thursday, 24 December 2026");
});
