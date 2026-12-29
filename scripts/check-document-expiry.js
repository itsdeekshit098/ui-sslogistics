/* eslint-disable @typescript-eslint/no-require-imports */
// The papers part of the 8:30 job (scripts/morning-alerts.js): which vehicles'
// insurance, FC (fitness certificate), permit, pollution certificate or road
// tax has ended or ends soon. It sends nothing itself.
const { paper } = require("./lib/alertWords");
const { daysBetween } = require("./lib/days");

// Days before the end date at which the office is told. 0 is the last day, and
// any day after it for a paper whose last day was missed.
const THRESHOLDS = [30, 7, 1, 0];

const DOC_TYPES = [
  { key: "insurance", endField: "insurance_end_date", label: "Insurance" },
  { key: "fc", endField: "fc_end_date", label: "FC" },
  // From sql/56. The app's own list is src/lib/datedPapers.ts; keep the two the same.
  { key: "permit", endField: "permit_end_date", label: "Permit" },
  { key: "pollution", endField: "pollution_end_date", label: "Pollution certificate" },
  { key: "tax", endField: "tax_end_date", label: "Road tax" },
];

/** Every vehicle with its papers' end dates; the two older papers only if sql/56 isn't applied yet. */
async function loadVehicles(supabase) {
  const read = (docTypes) =>
    supabase.from("vehicles").select(["id", "vehicle_number", ...docTypes.map((d) => d.endField)].join(", "));
  const all = await read(DOC_TYPES);
  if (all.error?.code !== "42703" || !/(permit|pollution|tax)_end_date/.test(all.error.message)) return all;
  console.warn("Permit, pollution and road tax dates are not set up (sql/56): checking insurance and FC only.");
  return read(DOC_TYPES.slice(0, 2));
}

/** `today` is India's date. A failed read throws: the job then says so, and the other checks go on. */
async function checkPapers(supabase, today) {
  const { data: vehicles, error } = await loadVehicles(supabase);
  if (error) throw new Error(`Failed to load vehicles: ${error.message}`);

  const things = [];
  for (const vehicle of vehicles || []) {
    for (const docType of DOC_TYPES) {
      const endDate = vehicle[docType.endField];
      if (!endDate) continue;
      const left = daysBetween(today, endDate);
      // Only the nearest day passed: one paper is one alert, even after a missed run.
      const threshold = THRESHOLDS.filter((t) => left <= t).pop();
      if (threshold !== undefined) things.push(paper({ vehicle, docType, endDate, left, threshold }));
    }
  }
  return things;
}

module.exports = { checkPapers };
