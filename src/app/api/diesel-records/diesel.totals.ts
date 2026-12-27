export interface VehicleDieselTotals {
  litres: number;
  amount: number;
  /** Kilometres for each litre across every stretch between two full tanks; null until there is one. */
  average_kml: number | null;
  /** The first fill's timestamp. */
  since: string | null;
}

interface Fill {
  fill_date: string;
  fuel_litres: number | string;
  amount: number | string;
  kml: number | string | null;
  cycle_distance: number | string | null;
  cycle_fuel: number | string | null;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Adds up one vehicle's fills, oldest first. Only stretches with a mileage of their own count towards the average. */
export function vehicleDieselTotals(fills: Fill[]): VehicleDieselTotals {
  const sum = (rows: Fill[], read: (f: Fill) => number | string | null) => rows.reduce((total, f) => total + Number(read(f) ?? 0), 0);
  const measured = fills.filter((f) => f.kml !== null);
  const fuel = sum(measured, (f) => f.cycle_fuel);
  return {
    litres: round2(sum(fills, (f) => f.fuel_litres)),
    amount: round2(sum(fills, (f) => f.amount)),
    average_kml: fuel > 0 ? round2(sum(measured, (f) => f.cycle_distance) / fuel) : null,
    since: fills[0]?.fill_date ?? null,
  };
}
