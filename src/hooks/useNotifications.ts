"use client";

import { useCallback, useEffect, useState } from "react";
import { callApi } from "@/lib/callApi";
import { listenForNotifications } from "@/lib/notificationStream";
import { isReminder } from "@/app/api/notifications/notifications.types";

export interface NotificationItem {
  id: number;
  type: string;
  title: string;
  body: string;
  link_path: string | null;
  metadata: Record<string, unknown>;
  read_at: string | null;
  created_at: string;
}

interface NotificationsResponse {
  success: boolean;
  data?: {
    data: NotificationItem[];
    total: number;
    unreadCount: number;
  };
}

/**
 * Fetches the caller's notifications and keeps them live via an SSE stream
 * (/api/notifications/stream). Not a client-side Supabase Realtime
 * subscription — this app's browser client never holds Supabase
 * credentials (see ui-sslogistics/CLAUDE.md) — so live delivery goes
 * through our own authenticated API instead, mirroring the existing
 * maintenance-mode SSE stream.
 *
 * `newsOnly` leaves out the EMI, paper and trip reminders, for the page that
 * shows those things live. `unreadCount` always counts everything unread.
 */
export function useNotifications({ newsOnly = false }: { newsOnly?: boolean } = {}) {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");

  // Best-effort: on failure the list stays as it is; the live stream keeps trying.
  const refresh = useCallback(
    () =>
      callApi<NotificationsResponse["data"]>(newsOnly ? "/api/notifications?pageSize=50&reminders=0" : "/api/notifications?pageSize=20").then((result) => {
        if (result.ok && result.data) {
          // A reply without its list must not take the whole page down with it.
          setNotifications(Array.isArray(result.data.data) ? result.data.data : []);
          setUnreadCount(typeof result.data.unreadCount === "number" ? result.data.unreadCount : 0);
          setStatus("ready");
        } else {
          // A list that already loaded stays; only a first load can "fail".
          setStatus((current) => (current === "ready" ? current : "failed"));
        }
      }),
    [newsOnly],
  );

  useEffect(() => {
    void refresh();

    return listenForNotifications({
      onRow: (data) => {
        const row = data as NotificationItem;
        if (!newsOnly || !isReminder(row.type)) setNotifications((prev) => [row, ...prev]);
        setUnreadCount((prev) => prev + 1);
      },
      // Catches up on anything missed while the stream was down.
      onOpen: () => void refresh(),
    });
  }, [refresh, newsOnly]);

  const markRead = useCallback(async (id: number) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read_at: new Date().toISOString() } : n)),
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));

    // Best-effort — next refresh will reconcile
    await callApi("/api/notifications/mark-read", { method: "PUT", body: { id } });
  }, []);

  const markAllRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read_at: n.read_at ?? new Date().toISOString() })));
    setUnreadCount(0);

    // Best-effort — next refresh will reconcile
    await callApi("/api/notifications/mark-all-read", { method: "PUT" });
  }, []);

  /** The reminders are on screen as live rows: they have been seen, so the bell stops counting them. */
  const markRemindersRead = useCallback(async () => {
    const result = await callApi("/api/notifications/mark-all-read", { method: "PUT", body: { only: "reminders" } });
    if (result.ok) await refresh();
  }, [refresh]);

  return { notifications, unreadCount, status, refresh, markRead, markAllRead, markRemindersRead };
}
