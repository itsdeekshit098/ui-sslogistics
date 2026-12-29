"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Attention } from "@/app/api/notifications/attention/attention.types";
import { Alert } from "@ui/components/alert";
import { Button } from "@ui/components/button";
import { PhoneBarButton } from "@ui/components/floatingActionButton";
import { BellIcon, CheckCheckIcon, CheckIcon, SlidersIcon } from "@ui/icons";
import { EmptyState } from "@ui/patterns/emptyState";
import { ErrorState } from "@ui/patterns/errorState";
import { PageSkeleton } from "@ui/patterns/pageSkeleton";
import { DaysTile } from "@ui/mobile/daysTile";
import { ListRow } from "@ui/mobile/listRow";
import { SectionCard } from "@ui/mobile/sectionCard";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { todayInIndia } from "@/lib/dateOnly";
import { useAuth } from "@/context/AuthContext";
import { canEdit } from "@/lib/routePermissions";
import { useLoadData } from "@/hooks/useLoadData";
import { useNotifications } from "@/hooks/useNotifications";
import { KIND_ICON } from "@/components/notificationBell/notificationKindIcon";
import { KIND_TONE } from "@/components/notificationBell/notificationPhone.utils";
import { liveRow, newsRows, nextWords, type LiveRow, type NewsRow } from "./notificationsPage.utils";
import { CaughtUp, CaughtUpNext, CaughtUpTick, CaughtUpTitle, Did, LateTitle, LiveListRow, Page, PageActions, UnreadDot } from "./notificationsPage.styled";

/** Rows shown before "See all". */
const FIRST = 5;
const SETTINGS = "/admin/notifications/settings";

/** Late or Coming up: the first five, the rest one tap away. */
function LiveSection({ title, rows, meaning, testId }: { title: React.ReactNode; rows: LiveRow[]; meaning: string; testId: string }) {
  const [all, setAll] = useState(false);
  if (rows.length === 0) return null;
  return (
    <SectionCard
      title={title}
      variant="list"
      testId={testId}
      action={
        rows.length > FIRST ? (
          <Button size="sm" variant="ghost" onClick={() => setAll(!all)} aria-expanded={all} data-testid={`${testId}-all`}>
            {all ? "Show fewer" : `See all ${rows.length}`}
          </Button>
        ) : undefined
      }
    >
      {(all ? rows : rows.slice(0, FIRST)).map((row) => (
        <LiveListRow
          key={row.id}
          $button={!!row.action}
          lead={<DaysTile days={row.days} tone={row.tone} meaning={meaning} />}
          title={row.title}
          lines={[row.line]}
          href={row.href}
          linkAs={Link}
          actions={
            row.action && (
              <Button asChild size="sm" variant="tonal">
                <Link href={row.action.href} data-testid={`${row.id}-action`}>
                  {row.action.label}
                </Link>
              </Button>
            )
          }
          testId={`attention-${row.id}`}
        />
      ))}
    </SectionCard>
  );
}

/**
 * Notifications on a phone, opened from the bell on Home. Late and Coming up
 * are worked out from the EMIs, papers and trips themselves, so a row leaves
 * when the job is done, not when it is read. Today and Earlier are what was
 * saved: what people did, and what the system did by itself.
 */
