import { formatCurrency, formatDate } from "@/lib/format";
import type { DieselRecordWithVehicle } from "@/app/admin/diesel-records/dieselRecords.types";

type Fill = Pick<DieselRecordWithVehicle, "kml" | "expected_kml">;

/** A fill's mileage, and whether it fell under what the vehicle usually gives. */
export function mileageCell(r: Fill): { text: string; low: boolean } {
  if (r.kml == null) return { text: "—", low: false };
  return { text: `${Number(r.kml).toFixed(2)} km/L`, low: r.expected_kml != null && r.kml < r.expected_kml };
}

/** "1,180 km", or a dash for the first fill. */
export const kilometres = (n: number | null | undefined): string => (n == null ? "—" : `${Number(n).toLocaleString("en-IN")} km`);

export const litres = (n: number): string => `${Number(n).toLocaleString("en-IN")} L`;

/** What looks wrong about the litres, in a few words for the table; null when nothing does. */
export function litresProblem(r: Pick<DieselRecordWithVehicle, "fuel_litres" | "fill_type" | "vehicles">): string | null {
  const tank = r.vehicles?.tank_capacity;
  if (!tank) return null;
  if (r.fuel_litres > tank) return `Tank holds ${tank} L`;
  if (r.fill_type === "full" && r.fuel_litres > 0 && r.fuel_litres < tank * 0.3) return `Little for a full tank`;
  return null;
}

export const fillTime = (iso: string): string =>
  new Date(iso).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

/** Every fact kept about a fill, for the Details pop-up. Facts that were left empty are left out. */
export function fillFacts(r: DieselRecordWithVehicle): { label: string; value: string }[] {
  const facts: [string, string | null | undefined][] = [
    ["Date", `${formatDate(r.fill_date)}, ${fillTime(r.fill_date)}`],
    ["Driver", r.driver_name],
    ["Tank", r.fill_type === "full" ? "Full tank" : "Part tank"],
    ["Odometer", kilometres(r.current_odo)],
    ["Fill before was at", r.prev_odo == null ? null : kilometres(r.prev_odo)],
    ["Driven", r.distance == null ? null : kilometres(r.distance)],
    ["Diesel", litres(r.fuel_litres)],
    ["Price per litre", r.price_per_l ? formatCurrency(r.price_per_l) : null],
    ["Paid", formatCurrency(r.amount)],
    ["Mileage", r.kml == null ? null : mileageCell(r).text],
    ["Usual mileage", r.expected_kml == null ? null : `${r.expected_kml} km/L`],
    ["Against usual", r.dev_pct == null ? null : `${r.dev_pct > 0 ? "+" : ""}${r.dev_pct}%`],
    ["Cost per km", r.cost_per_km == null ? null : formatCurrency(r.cost_per_km)],
    ["Measured over", r.cycle_distance == null || r.cycle_fuel == null ? null : `${kilometres(r.cycle_distance)}, ${litres(r.cycle_fuel)}`],
    ["Stretch between full tanks", `No. ${r.cycle_id}, ${r.cycle_status === "closed" ? "finished" : "still open"}`],
    ["Fuel station", r.station],
    ["Paid by", r.payment_method === "Fleet" ? "Fleet card" : r.payment_method],
    ["Receipt number", r.receipt_number],
    ["Checked by", r.verified_by],
    ["Notes", r.notes],
  ];
  return facts.flatMap(([label, value]) => (value ? [{ label, value }] : []));
}
