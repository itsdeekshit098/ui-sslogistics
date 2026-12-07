"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Box } from "@ui/components/box";
import { useRouter } from "next/navigation";
import { AlertCircleIcon, BellIcon, CalendarIcon, CheckIcon, FileTextIcon, FuelIcon, RouteIcon, TruckIcon } from "@ui/icons";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { todayInIndia } from "@/lib/dateOnly";
import { PhoneListRow } from "@/components/phoneList";
import { KIND_TONE, notificationGroup, notificationKind, notificationWhen, type NotificationKind } from "./notificationPhone.utils";
import { useNotifications, type NotificationItem } from "@/hooks/useNotifications";
import type { NotificationBellProps } from "./notificationBell.types";
import { Box2, Box3, Box4, Box5, Box6, Box7, Paragraph2, Paragraph3, Paragraph4, Pressable, Pressable2, Pressable3, Row, Row2, Row3, Row4, Row5, Stack, Stack2, Text2, Text3 , PhoneGroup, PhoneItem, UnreadDot } from "./notificationBell.styled";

const KIND_ICON: Record<NotificationKind, ReactNode> = {
  overdue: <AlertCircleIcon size={20} />,
  due: <CalendarIcon size={20} />,
  paid: <CheckIcon size={20} />,
  diesel: <FuelIcon size={20} />,
  vehicle: <TruckIcon size={20} />,
  document: <FileTextIcon size={20} />,
  trip: <RouteIcon size={20} />,
  other: <BellIcon size={20} />,
};

function timeAgo(iso: string): string {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function NotificationBell({ className, variant = "default" }: NotificationBellProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { notifications, unreadCount, status, refresh, markRead, markAllRead } = useNotifications();
  const router = useRouter();
  const isMobile = useIsMobile();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const handleClick = (n: NotificationItem) => {
    setIsOpen(false);
    if (!n.read_at) markRead(n.id);
    if (n.link_path) router.push(n.link_path);
  };

  return (
    <Box2 className={className}>
      <Row
        variant="outline"
        type="button"
        onClick={() => {
          // Opening after a failed load tries again.
          if (!isOpen && status === "failed") void refresh();
          setIsOpen((prev) => !prev);
        }}
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-label="Notifications"
        $variantGhost={Boolean(variant === "ghost")}
        $variantGlass={Boolean(!(variant === "ghost") && (variant === "glass"))}
      >
        <BellIcon size={variant === "default" ? 18 : 20} />
        {unreadCount > 0 &&
          (variant === "default" ? (
            <Row2>
              {unreadCount > 99 ? "99+" : unreadCount}
            </Row2>
          ) : (
            <Row3
              $variantGlass={Boolean(variant === "glass")}
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </Row3>
          ))}
      </Row>

      {isOpen && (
        <>
          <Pressable
            type="button"
            aria-label="Close notifications"
            onClick={() => setIsOpen(false)}
          />
          <Box3>
            <Box4 />

            <Stack>
              <Row4>
                <Text2>
                  Notifications
                </Text2>
                {unreadCount > 0 && (
                  <Pressable2
                    type="button"
                    onClick={() => markAllRead()}
                  >
                    Mark all read
                  </Pressable2>
                )}
              </Row4>
              <Box5 />

              <Stack2>
                {notifications.length === 0 && (
                  <Box6>
                    {status === "loading"
                      ? "Loading…"
                      : status === "failed"
                        ? "Couldn't load notifications. Close this and open it again."
                        : "No notifications yet"}
                  </Box6>
                )}
                {isMobile &&
                  (["Today", "Earlier"] as const).map((group) => {
                    const today = todayInIndia();
                    const items = notifications.filter((n) => notificationGroup(n.created_at, today) === group);
                    if (items.length === 0) return null;
                    return (
                      <Box key={group}>
                        <PhoneGroup>{group}</PhoneGroup>
                        {items.map((n) => {
                          const kind = notificationKind(n.type);
                          return (
                            <PhoneItem
                              key={n.id}
                              type="button"
                              onClick={() => handleClick(n)}
                              aria-label={`${n.read_at ? "" : "Unread: "}${n.title}`}
                            >
                              <PhoneListRow
                                icon={KIND_ICON[kind]}
                                tone={KIND_TONE[kind]}
                                title={n.title}
                                lines={[n.body, notificationWhen(n.created_at, today)]}
                                aside={n.read_at ? undefined : <UnreadDot aria-hidden="true" />}
                              />
                            </PhoneItem>
                          );
                        })}
                      </Box>
                    );
                  })}
                {!isMobile && notifications.map((n) => (
                  <Pressable3
                    key={n.id}
                    type="button"
                    onClick={() => handleClick(n)}
                    $notNReadAt={Boolean(!n.read_at)}
                  >
                    <Row5>
                      {!n.read_at && (
                        <Text3 />
                      )}
                      <Box7 $nReadAt={Boolean(n.read_at)}>
                        <Paragraph2>{n.title}</Paragraph2>
                        <Paragraph3>{n.body}</Paragraph3>
                        <Paragraph4>
                          {timeAgo(n.created_at)}
                        </Paragraph4>
                      </Box7>
                    </Row5>
                  </Pressable3>
                ))}
              </Stack2>
            </Stack>
          </Box3>
        </>
      )}
    </Box2>
  );
}
