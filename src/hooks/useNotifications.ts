"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { callApi } from "@/lib/callApi";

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
 */
export function useNotifications() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const eventSourceRef = useRef<EventSource | null>(null);

  // Best-effort: on failure the list stays as it is; the live stream keeps trying.
  const refresh = useCallback(
    () =>
      callApi<NotificationsResponse["data"]>("/api/notifications?pageSize=20").then((result) => {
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
    [],
  );

  useEffect(() => {
    void refresh();

    const es = new EventSource("/api/notifications/stream");
    eventSourceRef.current = es;

    es.addEventListener("notification", (event) => {
      const row: NotificationItem = JSON.parse((event as MessageEvent).data);
      setNotifications((prev) => [row, ...prev]);
      setUnreadCount((prev) => prev + 1);
    });

    // EventSource auto-reconnects on drop; re-fetch on each successful
    // (re)connection to catch up on anything missed while disconnected.
    es.onopen = () => {
      refresh();
    };

    return () => {
      es.close();
      eventSourceRef.current = null;
    };
  }, [refresh]);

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

  return { notifications, unreadCount, status, refresh, markRead, markAllRead };
}
