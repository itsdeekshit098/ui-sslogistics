import type { NotificationItem } from "@/hooks/useNotifications";
import type { AlertSettings } from "@/lib/alertSettings";
import { isReminder } from "@/app/api/notifications/notifications.types";

export interface Banner {
  title: string;
  body: string;
  href: string;
}

/** The same choice a push alert follows: late always, coming up and what others did as the person chose. */
export function wantsBanner(n: Pick<NotificationItem, "type" | "metadata">, settings: AlertSettings): boolean {
  if (n.type === "loan_emi_overdue" || n.type === "loan_emi_auto_settled") return true;
  if (n.type === "document_expiring" && Number(n.metadata?.days_left) < 0) return true;
  if (isReminder(n.type) || n.type === "loan_nearing_closure") return settings.coming_up;
  return settings.others;
}

/** One banner for what just came; several at once are one banner that opens the page. */
export function bannerFor(rows: Pick<NotificationItem, "title" | "body" | "link_path">[]): Banner | null {
  if (rows.length === 0) return null;
  if (rows.length > 1) return { title: `${rows.length} new notifications`, body: rows[0].title, href: "/admin/notifications" };
  const [{ title, body, link_path }] = rows;
  return { title, body, href: link_path ?? "/admin/notifications" };
}
