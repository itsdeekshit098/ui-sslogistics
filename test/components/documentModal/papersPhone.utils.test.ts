import { describe, expect, it } from "vitest";
import { datedPapers, otherPapers, papersSummary, termUsed, timeLeftLong, deletePaperWords } from "@/components/documentModal/papersPhone.utils";
import type { Vehicle } from "@/components/vehiclesPage/vehiclesPage.types";

const TODAY = "2026-12-09";
const base = {
  id: 1,
  vehicle_number: "TS09UB4521",
  vehicle_type: "BUS",
  status: "Active",
  rc_url: "vehicles/rc.pdf",
  permit_url: "vehicles/permit.pdf",
  permit_start_date: "2026-07-01",
  permit_end_date: "2027-06-30",
  permit_status: "active",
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
    // RC, FC, insurance, permit, pollution, road tax (a file with no dates is fine).
    expect(s.states).toEqual(["ok", "ok", "due", "ok", "missing", "ok"]);
    expect([s.ok, s.due, s.expired, s.missing, s.toFix]).toEqual([4, 1, 0, 1, 2]);
  });

  it("counts a dated paper with no file as missing, whatever its dates", () => {
    const s = papersSummary({ ...base, fc_url: undefined, fc_status: "expired" } as Vehicle);
    expect(s.states[1]).toBe("missing");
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
    const papers = datedPapers(base, TODAY);
    expect(papers.map((p) => p.key)).toEqual(["insurance_url", "pollution_url", "tax_url", "permit_url", "fc_url"]);
    const [first] = papers;
    expect(first).toMatchObject({ key: "insurance_url", state: "due", badge: "Ends in 5 days", file: "insurance-2025.pdf", left: "5 days left" });
    expect(papers[2]).toMatchObject({ name: "Road tax", state: "undated", badge: "No dates" });
    expect(papers[3]).toMatchObject({ name: "Permit", state: "ok", badge: "Valid", left: "7 mo left" });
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
  it("lists only the RC, which has no end date", () => {
    expect(otherPapers(base)).toEqual([{ key: "rc_url", name: "Registration (RC)", file: "rc.pdf" }]);
  });
});

describe("deletePaperWords", () => {
  it("names the file, its end date and what the vehicle is left without", () => {
    expect(deletePaperWords({ key: "insurance_url", label: "Insurance", end: "2026-12-14", dated: true }, "vehicles/ins/insurance-2025.pdf", "TS09UB4521")).toEqual({
      title: "Delete this paper?",
      name: "Insurance",
      lines: ["insurance-2025.pdf · ends 14 Dec 2026"],
      text: "The file and its dates are removed, and TS 09 UB 4521 shows as having no insurance paper. You can’t undo this.",
      confirmText: "Delete paper",
    });
  });

  it("does not speak of dates for the RC", () => {
    const words = deletePaperWords({ key: "rc_url", label: "Registration (RC)", end: null, dated: false }, "vehicles/rc.pdf", "TS09UB4521");
    expect(words.lines).toEqual(["rc.pdf"]);
    expect(words.text).toBe("The file is removed, and TS 09 UB 4521 shows as having no RC. You can’t undo this.");
  });
});
