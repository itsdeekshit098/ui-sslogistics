import type { NotificationItem } from "@/hooks/useNotifications";

/** Unread first ("New"), then the rest ("Earlier"), each newest first as the server sends them. */
export function splitNotifications(items: NotificationItem[]): { fresh: NotificationItem[]; earlier: NotificationItem[] } {
  return {
    fresh: items.filter((n) => !n.read_at),
    earlier: items.filter((n) => n.read_at),
  };
}
