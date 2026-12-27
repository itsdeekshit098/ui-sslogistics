/** What is still open, for the figures above the desktop's repair list. */
export interface OpenRepairs {
  /** Repairs not fixed yet, and the one waiting longest. */
  still_open: { count: number; oldest: { issues: string[]; category: string; vehicle_number: string | null; repair_date: string } | null };
  /** Vehicles marked Maintenance with a repair open, and since when the first has been. */
  off_road: { vehicles: number; since: string | null };
}

export interface OpenRow {
  vehicle_id: number;
  repair_date: string;
  issues: string[] | null;
  category: string;
  vehicles: { vehicle_number: string | null; status: string | null } | null;
}

/** `rows` are the open repairs, oldest first. */
export function openRepairs(rows: OpenRow[]): OpenRepairs {
  const oldest = rows[0];
  const off = rows.filter((r) => r.vehicles?.status === "Maintenance");
  return {
    still_open: {
      count: rows.length,
      oldest: oldest ? { issues: oldest.issues ?? [], category: oldest.category, vehicle_number: oldest.vehicles?.vehicle_number ?? null, repair_date: oldest.repair_date } : null,
    },
    off_road: { vehicles: new Set(off.map((r) => r.vehicle_id)).size, since: off[0]?.repair_date ?? null },
  };
}
