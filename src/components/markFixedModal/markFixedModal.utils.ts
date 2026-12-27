import type { RepairRecordWithVehicle } from "@/components/repairRecordsPage";
import { repairTitle } from "@/components/repairRecordsPage/repairPhoneRow";
import type { Vehicle } from "@/components/vehiclesPage";
import { DATED_PAPERS } from "@/lib/datedPapers";
import { formatDayMonth } from "@/lib/format";

/** Where the vehicle is once its repair is fixed. */
export type Place = "road" | "maintenance";

type Papers = Pick<Vehicle, (typeof DATED_PAPERS)[number]["status"]>;

/** "FC", "FC and insurance", "FC, insurance and permit": words in a sentence. */
function inWords(names: string[]): string {
  return names.length < 2 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/** "Its FC and insurance have ended. Renew both before it runs again.", or null when none has. */
export function endedPapersText(v: Papers): string | null {
  const ended = DATED_PAPERS.filter((p) => v[p.status] === "expired").map((p) => (p.name === "FC" ? "FC" : p.name.toLowerCase()));
  if (!ended.length) return null;
  const them = ended.length === 1 ? "it" : ended.length === 2 ? "both" : "them";
  return `Its ${inWords(ended)} ${ended.length === 1 ? "has" : "have"} ended. Renew ${them} before it runs again.`;
}

/** Names the vehicle's other open repairs; null when this is the last. */
export function otherRepairsText(others: Pick<RepairRecordWithVehicle, "issues" | "category" | "repair_date">[], plate: string): string | null {
  if (!others.length) return null;
  const named = others.slice(0, 3).map((r) => `${repairTitle(r)}, since ${formatDayMonth(r.repair_date)}`);
  const more = others.length - named.length;
  const list = named.join("; ") + (more > 0 ? `; and ${more} more` : "");
  return others.length === 1 ? `Another repair on ${plate} is still open: ${list}.` : `${others.length} other repairs on ${plate} are still open: ${list}.`;
}

/** Back on the road, unless another repair is keeping it. */
export const startingPlace = (others: number): Place => (others > 0 ? "maintenance" : "road");
