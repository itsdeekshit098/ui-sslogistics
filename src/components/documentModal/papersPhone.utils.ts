import { daysUntil, paperWhen } from "@/components/vehicleDetailPage/vehicleDetailPhone.utils";
import type { ConfirmPhoneWords } from "@ui/patterns/confirmModal";
import { deleteWords } from "@/lib/confirmWords";
import { formatDate } from "@/lib/format";
import { statusLabel } from "@/lib/statusLabels";
import { spacedPlate } from "@ui/utils/spacedPlate";
import { DATED_PAPERS, paperState, type PaperInfo, type PaperState } from "@/lib/datedPapers";
import type { Vehicle } from "@/components/vehiclesPage/vehiclesPage.types";

/**
 * The six papers as the summary bar draws them (RC, then the dated
 * ones), with how many are fine, end soon, have ended or are
 * missing.
 */
export function papersSummary(v: Vehicle): {
  states: PaperState[];
  ok: number;
  due: number;
  expired: number;
  missing: number;
  toFix: number;
} {
  const states: PaperState[] = [
    paperState(v.rc_url),
    ...DATED_PAPERS.map((p) => paperState(v[p.url], v[p.status])),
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
  key: PaperInfo["url"];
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
 * The Papers sheet's dated cards, the one to renew first on top. The state follows the server's `*_status`; a paper with no
 * file is missing whatever its dates say.
 */
export function datedPapers(v: Vehicle, today: string): DatedPaper[] {
  const one = ({ url: key, title: name, ...at }: PaperInfo): DatedPaper => {
    const url = v[key];
    const start = v[at.start];
    const end = v[at.end];
    const status = v[at.status];
    const file = url ? (url.split("/").pop() ?? null) : null;
    const base = { key, name, file, start: start ?? null, end: end ?? null, used: termUsed(start, end, today), left: end ? timeLeftLong(end, today) : null };
    if (!url) return { ...base, state: "missing", badge: statusLabel("paper", "missing", { phone: true }).label, used: null, left: null };
    if (!end) return { ...base, state: "undated", badge: statusLabel("paper", "undated", { phone: true }).label };
    if (status === "expired") return { ...base, state: "expired", badge: statusLabel("paper", "ended", { phone: true }).label };
    if (status === "expiring_soon") return { ...base, state: "due", badge: paperWhen(end, today) };
    return { ...base, state: "ok", badge: statusLabel("paper", "fine", { phone: true }).label };
  };
  const rank: Record<DatedState, number> = { expired: 0, due: 1, missing: 2, undated: 3, ok: 4 };
  return DATED_PAPERS.map(one).sort((a, b) => rank[a.state] - rank[b.state] || (a.end ?? "").localeCompare(b.end ?? ""));
}

/** The paper with no end date, with its file name or nothing. */
export function otherPapers(v: Vehicle): Array<{ key: string; name: string; file: string | null }> {
  return [{ key: "rc_url", name: "Registration (RC)", file: v.rc_url ? (v.rc_url.split("/").pop() ?? null) : null }];
}

/** What a vehicle is left without once a paper is deleted: "no insurance paper", "no RC". */
const LEFT_WITHOUT: Record<string, string> = {
  rc_url: "no RC",
  fc_url: "no FC",
  insurance_url: "no insurance paper",
  permit_url: "no permit",
  pollution_url: "no pollution certificate",
  tax_url: "no road tax paper",
};

/** What a phone asks before a vehicle's paper is deleted. The RC has no dates, so none are mentioned. */
export function deletePaperWords(
  paper: { key: string; label: string; end: string | null; dated: boolean },
  filePath: string,
  plate: string,
): ConfirmPhoneWords {
  return deleteWords("paper", {
    name: paper.label,
    lines: [[filePath.split("/").pop(), paper.end ? `ends ${formatDate(paper.end)}` : null].filter(Boolean).join(" · ")],
    text: `${paper.dated ? "The file and its dates are removed" : "The file is removed"}, and ${spacedPlate(plate)} shows as having ${LEFT_WITHOUT[paper.key] ?? "no such paper"}.`,
  });
}
