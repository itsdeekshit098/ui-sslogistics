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

interface VehicleDocs {
  status: string | null;
  insurance_end_date: string | null;
  fc_end_date: string | null;
}

/**
 * Active vehicles, all vehicles, insurance/FC papers expiring (next 30 days)
 * or expired, and how many vehicles have at least one such paper.
 */
export function vehicleCounts(vehicles: VehicleDocs[], today: string, cutoff: string) {
  let expiring = 0;
  let expired = 0;
  let papersDue = 0;
  for (const v of vehicles) {
    let due = false;
    for (const date of [v.insurance_end_date, v.fc_end_date]) {
      const status = computeExpiryStatus(date, today, cutoff);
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

/** The first and last day of the month a YYYY-MM-DD date is in. */
export function monthBounds(today: string): { from: string; to: string } {
  const [year, month] = today.split("-").map(Number);
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return { from: `${today.slice(0, 7)}-01`, to: `${today.slice(0, 7)}-${String(last).padStart(2, "0")}` };
}
