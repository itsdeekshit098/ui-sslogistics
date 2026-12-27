import { describe, expect, it } from "vitest";
import type { Vehicle } from "@/components/vehiclesPage/vehiclesPage.types";
import { daysUntil, expiryTile, papersCard, paperWhen, vehicleSubLine } from "@/components/vehicleDetailPage/vehicleDetailPhone.utils";

const TODAY = "2026-12-04";
const base = {
  id: 1, vehicle_number: "TN 09 AB 1234", vehicle_type: "TRUCK", truck_type: "TIPPER_TRUCK", seating_capacity: null, company: "Tata", model: "Signa",
  status: "Active", owner_type: "OWN", owner_name: null,
} as unknown as Vehicle;

describe("vehicle detail on a phone", () => {
  it("counts days either side of today", () => {
    expect(daysUntil("2026-12-16", TODAY)).toBe(12);
    expect(daysUntil("2026-12-01", TODAY)).toBe(-3);
  });

  it("describes the vehicle in one line, leaving out a missing detail", () => {
    expect(vehicleSubLine(base)).toBe("Truck · Tipper Truck · Own");
    expect(vehicleSubLine({ ...base, truck_type: null } as Vehicle)).toBe("Truck · Own");
  });

  it("says how long a paper has left, loudest when it has ended", () => {
    expect(expiryTile(null, null, TODAY)).toEqual({ value: "Not set", tone: "neutral" });
    expect(expiryTile("expiring_soon", "2026-12-16", TODAY)).toMatchObject({ subtext: "in 12 days", tone: "warning" });
    expect(expiryTile("expired", "2026-12-01", TODAY)).toMatchObject({ subtext: "ended 3 days ago", tone: "critical" });
    expect(expiryTile("active", "2027-03-03", TODAY)).toMatchObject({ subtext: "89 days left", tone: "neutral" });
  });
});

describe("paperWhen", () => {
  it("counts the days in words, today and either side of it", () => {
    const at = (end: string) => paperWhen(end, TODAY);
    expect(at("2026-11-27")).toBe("Ended 7 days ago");
    expect(at("2026-12-02")).toBe("Ended 2 days ago");
    expect(at("2026-12-03")).toBe("Ended yesterday");
    expect(at("2026-12-04")).toBe("Ends today");
    expect(at("2026-12-05")).toBe("Ends tomorrow");
    expect(at("2026-12-09")).toBe("Ends in 5 days");
  });
});

describe("papersCard", () => {
  /** A vehicle with these papers on file: an end date and the status the server gave it, or no dates. */
  const withPapers = (papers: Record<string, [string, string] | null>) =>
    Object.entries(papers).reduce(
      (v, [key, dates]) => ({ ...v, [`${key}_url`]: `1/${key}.pdf`, ...(dates && { [`${key}_end_date`]: dates[0], [`${key}_status`]: dates[1] }) }),
      base,
    );

  it("counts what needs doing, leaves out zeros, and lists the most urgent first", () => {
    const card = papersCard(
      withPapers({
        permit: ["2026-12-09", "expiring_soon"],
        fc: ["2026-11-27", "expired"],
        insurance: ["2027-01-02", "expiring_soon"],
        tax: ["2027-07-31", "active"],
      }),
      TODAY,
    );
    expect(card.counts.map((c) => c.text)).toEqual(["1 ended", "2 ending soon", "2 not added"]);
    expect(card.bar).toEqual(["expired", "due", "due", "missing", "missing", "ok"]);
    expect(card.due.map((p) => [p.key, p.name, p.when, p.date])).toEqual([
      ["fc_url", "FC", "Ended 7 days ago", "27 Nov"],
      ["permit_url", "Permit", "Ends in 5 days", "9 Dec"],
      ["insurance_url", "Insurance", "Ends in 29 days", "2 Jan 2027"],
    ]);
    expect(card.missing.map((p) => p.name)).toEqual(["RC", "Pollution"]);
    expect(card.fineLine).toBe("1 fine · Road tax till Jul 2027");
    expect(card.allFine).toBeNull();
  });

  it("takes the state from the server's status, never from the date", () => {
    const card = papersCard(withPapers({ fc: ["2026-12-05", "active"] }), TODAY);
    expect(card.due).toEqual([]);
  });

  it("counts a paper with no end date as fine, and never as the next to end", () => {
    const some = papersCard(withPapers({ rc: null, tax: null, fc: ["2027-09-01", "active"], permit: ["2027-03-10", "active"] }), TODAY);
    expect(some.fineLine).toBe("4 fine · next is Permit, Mar 2027");
    expect(papersCard(withPapers({ rc: null, tax: null }), TODAY).fineLine).toBe("2 fine");
  });

  it("asks for a new vehicle's six papers in the order they are listed", () => {
    const card = papersCard(base, TODAY);
    expect(card.counts.map((c) => c.text)).toEqual(["6 not added"]);
    expect(card.missing.map((p) => p.name)).toEqual(["Insurance", "FC", "RC", "Permit", "Pollution", "Road tax"]);
    expect(card.fineLine).toBeNull();
  });

  it("a paper with dates but no file is not added", () => {
    const card = papersCard({ ...base, insurance_end_date: "2026-11-01", insurance_status: "expired" } as Vehicle, TODAY);
    expect(card.missing).toHaveLength(6);
    expect(card.due).toEqual([]);
  });

  it("says when all six are fine, and which ends next", () => {
    const six = { rc: null, permit: null, pollution: null, tax: null };
    expect(papersCard(withPapers({ ...six, fc: ["2027-09-01", "active"], insurance: ["2027-03-10", "active"] }), TODAY).allFine).toEqual({
      next: "Next to end: Insurance, Mar 2027",
    });
    expect(papersCard(withPapers({ ...six, fc: null, insurance: null }), TODAY).allFine).toEqual({ next: null });
  });
});