export function NotificationsPage() {
  const router = useRouter();
  const isMobile = useIsMobile();
  const { userRole } = useAuth();
  const office = canEdit(userRole);
  const { notifications, unreadCount, status, refresh, markRead, markAllRead, markRemindersRead } = useNotifications({ newsOnly: true });
  const live = useLoadData<Attention>(userRole && office ? "/api/notifications/attention" : null, { fallbackError: "Couldn’t load what is late or coming up." });

  // The reminders behind Late and Coming up are not listed again below, so the
  // bell must not go on counting them once their things have been shown.
  const seenReminders = useRef(false);
  const unreadNews = notifications.filter((n) => !n.read_at).length;
  useEffect(() => {
    if (seenReminders.current || !live.data || status !== "ready" || unreadCount <= unreadNews) return;
    seenReminders.current = true;
    void markRemindersRead();
  }, [live.data, status, unreadCount, unreadNews, markRemindersRead]);

  const retry = () => {
    void refresh();
    live.reload();
  };

  const open = (row: NewsRow) => {
    row.unreadIds.forEach((id) => void markRead(id));
    if (row.href) router.push(row.href);
  };

  const newsRow = (row: NewsRow) => (
    <ListRow
      key={row.id}
      icon={row.who ? undefined : KIND_ICON[row.kind]}
      initials={row.who ?? undefined}
      tone={row.kind === "diesel" ? "success" : row.kind === "vehicle" ? "primary" : KIND_TONE[row.kind]}
      title={
        row.who ? (
          <>
            {row.who} <Did>{row.text}</Did>
          </>
        ) : (
          row.text
        )
      }
      lines={[row.body && { content: row.body, clamp: true }, row.line]}
      aside={row.unread ? <UnreadDot role="img" aria-label="Unread" /> : undefined}
      chevron={false}
      onClick={() => open(row)}
      testId={`notification-${row.id}`}
    />
  );

  const readAll = unreadCount > 0 ? () => void markAllRead() : undefined;
  const buttons = isMobile ? (
    <>
      {readAll && <PhoneBarButton label="Mark all as read" icon={<CheckCheckIcon size={20} />} onClick={readAll} testId="notifications-read-all" />}
      {office && <PhoneBarButton label="Choose what to be told about" icon={<SlidersIcon size={20} />} onClick={() => router.push(SETTINGS)} testId="notifications-settings" />}
    </>
  ) : (
    <PageActions>
      {readAll && (
        <Button size="sm" variant="ghost" onClick={readAll} data-testid="notifications-read-all">
          Read all
        </Button>
      )}
      {office && (
        <Button size="sm" variant="outline" onClick={() => router.push(SETTINGS)} data-testid="notifications-settings">
          Alert settings
        </Button>
      )}
    </PageActions>
  );

  if ((status === "loading" && notifications.length === 0) || (office && !live.data && live.loading)) return <PageSkeleton variant="phone" />;
  if (status === "failed" && notifications.length === 0 && !live.data) {
    return <ErrorState title="Couldn’t load notifications" description="Check the connection and try again." onRetry={retry} />;
  }

  const news = newsRows(notifications, live.data?.today ?? todayInIndia());
  const late = (live.data?.late ?? []).map((item) => liveRow(item, true));
  const coming = (live.data?.coming_up ?? []).map((item) => liveRow(item, false));
  const noNews = news.today.length === 0 && news.earlier.length === 0;

  if (!office && noNews) {
    return <EmptyState icon={BellIcon} title="No notifications yet" description="Messages for you show here." />;
  }

  return (
    <Page data-testid="notifications-page">
      {buttons}
      {live.error && (
        <Alert tone="danger" data-testid="attention-failed">
          What is late or coming up did not load.{" "}
          <Button size="sm" variant="ghost" onClick={live.reload}>
            Try again
          </Button>
        </Alert>
      )}
      {status === "failed" && (
        <Alert tone="danger">
          What others did today did not load.{" "}
          <Button size="sm" variant="ghost" onClick={() => void refresh()}>
            Try again
          </Button>
        </Alert>
      )}
      {live.data && late.length === 0 && coming.length === 0 && (
        <CaughtUp data-testid="notifications-caught-up">
          <CaughtUpTick aria-hidden="true">
            <CheckIcon size={32} />
          </CaughtUpTick>
          <CaughtUpTitle level={2}>All caught up</CaughtUpTitle>
          <CaughtUpNext>{nextWords(live.data.next)}</CaughtUpNext>
        </CaughtUp>
      )}
      <LiveSection title={<LateTitle>Late</LateTitle>} rows={late} meaning="late" testId="attention-late" />
      <LiveSection title="Coming up" rows={coming} meaning="to go" testId="attention-coming" />
      {news.today.length > 0 && (
        <SectionCard title="Today" variant="list" testId="notifications-today">
          {news.today.map(newsRow)}
        </SectionCard>
      )}
      {news.earlier.length > 0 && (
        <SectionCard title="Earlier" variant="list" testId="notifications-earlier">
          {news.earlier.map(newsRow)}
        </SectionCard>
      )}
    </Page>
  );
}
