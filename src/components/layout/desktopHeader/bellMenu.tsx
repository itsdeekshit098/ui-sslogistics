"use client";

import { useRouter } from "next/navigation";
import { Button } from "@ui/components/button";
import { BellIcon } from "@ui/icons";
import { useNotifications, type NotificationItem } from "@/hooks/useNotifications";
import { KIND_ICON } from "@/components/notificationBell/notificationKindIcon";
import { notificationKind, notificationTone } from "@/components/notificationBell/notificationPhone.utils";
import { IconBox } from "@ui/components/iconBox";
import { timeAgo } from "./desktopHeader.utils";
import { HeaderPopup } from "./headerPopup";
import { BellButton, BellCount, BellHead, BellNote, BellRow, BellTitle, RowHint, RowText, RowTitle, Unread, When } from "./desktopHeader.styled";

/** The bell and the latest notifications under it. Choosing one marks it read and opens what it is about. */
export function BellMenu({ alignTo }: { alignTo: HTMLElement | null }) {
  const router = useRouter();
  const { notifications, unreadCount, status, refresh, markRead, markAllRead } = useNotifications();
  const shown = unreadCount > 99 ? "99+" : String(unreadCount);

  const choose = (n: NotificationItem, close: () => void) => {
    close();
    if (!n.read_at) void markRead(n.id);
    if (n.link_path) router.push(n.link_path);
  };

  return (
    <HeaderPopup
      label="Notifications"
      width={420}
      alignTo={alignTo}
      testId="header-bell-popup"
      // Opening after a failed load tries again.
      onOpen={() => {
        if (status === "failed") void refresh();
      }}
      trigger={({ ref, ...props }) => (
        <BellButton ref={ref} aria-label={unreadCount > 0 ? `Notifications, ${shown} new` : "Notifications"} data-testid="header-bell" {...props}>
          <BellIcon size={18} />
          {unreadCount > 0 && <BellCount>{shown}</BellCount>}
        </BellButton>
      )}
    >
      {(close) => (
        <>
          <BellHead>
            <BellTitle level={2}>Notifications</BellTitle>
            {unreadCount > 0 && (
              <Button variant="ghost" size="sm" onClick={() => void markAllRead()}>
                Read all
              </Button>
            )}
          </BellHead>
          {notifications.length === 0 && (
            <BellNote role="status">
              {status === "loading" ? "Loading…" : status === "failed" ? "The notifications did not load. Close this and open it again." : "Nothing new. EMIs, papers and trips that need you show here."}
            </BellNote>
          )}
          {notifications.map((n) => (
            <BellRow key={n.id} type="button" onClick={() => choose(n, close)}>
              <IconBox tone={notificationTone(n)}>{KIND_ICON[notificationKind(n.type)]}</IconBox>
              <RowText>
                <RowTitle>{n.title}</RowTitle>
                <RowHint>{n.body}</RowHint>
              </RowText>
              <When>
                {timeAgo(n.created_at)}
                {!n.read_at && <Unread role="img" aria-label="New" />}
              </When>
            </BellRow>
          ))}
        </>
      )}
    </HeaderPopup>
  );
}
