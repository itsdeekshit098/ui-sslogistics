import type { OpenRepairs } from "@/app/api/repair-records/repair.open";
import { plateText } from "@ui/utils/spacedPlate";
import { repairTitle } from "./repairPhoneRow";
import type { RepairCategory } from "./repairRecordsPage.types";

/** Whole days between two calendar days. */
export function daysSince(day: string, today: string): number {
  return Math.max(0, Math.round((Date.parse(today) - Date.parse(day.slice(0, 10))) / 86_400_000));
}

const inDays = (n: number) => (n === 0 ? "since today" : n === 1 ? "1 day so far" : `${n} days so far`);

/** "Clutch slipping, TS 09 UD 0456", or the oldest of several. */
export function stillOpenText(open: OpenRepairs): string {
  const { count, oldest } = open.still_open;
  if (!oldest) return "Everything is fixed";
  const what = [repairTitle({ issues: oldest.issues, category: oldest.category as RepairCategory }), oldest.vehicle_number && plateText(oldest.vehicle_number)].filter(Boolean).join(", ");
  return count === 1 ? what : `Oldest: ${what}`;
}

export function offRoadText(open: OpenRepairs, today: string): { value: string; sub: string } {
  const { vehicles, since } = open.off_road;
  if (!vehicles || !since) return { value: "None", sub: "No vehicle in maintenance has a repair open" };
  const days = inDays(daysSince(since, today));
  return { value: vehicles === 1 ? "1 vehicle" : `${vehicles} vehicles`, sub: vehicles === 1 ? days : `Longest: ${days}` };
}
