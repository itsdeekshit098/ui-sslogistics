import { apiError } from "@/lib/apiResponse";
import { DATED_PAPERS, type PaperInfo } from "@/lib/datedPapers";

/** The papers whose dates have been in the database since sql/22; the rest came with sql/56. */
export const FIRST_DATED_PAPERS: readonly PaperInfo[] = DATED_PAPERS.filter((p) => p.key === "fc" || p.key === "insurance");

/**
 * "sql/56 hasn't been applied to this database yet." Only for its own columns:
 * another missing column is a real fault and must not be passed over.
 */
export function isMissingPaperDates(error: { code?: string; message?: string } | null | undefined): boolean {
  if (error?.code !== "PGRST204" && error?.code !== "42703") return false;
  return /(permit|pollution|tax)_(start|end)_date/.test(error.message ?? "");
}

export function paperDatesNotReady(): Response {
  return apiError("Dates for permit, pollution and road tax are not set up yet. Ask an admin to apply sql/56.", 503);
}
