"use client";

import { useRouter } from "next/navigation";
import { Button } from "@ui/components/button";
import { BellIcon } from "@ui/icons";
import { EmptyState } from "@ui/patterns/emptyState";
import { ErrorState } from "@ui/patterns/errorState";
import { PageSkeleton } from "@ui/patterns/pageSkeleton";
import { ListRow } from "@ui/mobile/listRow";
import { SectionCard } from "@ui/mobile/sectionCard";
import { todayInIndia } from "@/lib/dateOnly";
import { useAuth } from "@/context/AuthContext";
import { canEdit } from "@/lib/routePermissions";
import { useNotifications, type NotificationItem } from "@/hooks/useNotifications";
import { KIND_ICON } from "@/components/notificationBell/notificationKindIcon";
import { notificationKind, notificationTone, notificationWhen } from "@/components/notificationBell/notificationPhone.utils";
import { splitNotifications } from "./notificationsPage.utils";
import { Page, UnreadDot } from "./notificationsPage.styled";

/**
 * Notifications on a phone, opened from the bell on Home: unread ones under
 * New, the rest under Earlier, and Read all. Tapping one marks it read and
 * opens what it is about.
 */
export function NotificationsPage() {
  const router = useRouter();
  const { userRole } = useAuth();
  const { notifications, unreadCount, status, refresh, markRead, markAllRead } = useNotifications();
  const today = todayInIndia();
  const { fresh, earlier } = splitNotifications(notifications);

  const open = (n: NotificationItem) => {
    if (!n.read_at) void markRead(n.id);
    if (n.link_path) router.push(n.link_path);
  };

  const row = (n: NotificationItem) => {
    const kind = notificationKind(n.type);
    return (
      <ListRow
        key={n.id}
        icon={KIND_ICON[kind]}
        tone={notificationTone(n)}
        title={n.title}
        lines={[n.body, notificationWhen(n.created_at, today)]}
        aside={n.read_at ? undefined : <UnreadDot aria-label="Unread" />}
        onClick={() => open(n)}
        testId={`notification-${n.id}`}
      />
    );
  };

  if (notifications.length === 0) {
    if (status === "loading") return <PageSkeleton variant="phone" />;
    if (status === "failed") {
      return <ErrorState title="Couldn’t load notifications" description="Check the connection and try again." onRetry={() => void refresh()} />;
    }
    return <EmptyState icon={BellIcon} title="No notifications yet" description={canEdit(userRole) ? "EMIs, papers and trips that need you show here." : "Messages for you show here."} />;
  }

  return (
    <Page data-testid="notifications-page">
      {fresh.length > 0 && (
        <SectionCard
          title="New"
          meta={String(unreadCount || fresh.length)}
          variant="list"
          action={
            <Button size="sm" variant="ghost" onClick={() => void markAllRead()} data-testid="notifications-read-all">
              Read all
            </Button>
          }
        >
          {fresh.map(row)}
        </SectionCard>
      )}
      {earlier.length > 0 && (
        <SectionCard title="Earlier" variant="list">
          {earlier.map(row)}
        </SectionCard>
      )}
    </Page>
  );
}
