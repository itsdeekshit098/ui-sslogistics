import type { AttentionItem } from "@/services/attention";

/**
 * `GET /api/notifications/attention`: what is late and what is coming up, one
 * row per EMI, paper or trip. EMIs are for admins only; drivers get nothing.
 */
export interface Attention {
  /** Today in India, YYYY-MM-DD. */
  today: string;
  late: AttentionItem[];
  coming_up: AttentionItem[];
  /** The next thing after the "coming up" days, to name when nothing is waiting. */
  next: AttentionItem | null;
}
