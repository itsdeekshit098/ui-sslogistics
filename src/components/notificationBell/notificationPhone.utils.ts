import type { LeadTone } from "@/components/phoneDetail";

export type NotificationKind = "overdue" | "due" | "paid" | "diesel" | "vehicle" | "document" | "trip" | "other";

/** What a notification is about, from its type, for the icon and colour beside it. */
export function notificationKind(type: string): NotificationKind {
  switch (type) {
    case "loan_emi_overdue":
      return "overdue";
    case "loan_emi_due":
    case "loan_nearing_closure":
      return "due";
    case "loan_emi_auto_settled":
      return "paid";
    case "diesel_record_created":
      return "diesel";
    case "vehicle_created":
    case "vehicle_updated":
    case "vehicle_deleted":
      return "vehicle";
    case "document_expiring":
      return "document";
    case "trip_booking_reminder":
      return "trip";
    default:
      return "other";
  }
}

export const KIND_TONE: Record<NotificationKind, LeadTone> = {
  overdue: "bad",
  due: "warn",
  paid: "ok",
  diesel: "done",
  vehicle: "done",
  document: "warn",
  trip: "neutral",
  other: "done",
};

const IST = "Asia/Kolkata";
const dayInIndia = (iso: string) => new Date(iso).toLocaleDateString("en-CA", { timeZone: IST });

/** "Today" for anything from today in India, otherwise "Earlier". */
export function notificationGroup(createdAt: string, today: string): "Today" | "Earlier" {
  return dayInIndia(createdAt) === today ? "Today" : "Earlier";
}

/** When it came: the time for today's ("9:00 am"), the date for older ones ("2 Nov"). */
export function notificationWhen(createdAt: string, today: string): string {
  const at = new Date(createdAt);
  if (dayInIndia(createdAt) === today) {
    return at.toLocaleTimeString("en-IN", { timeZone: IST, hour: "numeric", minute: "2-digit" }).toLowerCase();
  }
  return at.toLocaleDateString("en-IN", { timeZone: IST, day: "numeric", month: "short" });
}
