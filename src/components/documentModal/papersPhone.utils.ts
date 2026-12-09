import { daysUntil, type PaperState } from "@/components/vehicleDetailPage/vehicleDetailPhone.utils";
import type { Vehicle } from "@/components/vehiclesPage/vehiclesPage.types";

/**
 * The six papers as the summary bar draws them (RC, insurance, FC, permit,
 * pollution, tax), with how many are fine, end soon, have ended or are
 * missing. Unlike the vehicle page's tiles, a paper a few days from its end
 * still counts as ending soon here, since the legend names it.
 */
export function papersSummary(v: Vehicle): {
  states: PaperState[];
  ok: number;
  due: number;
  expired: number;
  missing: number;
  toFix: number;
} {
  const dated = (url: string | null | undefined, status: Vehicle["fc_status"]): PaperState =>
    !url ? "missing" : status === "expired" ? "expired" : status === "expiring_soon" ? "due" : "ok";
  const plain = (url: string | null | undefined): PaperState => (url ? "ok" : "missing");
  const states: PaperState[] = [
    plain(v.rc_url),
    dated(v.insurance_url, v.insurance_status),
    dated(v.fc_url, v.fc_status),
    plain(v.permit_url),
    plain(v.pollution_url),
    plain(v.tax_url),
  ];
  const count = (s: PaperState) => states.filter((x) => x === s).length;
  return { states, ok: count("ok"), due: count("due"), expired: count("expired"), missing: count("missing"), toFix: 6 - count("ok") };
}

/** "6 days left", "8 mo left", "1 yr 8 mo left", "Ends today", "Ended 3 days ago". */
export function timeLeftLong(end: string, today: string): string {
  const days = daysUntil(end, today);
  if (days < 0) return `Ended ${-days === 1 ? "yesterday" : `${-days} days ago`}`;
  if (days === 0) return "Ends today";
  if (days < 60) return `${days} ${days === 1 ? "day" : "days"} left`;
  const months = Math.round(days / 30.4);
  const years = Math.floor(months / 12);
  const rest = months % 12;
  if (years === 0) return `${months} mo left`;
  return rest === 0 ? `${years} yr left` : `${years} yr ${rest} mo left`;
}

/** How much of a paper's term has gone by, 0 to 1. Null without both dates. */
export function termUsed(start: string | null | undefined, end: string | null | undefined, today: string): number | null {
  if (!start || !end) return null;
  const whole = daysUntil(end, start);
  if (whole <= 0) return 1;
  return Math.min(1, Math.max(0, daysUntil(today, start) / whole));
}

export type DatedState = "ok" | "due" | "expired" | "missing" | "undated";

export interface DatedPaper {
  /** The `*_url` field, which the one-paper sheet takes. */
  key: "fc_url" | "insurance_url";
  name: string;
  file: string | null;
  start: string | null;
  end: string | null;
  state: DatedState;
  /** "Ends in 6 days", "Valid", "Expired", "Not uploaded", "No dates". */
  badge: string;
  used: number | null;
  left: string | null;
}

/**
 * FC and insurance as the Papers sheet's two dated cards, the one to renew
 * first on top. The state follows the server's `*_status`; a paper with no
 * file is missing whatever its dates say.
 */
export function datedPapers(v: Vehicle, today: string): DatedPaper[] {
  const one = (
    key: DatedPaper["key"],
    name: string,
    url: string | undefined | null,
    start: string | null | undefined,
    end: string | null | undefined,
    status: Vehicle["fc_status"],
  ): DatedPaper => {
    const file = url ? (url.split("/").pop() ?? null) : null;
    const base = { key, name, file, start: start ?? null, end: end ?? null, used: termUsed(start, end, today), left: end ? timeLeftLong(end, today) : null };
    if (!url) return { ...base, state: "missing", badge: "Not uploaded", used: null, left: null };
    if (!end) return { ...base, state: "undated", badge: "No dates" };
    if (status === "expired") return { ...base, state: "expired", badge: "Expired" };
    if (status === "expiring_soon") {
      const days = daysUntil(end, today);
      return { ...base, state: "due", badge: days <= 0 ? "Ends today" : `Ends in ${days} ${days === 1 ? "day" : "days"}` };
    }
    return { ...base, state: "ok", badge: "Valid" };
  };
  const rank: Record<DatedState, number> = { expired: 0, due: 1, missing: 2, undated: 3, ok: 4 };
  return [
    one("insurance_url", "Insurance", v.insurance_url, v.insurance_start_date, v.insurance_end_date, v.insurance_status),
    one("fc_url", "Fitness (FC)", v.fc_url, v.fc_start_date, v.fc_end_date, v.fc_status),
  ].sort((a, b) => rank[a.state] - rank[b.state] || (a.end ?? "").localeCompare(b.end ?? ""));
}

/** The four papers with no end date, each with its file name or nothing. */
export function otherPapers(v: Vehicle): Array<{ key: string; name: string; file: string | null }> {
  const file = (url: string | null | undefined) => (url ? (url.split("/").pop() ?? null) : null);
  return [
    { key: "rc_url", name: "Registration (RC)", file: file(v.rc_url) },
    { key: "permit_url", name: "Permit", file: file(v.permit_url) },
    { key: "pollution_url", name: "Pollution (PUC)", file: file(v.pollution_url) },
    { key: "tax_url", name: "Road tax", file: file(v.tax_url) },
  ];
}
