import type { Tone } from "@ui/styles/tone";
import { DATED_PAPERS } from "@/lib/datedPapers";
import { formatDate } from "@/lib/format";
import { daysUntil } from "@/components/vehicleDetailPage/vehicleDetailPhone.utils";
import { getVehicleTypeLabel } from "./vehiclesPage.utils";
import type { Vehicle } from "./vehiclesPage.types";

/** "today", "5 days ago", "in 5 days". */
export function daysAway(date: string, today: string): string {
  const days = daysUntil(date, today);
  if (days === 0) return "today";
  const n = Math.abs(days);
  return days < 0 ? `${n} ${n === 1 ? "day" : "days"} ago` : `in ${n} ${n === 1 ? "day" : "days"}`;
}

/** "FC", "FC and insurance", "FC, insurance and permit". Only the first word keeps its capital, except FC and RC. */
export function paperNames(names: string[]): string {
  const words = names.map((name, i) => (i === 0 || name === "FC" || name === "RC" ? name : name.charAt(0).toLowerCase() + name.slice(1)));
  return words.length < 2 ? (words[0] ?? "") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`;
}

/** The two lines of the Papers column: the state, then which paper and when. */
export function papersCell(v: Vehicle, today: string): { top: string; sub: string; tone?: Tone; /** Something to renew. */ due: boolean; /** The one paper to renew, when there is only one. */ only?: string } {
  const papers = DATED_PAPERS.map((p) => ({ key: p.url as string, name: p.name as string, status: v[p.status], end: v[p.end], file: v[p.url] }));
  const byEnd = (a: { end?: string | null }, b: { end?: string | null }) => (a.end ?? "").localeCompare(b.end ?? "");
  const ended = papers.filter((p) => p.status === "expired").sort(byEnd);
  const ending = papers.filter((p) => p.status === "expiring_soon").sort(byEnd);
  const only = ended.length + ending.length === 1 ? (ended[0] ?? ending[0]).key : undefined;
  const which = (list: typeof papers) => (list.length === 1 ? `${list[0].name}, ${daysAway(list[0].end!, today)}` : paperNames(list.map((p) => p.name)));
  if (ended.length) return { top: `${ended.length} ended`, sub: which(ended), tone: "danger", due: true, only };
  if (ending.length) return { top: `${ending.length} ending soon`, sub: which(ending), tone: "warning", due: true, only };
  if (!papers.some((p) => p.file) && !v.rc_url) return { top: "None added", sub: "Add FC, insurance and more", due: false };
  const next = papers.filter((p) => p.end).sort(byEnd)[0];
  const missing = papers.filter((p) => !p.file).length;
  if (!next) return { top: "No dates yet", sub: "Add the end dates", due: false };
  return { top: "Up to date", sub: `Next: ${paperNames(["FC", next.name]).replace("FC and ", "")}, ${formatDate(next.end!)}${missing ? ` · ${missing} not added` : ""}`, due: false };
}

/** "Bus" over "45 seats · Ashok Leyland Viking". */
export function vehicleTypeCell(v: Vehicle): { top: string; sub: string | null } {
  const make = [v.company, v.model].filter(Boolean).join(" ");
  return { top: getVehicleTypeLabel(v.vehicle_type), sub: [v.seating_capacity ? `${v.seating_capacity} seats` : null, make || null].filter(Boolean).join(" · ") || null };
}
