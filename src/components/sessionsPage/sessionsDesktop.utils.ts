import { formatDate } from "@/lib/format";
import type { SessionUser, UserSession } from "./sessionsPage.types";

const DAY = 86_400_000;

/** The India date of a timestamp, as YYYY-MM-DD. */
export function indiaDate(timestamp: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date(timestamp));
}

const timeOfDay = (timestamp: string) => new Date(timestamp).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

/** "Just now", "Today, 10:48 am", "17 Aug 2026", "Never". */
export function signedInWords(at: string | null, now: number): string {
  if (!at || Number.isNaN(Date.parse(at))) return "Never";
  if (now - Date.parse(at) < 5 * 60_000) return "Just now";
  const day = indiaDate(at);
  return day === indiaDate(new Date(now).toISOString()) ? `Today, ${timeOfDay(at)}` : formatDate(day);
}

/** "active now", "active today, 10:48 am", "last used 17 Aug 2026". */
export function sessionUse(at: string, now: number): string {
  if (Number.isNaN(Date.parse(at))) return "last use not known";
  if (now - Date.parse(at) < 5 * 60_000) return "active now";
  const day = indiaDate(at);
  return day === indiaDate(new Date(now).toISOString()) ? `active today, ${timeOfDay(at)}` : `last used ${formatDate(day)}`;
}

export function onPhone(session: Pick<UserSession, "device">): boolean {
  return /android|iphone|ipad|ios|mobile|dart|okhttp|flutter/i.test(session.device);
}

/** Said when nothing was used for two months or more: "Not used for 4 months. …" */
export function unusedWords(user: Pick<SessionUser, "sessions">, now: number): string | null {
  const latest = Math.max(...user.sessions.map((s) => Date.parse(s.lastActiveAt)).filter((t) => !Number.isNaN(t)));
  const months = Math.floor((now - latest) / (30 * DAY));
  if (!Number.isFinite(months) || months < 2) return null;
  return `Not used for ${months} months. Sign it out if you do not know why.`;
}
