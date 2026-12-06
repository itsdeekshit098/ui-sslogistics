import type { SessionUser } from "./sessionsPage.types";

const ROLE_LABELS: Record<string, string> = {
  superadmin: "Super admin",
  admin: "Admin",
  staff: "Staff",
  driver: "Driver",
};

export function roleLabel(role: string | null): string {
  return role ? (ROLE_LABELS[role] ?? role) : "No role";
}

const PHONE_DEVICE = /android|iphone|ipad|ios|mobile|dart|okhttp|flutter/i;

/** Which kinds of device a person is signed in on: "phone", "computer" or "phone and computer". */
export function deviceWords(user: Pick<SessionUser, "sessions">): string | null {
  if (user.sessions.length === 0) return null;
  const phone = user.sessions.some((s) => PHONE_DEVICE.test(s.device));
  const computer = user.sessions.some((s) => !PHONE_DEVICE.test(s.device));
  if (phone && computer) return "phone and computer";
  return phone ? "phone" : "computer";
}

export function onPhoneOnly(user: Pick<SessionUser, "sessions">): boolean {
  return user.sessions.length > 0 && user.sessions.every((s) => PHONE_DEVICE.test(s.device));
}

function dayMonth(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
}

/** "active now", "12 min ago", "3 h ago", "last seen 3 Dec", "never signed in". */
export function whenWords(user: Pick<SessionUser, "sessions" | "lastSignInAt">, now: number): string {
  const latest = user.sessions
    .map((s) => Date.parse(s.lastActiveAt))
    .filter((t) => !Number.isNaN(t))
    .sort((a, b) => b - a)[0];
  if (latest !== undefined) {
    const minutes = Math.max(0, Math.floor((now - latest) / 60_000));
    if (minutes < 5) return "active now";
    if (minutes < 60) return `${minutes} min ago`;
    if (minutes < 24 * 60) return `${Math.floor(minutes / 60)} h ago`;
    return `active ${dayMonth(new Date(latest).toISOString())}`;
  }
  if (!user.lastSignInAt || Number.isNaN(Date.parse(user.lastSignInAt))) return "never signed in";
  return `last seen ${dayMonth(user.lastSignInAt)}`;
}

/** The line under a person: role, devices and when they were last active. */
export function sessionLine(user: SessionUser, now: number): string {
  if (user.isBanned) return `${roleLabel(user.role)} · banned`;
  return [roleLabel(user.role), deviceWords(user), whenWords(user, now)].filter(Boolean).join(" · ");
}
