import { DATED_PAPERS, type PaperInfo } from "@/lib/datedPapers";
import { computeExpiryStatus } from "@/utils/expiryStatus";

/** A driver's mark for one day, as loadDay returns it. */
interface DayMark {
  is_active: boolean;
  pay_type: "MONTHLY" | "PER_TRIP";
  shifts: string[];
  status: string | null;
}

/**
 * Drivers to mark today and how many already are. Only active, monthly-paid
 * drivers are marked (a per-trip driver has no shifts to mark).
 */
export function attendanceCounts(drivers: DayMark[]): { toMark: number; marked: number } {
  const due = drivers.filter((d) => d.is_active && d.pay_type === "MONTHLY");
  const marked = due.filter((d) => d.shifts.length > 0 || d.status !== null).length;
  return { toMark: due.length, marked };
}

export type VehicleDocs = { status: string | null } & Partial<Record<PaperInfo["end"], string | null>>;

/**
 * Active vehicles, all vehicles, papers expiring (next 30 days)
 * or expired, and how many vehicles have at least one such paper.
 */
export function vehicleCounts(vehicles: VehicleDocs[], today: string, cutoff: string) {
  let expiring = 0;
  let expired = 0;
  let papersDue = 0;
  for (const v of vehicles) {
    let due = false;
    for (const paper of DATED_PAPERS) {
      const status = computeExpiryStatus(v[paper.end], today, cutoff);
      if (status === "expired") expired += 1;
      else if (status === "expiring_soon") expiring += 1;
      else continue;
      due = true;
    }
    if (due) papersDue += 1;
  }
  return {
    active: vehicles.filter((v) => v.status === "Active").length,
    total: vehicles.length,
    expiring,
    expired,
    papersDue,
  };
}

/** Litres added up to two decimals, so float noise never shows. */
export function sumLitres(rows: { fuel_litres: number | string | null }[]): number {
  const total = rows.reduce((sum, r) => sum + (Number(r.fuel_litres) || 0), 0);
  return Math.round(total * 100) / 100;
}

/**
 * The month a YYYY-MM-DD date is in, as moments in Indian time: from its first
 * midnight up to, not including, the next month's. A fill's date carries a
 * time, so ending on the bare last day would leave out that day's fills.
 */
export function monthBounds(today: string): { from: string; before: string } {
  const [year, month] = today.split("-").map(Number);
  const next = new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 10);
  return { from: `${today.slice(0, 7)}-01T00:00:00+05:30`, before: `${next}T00:00:00+05:30` };
}
