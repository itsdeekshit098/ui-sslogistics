import { describe, expect, it } from "vitest";
import { coverLine, daysLeftText, warrantyBadge, warrantyLength } from "@/components/warrantyPage/warrantyPhoneRow.utils";

const TODAY = "2026-12-04";

describe("warranty on a phone", () => {
  it("says until when a part is covered, when it ends soon, or when it ended", () => {
    expect(coverLine({ warranty_expiry: "2026-12-13", warranty_status: "expiring_soon" }, TODAY)).toBe("Ends 13 Dec");
    expect(coverLine({ warranty_expiry: "2026-10-30", warranty_status: "expired" }, TODAY)).toBe("Ended 30 Oct");
    expect(coverLine({ warranty_expiry: "2027-03-01", warranty_status: "active" }, TODAY)).toMatch(/^Till .*2027/);
  });

  it("counts the days left on one ending soon", () => {
    expect(warrantyBadge({ warranty_expiry: "2026-12-13", warranty_status: "expiring_soon" }, TODAY)).toEqual({ label: "9 days left", variant: "warning-subtle" });
    expect(warrantyBadge({ warranty_expiry: "2026-12-05", warranty_status: "expiring_soon" }, TODAY).label).toBe("1 day left");
    expect(warrantyBadge({ warranty_expiry: "2026-12-04", warranty_status: "expiring_soon" }, TODAY).label).toBe("Ends today");
    expect(warrantyBadge({ warranty_expiry: "2026-10-30", warranty_status: "expired" }, TODAY).label).toBe("Expired");
    expect(warrantyBadge({ warranty_expiry: "2027-03-01", warranty_status: "active" }, TODAY).label).toBe("Active");
  });
});

describe("the desktop's warranty words", () => {
  it("counts the days left, or since it ended", () => {
    const on = (warranty_expiry: string) => daysLeftText({ warranty_expiry }, "2026-12-24");
    expect(on("2027-05-18")).toBe("145 days left");
    expect(on("2026-12-24")).toBe("Ends today");
    expect(on("2026-12-23")).toBe("Ended 1 day ago");
  });

  it("writes one month, not 1 months", () => {
    expect(warrantyLength({ warranty_duration: 1, warranty_duration_unit: "months" })).toBe("1 month");
    expect(warrantyLength({ warranty_duration: 2, warranty_duration_unit: "years" })).toBe("2 years");
  });
});
