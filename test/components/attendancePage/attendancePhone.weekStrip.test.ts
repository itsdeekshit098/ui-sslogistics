import { describe, expect, it } from "vitest";
import { weekStrip } from "@/components/attendancePage/attendancePhone";

describe("weekStrip", () => {
  it("ends on today when today is chosen", () => {
    expect(weekStrip("2026-12-09", "2026-12-09")).toEqual([
      "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06", "2026-12-07", "2026-12-08", "2026-12-09",
    ]);
  });
  it("never runs past today", () => {
    expect(weekStrip("2026-12-08", "2026-12-09").at(-1)).toBe("2026-12-09");
  });
  it("puts an older day near the middle, across a month end", () => {
    const days = weekStrip("2026-11-28", "2026-12-09");
    expect(days[0]).toBe("2026-11-25");
    expect(days[3]).toBe("2026-11-28");
    expect(days.at(-1)).toBe("2026-12-01");
  });
});
