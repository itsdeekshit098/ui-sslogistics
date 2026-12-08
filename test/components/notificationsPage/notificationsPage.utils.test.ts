import { describe, it, expect } from "vitest";
import { splitNotifications } from "@/components/notificationsPage";
import type { NotificationItem } from "@/hooks/useNotifications";

const n = (id: number, read: boolean): NotificationItem => ({
  id,
  type: "emi_overdue",
  title: `N${id}`,
  body: "",
  link_path: null,
  metadata: {},
  read_at: read ? "2026-12-08T01:00:00Z" : null,
  created_at: "2026-12-08T00:00:00Z",
});

describe("notifications page groups", () => {
  it("puts unread under New and read under Earlier, keeping the server's order", () => {
    const { fresh, earlier } = splitNotifications([n(3, false), n(2, true), n(1, false)]);
    expect(fresh.map((x) => x.id)).toEqual([3, 1]);
    expect(earlier.map((x) => x.id)).toEqual([2]);
  });
});
