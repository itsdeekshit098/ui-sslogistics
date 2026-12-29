import { DATED_PAPERS } from "@/lib/datedPapers";

/** What a changed column is called in an alert. A column that is not here is "Details". */
const NAMES: Record<string, string> = {
  vehicle_number: "Vehicle number",
  vehicle_type: "Type",
  seating_capacity: "Seats",
  company: "Make",
  model: "Model",
  status: "Status",
  last_service_date: "Service date",
  expected_kml: "Mileage",
  tank_capacity: "Tank size",
  fuel_type: "Fuel type",
  owner_type: "Owner",
  owner_name: "Owner",
  owner_entity_id: "Owner",
  ...Object.fromEntries(DATED_PAPERS.flatMap((p) => [[p.start, `${p.name} date`], [p.end, `${p.name} date`], [p.url, `${p.name} paper`]])),
};

const same = (a: unknown, b: unknown) => (a ?? "") === (b ?? "") || String(a ?? "") === String(b ?? "");

/**
 * What an edit changed, for the alert's second line: "Insurance date", or
 * "Status and 2 more". `before` is the row as it was; without it nothing can be
 * told apart, so the line says only that details changed.
 */
export function changedWords(before: Record<string, unknown> | null | undefined, sent: Record<string, unknown>): string {
  if (!before) return "Vehicle details";
  const names = new Set(
    Object.keys(sent)
      .filter((key) => key !== "updated_by" && !same(before[key], sent[key]))
      .map((key) => NAMES[key] ?? "Details"),
  );
  // The named ones first: "Details" says the least.
  const list = [...names].sort((a, b) => Number(a === "Details") - Number(b === "Details"));
  if (list.length === 0) return "Vehicle details";
  if (list.length === 1) return list[0] === "Details" ? "Vehicle details" : list[0];
  if (list.length === 2) return `${list[0]} and ${list[1].charAt(0).toLowerCase()}${list[1].slice(1)}`;
  return `${list[0]} and ${list.length - 1} more`;
}
