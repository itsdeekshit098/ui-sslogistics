/**
 * Saved notifications that remind of an EMI, a paper or a trip. The
 * Notifications page shows those things live (`/api/notifications/attention`),
 * so it asks for the rest only (`?reminders=0`).
 */
export const REMINDER_TYPES = ["loan_emi_due", "loan_emi_overdue", "document_expiring", "trip_booking_reminder"] as const;

export function isReminder(type: string): boolean {
  return (REMINDER_TYPES as readonly string[]).includes(type);
}

/** For PostgREST's `not.in`: a fixed list, never user text. */
export const REMINDER_LIST = `(${REMINDER_TYPES.join(",")})`;
