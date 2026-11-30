import { addDays, todayInIndia } from "@/lib/dateOnly";

export const EXPIRY_STATUSES = ["active", "expiring_soon", "expired"] as const;
export type ExpiryStatus = (typeof EXPIRY_STATUSES)[number];

const EXPIRING_SOON_WINDOW_DAYS = 30;

/**
 * "Today" and "today + 30 days" in India, as YYYY-MM-DD strings. Taken from
 * IST, not UTC: before 05:30 IST a UTC server still reads yesterday, so a
 * document that expired yesterday would show as "expiring soon".
 */
export function getStatusDates(): { today: string; cutoff: string } {
  const today = todayInIndia();
  return { today, cutoff: addDays(today, EXPIRING_SOON_WINDOW_DAYS) };
}

/**
 * Derives active/expiring_soon/expired from a YYYY-MM-DD expiry date,
 * comparing as strings against pre-computed today/cutoff (see getStatusDates).
 * Returns null when there's no expiry date to evaluate.
 */
export function computeExpiryStatus(
  expiryDate: string | null | undefined,
  today: string,
  cutoff: string,
): ExpiryStatus | null {
  if (!expiryDate) return null;
  if (expiryDate < today) return "expired";
  if (expiryDate <= cutoff) return "expiring_soon";
  return "active";
}
