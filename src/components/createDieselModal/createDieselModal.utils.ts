import { useLoadData } from "@/hooks/useLoadData";
import { todayInIndia } from "@/lib/dateOnly";
import { formatDate } from "@/lib/format";
import type { DieselRecord } from "@/app/admin/diesel-records/dieselRecords.types";

const km = (n: number) => `${n.toLocaleString("en-IN")} km`;

/** What the reading being typed means beside the vehicle's last one. */
export function odometerNotice(reading: string, last: Pick<DieselRecord, "current_odo"> | undefined): { tone: "danger" | "info"; text: string } | null {
  const now = Number(reading);
  if (!last || reading.trim() === "" || !Number.isFinite(now)) return null;
  const driven = Math.round((now - Number(last.current_odo)) * 10) / 10;
  if (driven < 0) return { tone: "danger", text: "This is lower than the last reading. Check the number." };
  return driven > 0 ? { tone: "info", text: `${km(driven)} driven since the last fill.` } : null;
}

/** "Last fill was at 87,410 km", with its day when it wasn't today. */
export function lastFillHint(last: Pick<DieselRecord, "current_odo" | "fill_date"> | undefined, today = todayInIndia()): string | undefined {
  if (!last) return undefined;
  const day = new Date(last.fill_date).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  return `Last fill was at ${km(Number(last.current_odo))}${day === today ? "" : `, ${formatDate(last.fill_date)}`}`;
}

/** The newest fill of a vehicle, or undefined while it loads, fails, or there is none. */
export function useLastFill(vehicleId: string): DieselRecord | undefined {
  return useLoadData<{ data: DieselRecord[] }>(vehicleId ? `/api/diesel-records?vehicle_id=${vehicleId}&page=1&pageSize=1` : null, { group: vehicleId }).data?.data?.[0];
}
