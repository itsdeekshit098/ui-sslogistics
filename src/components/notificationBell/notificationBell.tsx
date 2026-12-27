"use client";

import { useRouter } from "next/navigation";
import { BellIcon } from "@ui/icons";
import { useNotifications } from "@/hooks/useNotifications";
import type { NotificationBellProps } from "./notificationBell.types";
import { Box2, Row, Row3 } from "./notificationBell.styled";

/** The phone's bell: it opens the Notifications page. Desktop has its own, with a list under it (`BellMenu`). */
export function NotificationBell({ className, variant = "ghost" }: NotificationBellProps) {
  const { unreadCount } = useNotifications();
  const router = useRouter();

  return (
    <Box2 className={className}>
      <Row
        variant="outline"
        type="button"
        onClick={() => router.push("/admin/notifications")}
        aria-label="Notifications"
        $variantGhost={variant === "ghost"}
        $variantGlass={variant === "glass"}
      >
        <BellIcon size={20} />
        {unreadCount > 0 && <Row3 $variantGlass={variant === "glass"}>{unreadCount > 99 ? "99+" : unreadCount}</Row3>}
      </Row>
    </Box2>
  );
}
