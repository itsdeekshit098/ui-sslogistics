import { describe, expect, it } from "vitest";
import { datedPapers, otherPapers, papersSummary, termUsed, timeLeftLong } from "@/components/documentModal/papersPhone.utils";
import type { Vehicle } from "@/components/vehiclesPage/vehiclesPage.types";

const TODAY = "2026-12-09";
const base = {
  id: 1,
  vehicle_number: "TS09UB4521",
  vehicle_type: "BUS",
  status: "Active",
  rc_url: "vehicles/rc.pdf",
  permit_url: "vehicles/permit.pdf",
  tax_url: "vehicles/tax.jpg",
  insurance_url: "vehicles/ins/insurance-2025.pdf",
  insurance_start_date: "2025-12-15",
  insurance_end_date: "2026-12-14",
  insurance_status: "expiring_soon",
  fc_url: "vehicles/fc.jpg",
  fc_start_date: "2025-08-23",
  fc_end_date: "2027-08-22",
  fc_status: "active",
} as unknown as Vehicle;

describe("papersSummary", () => {
  it("counts a paper days from its end as ending soon, not ended", () => {
    const s = papersSummary(base);
    expect(s.states).toEqual(["ok", "due", "ok", "ok", "missing", "ok"]);
    expect([s.ok, s.due, s.expired, s.missing, s.toFix]).toEqual([4, 1, 0, 1, 2]);
  });

  it("counts a dated paper with no file as missing, whatever its dates", () => {
    const s = papersSummary({ ...base, fc_url: undefined, fc_status: "expired" } as Vehicle);
    expect(s.states[2]).toBe("missing");
  });
});

describe("timeLeftLong", () => {
  it.each([
    ["2026-12-14", "5 days left"],
    ["2026-12-10", "1 day left"],
    ["2026-12-09", "Ends today"],
    ["2026-12-08", "Ended yesterday"],
    ["2026-12-01", "Ended 8 days ago"],
    ["2027-08-22", "8 mo left"],
    ["2028-08-22", "1 yr 8 mo left"],
    ["2027-12-09", "1 yr left"],
  ])("%s → %s", (end, text) => expect(timeLeftLong(end, TODAY)).toBe(text));
});

describe("termUsed", () => {
  it("is the share of the term gone by, held between 0 and 1", () => {
    expect(termUsed("2026-12-01", "2026-12-17", TODAY)).toBe(0.5);
    expect(termUsed("2027-01-01", "2027-12-31", TODAY)).toBe(0);
    expect(termUsed("2025-01-01", "2025-12-31", TODAY)).toBe(1);
    expect(termUsed(null, "2026-12-31", TODAY)).toBeNull();
  });
});

describe("datedPapers", () => {
  it("puts the paper to renew first, with its badge and time left", () => {
    const [first, second] = datedPapers(base, TODAY);
    expect(first).toMatchObject({ key: "insurance_url", state: "due", badge: "Ends in 5 days", file: "insurance-2025.pdf", left: "5 days left" });
    expect(second).toMatchObject({ key: "fc_url", state: "ok", badge: "Valid" });
  });

  it("says so when a paper has no file or no dates", () => {
    const papers = datedPapers({ ...base, insurance_url: undefined, fc_end_date: null, fc_status: null } as Vehicle, TODAY);
    expect(papers.find((p) => p.key === "insurance_url")).toMatchObject({ state: "missing", badge: "Not uploaded", left: null });
    expect(papers.find((p) => p.key === "fc_url")).toMatchObject({ state: "undated", badge: "No dates" });
  });

  it("marks an ended paper expired", () => {
    const [first] = datedPapers({ ...base, fc_end_date: "2026-12-01", fc_status: "expired" } as Vehicle, TODAY);
    expect(first).toMatchObject({ key: "fc_url", state: "expired", badge: "Expired", left: "Ended 8 days ago" });
  });
});

describe("otherPapers", () => {
  it("lists the four undated papers with their file names", () => {
    expect(otherPapers(base).map((p) => p.file)).toEqual(["rc.pdf", "permit.pdf", null, "tax.jpg"]);
  });
});
