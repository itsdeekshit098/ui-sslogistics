/** The India date (YYYY-MM-DD) and time ("9:40 am") of a fill's timestamp. */
export function fillDateTime(timestamp: string): { date: string; time: string } {
  const d = new Date(timestamp);
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
  const time = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
    .format(d)
    .toLowerCase()
    .replace(/\s+/g, " ");
  return { date: parts, time };
}

/** Rows grouped under their India date, keeping the server's order. */
export function groupByFillDay<T extends { fill_date: string }>(rows: T[]): { date: string; rows: T[] }[] {
  const groups: { date: string; rows: T[] }[] = [];
  for (const row of rows) {
    const { date } = fillDateTime(row.fill_date);
    const last = groups[groups.length - 1];
    if (last && last.date === date) last.rows.push(row);
    else groups.push({ date, rows: [row] });
  }
  return groups;
}

type Fill = { fill_type: string; kml: number | null };

/** What a fill's badge says: the tank was not filled, the mileage of a full fill, or nothing. */
export function fillBadge(r: Fill): "not-full" | "mileage" | null {
  if (r.fill_type !== "full") return "not-full";
  return r.kml != null ? "mileage" : null;
}

/**
 * The driver, with "full tank" only when the badge does not already say it: a
 * "Not full" badge says so itself, and only a full tank has a mileage.
 */
export function fillWhoLine(r: Fill & { driver_name: string }): string {
  return fillBadge(r) === null ? `${r.driver_name} · full tank` : r.driver_name;
}

export type MileageTone = "ok" | "low" | "open" | "none";

/**
 * How a fill's mileage reads in a list: the server's km/L and its deviation
 * from what the vehicle should do. More than 10% under expected is "low".
 */
export function mileageTone(r: { kml: number | null; dev_pct: number | null; cycle_status: string }): MileageTone {
  if (r.kml == null) return r.cycle_status === "open" ? "open" : "none";
  if (r.dev_pct != null && r.dev_pct < -10) return "low";
  return "ok";
}
