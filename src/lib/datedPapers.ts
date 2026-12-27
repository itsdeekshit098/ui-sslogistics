/**
 * A vehicle's papers that have a start and an end date, and the columns each
 * one uses. Everything that saves, counts, filters or shows paper dates reads
 * this list, so a paper added here is added everywhere. RC is not here: it has
 * no end date. `scripts/check-document-expiry.js` runs outside the app and
 * keeps its own copy.
 */
const paper = <K extends string, N extends string>(key: K, name: N, title: string) => ({
  key,
  /** In a sentence or a small tile: "Permit ends 14 Dec". */
  name,
  /** As a heading: "Pollution (PUC)". */
  title,
  url: `${key}_url` as const,
  start: `${key}_start_date` as const,
  end: `${key}_end_date` as const,
  /** Worked out by the server on every read; never stored. */
  status: `${key}_status` as const,
  /** The query parameter that filters the vehicle list by it. */
  filter: `${key}Status` as const,
});

export const DATED_PAPERS = [
  paper("fc", "FC", "Fitness (FC)"),
  paper("insurance", "Insurance", "Insurance"),
  paper("permit", "Permit", "Permit"),
  paper("pollution", "Pollution", "Pollution (PUC)"),
  paper("tax", "Road tax", "Road tax"),
] as const;

export type PaperInfo = (typeof DATED_PAPERS)[number];
export type PaperKey = PaperInfo["key"];
export type PaperFilter = PaperInfo["filter"];

/** Whether a column holds a paper's date, so its status has to be read again. */
export function isPaperDateField(field: string): boolean {
  return DATED_PAPERS.some((p) => p.start === field || p.end === field);
}

export type PaperState = "ok" | "due" | "expired" | "missing";

/**
 * How a paper stands, from its file and the status the server worked out. No
 * file is missing whatever its dates say; a file with no end date is fine.
 */
export function paperState(file: string | null | undefined, status?: "active" | "expiring_soon" | "expired" | null): PaperState {
  if (!file) return "missing";
  return status === "expired" ? "expired" : status === "expiring_soon" ? "due" : "ok";
}
