import { describe, expect, it } from "vitest";
import { fillBadge, fillDateTime, fillWhoLine, groupByFillDay, mileageTone } from "@/components/dieselPhoneList/dieselPhoneList.utils";

describe("fillDateTime", () => {
  it("gives the India date and a lower-case 12-hour time", () => {
    expect(fillDateTime("2026-12-04T04:10:00Z")).toEqual({ date: "2026-12-04", time: "9:40 am" });
  });

  it("moves a late-evening UTC fill to the next India day", () => {
    expect(fillDateTime("2026-12-03T20:00:00Z").date).toBe("2026-12-04");
  });
});

describe("groupByFillDay", () => {
  it("groups consecutive fills by India day, keeping the server's order", () => {
    const rows = [
      { id: 3, fill_date: "2026-12-04T04:10:00Z" },
      { id: 2, fill_date: "2026-12-03T20:00:00Z" },
      { id: 1, fill_date: "2026-12-01T02:20:00Z" },
    ];
    expect(groupByFillDay(rows).map((g) => [g.date, g.rows.map((r) => r.id)])).toEqual([
      ["2026-12-04", [3, 2]],
      ["2026-12-01", [1]],
    ]);
  });
});

describe("mileageTone", () => {
  it("is low only when more than 10% under expected", () => {
    expect(mileageTone({ kml: 3.6, dev_pct: -20, cycle_status: "closed" })).toBe("low");
    expect(mileageTone({ kml: 4.1, dev_pct: -10, cycle_status: "closed" })).toBe("ok");
  });

  it("says the cycle is open when there is no figure yet", () => {
    expect(mileageTone({ kml: null, dev_pct: null, cycle_status: "open" })).toBe("open");
    expect(mileageTone({ kml: null, dev_pct: null, cycle_status: "closed" })).toBe("none");
  });
});

describe("fillBadge and fillWhoLine", () => {
  const fill = { driver_name: "Ramesh K", fill_type: "full", kml: 4.2 as number | null };
  it("leaves the tank out when the badge already says it", () => {
    expect(fillBadge(fill)).toBe("mileage");
    expect(fillWhoLine(fill)).toBe("Ramesh K");
    expect(fillBadge({ fill_type: "partial", kml: null })).toBe("not-full");
    expect(fillWhoLine({ ...fill, fill_type: "partial", kml: null })).toBe("Ramesh K");
  });
  it("says full tank for a first full fill, which has no mileage and no badge", () => {
    expect(fillBadge({ fill_type: "full", kml: null })).toBeNull();
    expect(fillWhoLine({ ...fill, kml: null })).toBe("Ramesh K · full tank");
  });
});
