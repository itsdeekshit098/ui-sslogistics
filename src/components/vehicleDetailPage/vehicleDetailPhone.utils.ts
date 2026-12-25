import { DATED_PAPERS, paperState, type PaperInfo, type PaperState } from "@/lib/datedPapers";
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

/** "4 Dec" this year, "4 Dec 2025" before. */
export function shortDay(date: string, today: string): string {
  return date.slice(0, 4) === today.slice(0, 4) ? formatDayMonth(date) : formatDate(date);
}

/** "Ended 7 days ago", "Ended yesterday", "Ends today", "Ends tomorrow", "Ends in 5 days". */
export function paperWhen(end: string, today: string): string {
  const days = daysUntil(end, today);
  if (days < -1) return `Ended ${-days} days ago`;
  if (days === -1) return "Ended yesterday";
  if (days === 0) return "Ends today";
  if (days === 1) return "Ends tomorrow";
  return `Ends in ${days} days`;
}

/** "Mar 2027" */
function monthYear(date: string): string {
  return new Date(`${date.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-IN", { month: "short", year: "numeric", timeZone: "UTC" });
}

export interface DuePaper {
  /** The `*_url` field, which the paper's sheet takes. */
  key: string;
  name: string;
  state: "expired" | "due";
  /** "Ends in 5 days" */
  when: string;
  /** "29 Dec", with the year when it is not this one. */
  date: string;
}

export interface PapersCardInfo {
  /** "1 ended", "2 ending soon", "3 not added": only what there is. */
  counts: Array<{ state: Exclude<PaperState, "ok">; text: string }>;
  /** One per paper, the worst first. */
  bar: PaperState[];
  /** Ended or ending, the most urgent first. */
  due: DuePaper[];
  missing: Array<{ key: string; name: string }>;
  /** "4 fine · next is Permit, Mar 2027"; null when none is. */
  fineLine: string | null;
  /** Set when every paper is fine: "Next to end: Insurance, Mar 2027", or null when none has an end date. */
  allFine: { next: string | null } | null;
}

/** The order papers are asked for in. RC, the one with no dates, is third. */
const CARD_PAPERS: Array<{ key: "rc_url" | PaperInfo["url"]; name: string; dated?: PaperInfo }> = [
  ...(["insurance", "fc"] as const).map(datedPaper),
  { key: "rc_url", name: "RC" },
  ...DATED_PAPERS.filter((p) => p.key !== "insurance" && p.key !== "fc").map((p) => datedPaper(p.key)),
];

function datedPaper(key: PaperInfo["key"]) {
  const dated = DATED_PAPERS.find((p) => p.key === key)!;
  return { key: dated.url, name: dated.name, dated };
}

/** The vehicle page's Papers card: what has ended, what ends soon, what is missing and what is fine. */
export function papersCard(v: Vehicle, today: string): PapersCardInfo {
  const papers = CARD_PAPERS.map(({ key, name, dated }) => ({
    key,
    name,
    state: paperState(v[key], dated && v[dated.status]),
    end: (dated && v[dated.end]) || null,
  }));
  const inState = (state: PaperState) => papers.filter((p) => p.state === state);
  const expired = inState("expired");
  const due = inState("due");
  const missing = inState("missing");
  const fine = inState("ok");
  const byEnd = (a: { end: string | null }, b: { end: string | null }) => (a.end ?? "").localeCompare(b.end ?? "");

  const next = fine.filter((p) => p.end).sort(byEnd)[0];
  const nextText = next ? `${next.name}, ${monthYear(next.end!)}` : null;
  const fineLine =
    fine.length === 0
      ? null
      : !next
        ? `${fine.length} fine`
        : fine.length === 1
          ? `1 fine · ${next.name} till ${monthYear(next.end!)}`
          : `${fine.length} fine · next is ${nextText}`;

  return {
    counts: (
      [
        ["expired", expired, "ended"],
        ["due", due, "ending soon"],
        ["missing", missing, "not added"],
      ] as const
    ).flatMap(([state, of, words]) => (of.length > 0 ? [{ state, text: `${of.length} ${words}` }] : [])),
    bar: [...expired, ...due, ...missing, ...fine].map((p) => p.state),
    due: [...expired, ...due].sort(byEnd).map((p) => ({
      key: p.key,
      name: p.name,
      state: p.state as DuePaper["state"],
      when: paperWhen(p.end!, today),
      date: shortDay(p.end!, today),
    })),
    missing: missing.map(({ key, name }) => ({ key, name })),
    fineLine,
    allFine: fine.length === papers.length ? { next: nextText && `Next to end: ${nextText}` } : null,
  };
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
