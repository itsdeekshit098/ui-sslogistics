import type { BadgeProps } from "@ui/components/badge";
import { formatDate, formatDayMonth } from "@/lib/format";
import { getOwnerTypeLabel, getVehicleSubDetail, getVehicleTypeLabel } from "@/components/vehiclesPage/vehiclesPage.utils";
import type { DocExpiryStatus, Vehicle } from "@/components/vehiclesPage/vehiclesPage.types";

/** Whole days from `today` to `date`, both YYYY-MM-DD. */
export function daysUntil(date: string, today: string): number {
  const at = (d: string) => {
    const [y, m, day] = d.slice(0, 10).split("-").map(Number);
    return Date.UTC(y, m - 1, day);
  };
  return Math.round((at(date) - at(today)) / 86_400_000);
}

/** Under a vehicle's name: its type and body, who owns it. "Truck · Open body · Own · Sri Srinivasa Transports" */
export function vehicleSubLine(v: Vehicle): string {
  const owner =
    v.owner_type == null
      ? null
      : v.owner_type === "OWN" || !v.owner_name
        ? getOwnerTypeLabel(v.owner_type)
        : `${getOwnerTypeLabel(v.owner_type)} · ${v.owner_name}`;
  const sub = getVehicleSubDetail(v);
  return [getVehicleTypeLabel(v.vehicle_type), sub && sub !== "—" ? sub : null, owner].filter(Boolean).join(" · ");
}

/** A document date's tile: the date, and under it how long is left ("in 12 days", "89 days left", "ended 3 days ago"). */
export function expiryTile(
  status: DocExpiryStatus | null | undefined,
  end: string | null | undefined,
  today: string,
): { value: string; subtext?: string; tone: "neutral" | "warning" | "critical" } {
  if (!end) return { value: "Not set", tone: "neutral" };
  const days = daysUntil(end, today);
  const value = formatDate(end);
  if (status === "expired" || days < 0) {
    const ago = -days;
    return { value, subtext: ago === 0 ? "ended today" : `ended ${ago} ${ago === 1 ? "day" : "days"} ago`, tone: "critical" };
  }
  if (status === "expiring_soon") return { value, subtext: days === 0 ? "ends today" : `in ${days} ${days === 1 ? "day" : "days"}`, tone: "warning" };
  return { value, subtext: `${days} days left`, tone: "neutral" };
}

export interface Paper {
  key: string;
  title: string;
  line: string | null;
  badge: { label: string; variant: NonNullable<BadgeProps["variant"]> } | null;
  tone: "danger" | "warning" | "success" | "neutral";
}

function datedPaper(
  key: string,
  title: string,
  url: string | undefined,
  start: string | null | undefined,
  end: string | null | undefined,
  status: DocExpiryStatus | null | undefined,
): Paper {
  const line = end ? `${start ? `${formatDate(start)} to ` : "until "}${formatDate(end)}` : url ? "No dates set" : "Not uploaded";
  const badge =
    status === "expired"
      ? { label: "Expired", variant: "destructive-subtle" as const }
      : status === "expiring_soon"
        ? { label: "Due soon", variant: "warning-subtle" as const }
        : end
          ? { label: "Valid", variant: "success-subtle" as const }
          : null;
  const tone = status === "expired" ? "danger" : status === "expiring_soon" ? "warning" : url ? "neutral" : "neutral";
  return { key, title, line, badge, tone };
}

const OTHER_PAPERS: Array<[keyof Vehicle, string]> = [
  ["rc_url", "RC"],
  ["permit_url", "permit"],
  ["tax_url", "tax"],
  ["pollution_url", "pollution"],
];

/** A vehicle's papers: FC and insurance with their dates and state, then the other four as one line. */
export function vehiclePapers(v: Vehicle): { papers: Paper[]; uploaded: number; total: number } {
  const others = OTHER_PAPERS.filter(([field]) => Boolean(v[field]));
  const missing = OTHER_PAPERS.filter(([field]) => !v[field]).map(([, name]) => name);
  const papers: Paper[] = [
    datedPaper("fc", "Fitness (FC)", v.fc_url, v.fc_start_date, v.fc_end_date, v.fc_status),
    datedPaper("insurance", "Insurance", v.insurance_url, v.insurance_start_date, v.insurance_end_date, v.insurance_status),
    {
      key: "others",
      title: "RC, permit, tax, pollution",
      line:
        missing.length === 0
          ? "4 files"
          : `${others.length} of 4 files · missing ${missing.join(", ")}`,
      badge: null,
      tone: "neutral",
    },
  ];
  const uploaded = [v.fc_url, v.insurance_url].filter(Boolean).length + others.length;
  return { papers, uploaded, total: 6 };
}

