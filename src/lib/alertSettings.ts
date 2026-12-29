import { supabaseAdmin } from "@/lib/supabase";
import { logger } from "@/lib/logger";

/** What a person wants to be told about on their phone (sql/60). Anything late is always sent. */
export interface AlertSettings {
  coming_up: boolean;
  others: boolean;
  show_amounts: boolean;
}

export const ALERT_SETTINGS = ["coming_up", "others", "show_amounts"] as const;

/** Before a person changes anything. `scripts/lib/alertSettings.js` has the same. */
export const DEFAULT_ALERT_SETTINGS: AlertSettings = { coming_up: true, others: false, show_amounts: true };

/** When the settings can't be read: still send, but nothing a person may have asked not to show. */
const CAREFUL: AlertSettings = { coming_up: true, others: false, show_amounts: false };

/** The table is not there until sql/60 is applied. */
export const isMissingTable = (error: { code?: string } | null | undefined) => error?.code === "PGRST205" || error?.code === "42P01";

const pick = (row: AlertSettings): AlertSettings => ({ coming_up: row.coming_up, others: row.others, show_amounts: row.show_amounts });

/** Each person's settings, for sending. Never throws. */
export async function loadAlertSettings(userIds: string[]): Promise<(userId: string) => AlertSettings> {
  if (userIds.length === 0) return () => DEFAULT_ALERT_SETTINGS;
  const { data, error } = await supabaseAdmin.from("notification_settings").select("user_id, coming_up, others, show_amounts").in("user_id", userIds);
  if (error && !isMissingTable(error)) {
    logger.error("Failed to read alert settings", { message: error.message });
    return () => CAREFUL;
  }
  const byUser = new Map(((data ?? []) as (AlertSettings & { user_id: string })[]).map((row) => [row.user_id, pick(row)]));
  return (userId) => byUser.get(userId) ?? DEFAULT_ALERT_SETTINGS;
}