/** "4 Dec" this year, "4 Dec 2025" before. */
export function shortDay(date: string, today: string): string {
  return date.slice(0, 4) === today.slice(0, 4) ? formatDayMonth(date) : formatDate(date);
}

export type PaperState = "ok" | "due" | "expired" | "missing";

/** Days left at which a paper that is due soon is shown red rather than amber. */
export const URGENT_DAYS = 7;

export interface PaperTileInfo {
  /** The `*_url` field, which the document sheet takes. */
  key: string;
  name: string;
  state: PaperState;
  /** "Uploaded", "Ends 14 Dec", "Till Aug 2027", "Upload". */
  line: string;
}

const PAPER_TILES: Array<{ key: keyof Vehicle; name: string; end?: keyof Vehicle; status?: keyof Vehicle }> = [
  { key: "rc_url", name: "RC" },
  { key: "insurance_url", name: "Insurance", end: "insurance_end_date", status: "insurance_status" },
  { key: "fc_url", name: "FC", end: "fc_end_date", status: "fc_status" },
  { key: "permit_url", name: "Permit" },
  { key: "pollution_url", name: "Pollution" },
  { key: "tax_url", name: "Tax" },
];

/** "Aug 2027" */
function monthYear(date: string): string {
  return new Date(`${date.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-IN", { month: "short", year: "numeric", timeZone: "UTC" });
}

/** The six papers as the vehicle page's grid shows them, and how many need doing. */
export function paperTiles(v: Vehicle, today: string): { tiles: PaperTileInfo[]; toFix: number } {
  const tiles = PAPER_TILES.map(({ key, name, end, status }): PaperTileInfo => {
    const uploaded = Boolean(v[key]);
    const endDate = end ? (v[end] as string | null | undefined) : null;
    const st = status ? (v[status] as DocExpiryStatus | null | undefined) : null;
    if (!uploaded) return { key, name, state: "missing", line: "Upload" };
    if (st === "expired" && endDate) return { key, name, state: "expired", line: `Ended ${formatDayMonth(endDate)}` };
    // A week or less left reads as red, like an expired one: it needs doing now.
    if (st === "expiring_soon" && endDate)
      return { key, name, state: daysUntil(endDate, today) <= URGENT_DAYS ? "expired" : "due", line: `Ends ${formatDayMonth(endDate)}` };
    if (endDate) return { key, name, state: "ok", line: `Till ${monthYear(endDate)}` };
    return { key, name, state: "ok", line: "Uploaded" };
  });
  return { tiles, toFix: tiles.filter((t) => t.state !== "ok").length };
}

/** "Bus · 45 seats · Ashok Leyland Falcon · Diesel" */
export function vehicleSpecLong(v: Vehicle): string {
  const fuel = v.fuel_type ? v.fuel_type.charAt(0) + v.fuel_type.slice(1).toLowerCase() : null;
  return [
    getVehicleTypeLabel(v.vehicle_type),
    v.seating_capacity ? `${v.seating_capacity} seats` : null,
    [v.company, v.model].filter(Boolean).join(" ") || null,
    fuel,
  ]
    .filter(Boolean)
    .join(" · ");
}

/** "Owned by Sri Srinivasa Enterprises", or the ownership kind when no owner is named. */
export function ownerLine(v: Vehicle): string | null {
  if (v.owner_name) return `Owned by ${v.owner_name}`;
  return v.owner_type ? getOwnerTypeLabel(v.owner_type) : null;
}

/** "6 days left", "8 months left", "Ended 3 days ago", "Not set". */
export function timeLeft(end: string | null | undefined, today: string): string {
  if (!end) return "Not set";
  const days = daysUntil(end, today);
  if (days < 0) return `Ended ${-days === 1 ? "yesterday" : `${-days} days ago`}`;
  if (days === 0) return "Ends today";
  if (days < 60) return `${days} ${days === 1 ? "day" : "days"} left`;
  return `${Math.round(days / 30.4)} months left`;
}
