"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { usePushSwitch } from "@/components/pushNotifications";
import type { NotificationItem } from "@/hooks/useNotifications";
import type { AlertSettings } from "@/lib/alertSettings";
import { callApi } from "@/lib/callApi";
import { listenForNotifications } from "@/lib/notificationStream";
import { bannerFor, wantsBanner, type Banner } from "./alertBanner.utils";
import { Card, Icon, Line, Now, Place, Title, Words } from "./alertBanner.styled";

/** How long a banner stays, and how long to wait for others that come with it. */
const SHOW_MS = 6000;
const GATHER_MS = 700;

/**
 * An alert from the top while the website is open, on a phone without push: one
 * with push shows its own, and nobody is told twice. A tap opens the thing; a
 * swipe up puts the banner away. Not over the Notifications page, which shows
 * the news itself.
 */
export function AlertBanner({ path }: { path: string }) {
  const { state } = usePushSwitch();
  return state === "on" || path.startsWith("/admin/notifications") ? null : <LiveBanner />;
}

function LiveBanner() {
  const router = useRouter();
  const [banner, setBanner] = useState<Banner | null>(null);
  const touchedAt = useRef<number | null>(null);
  const swiped = useRef(false);

  useEffect(() => {
    let waiting: NotificationItem[] = [];
    let gather: ReturnType<typeof setTimeout> | undefined;
    let hide: ReturnType<typeof setTimeout> | undefined;
    let gone = false;

    const show = async () => {
      gather = undefined;
      const rows = waiting;
      waiting = [];
      // Read each time: they may have been changed on another phone.
      const settings = await callApi<AlertSettings>("/api/notifications/settings");
      if (gone || !settings.ok || !settings.data) return;
      const wanted = settings.data;
      const next = bannerFor(rows.filter((row) => wantsBanner(row, wanted)));
      if (!next) return;
      setBanner(next);
      clearTimeout(hide);
      hide = setTimeout(() => setBanner(null), SHOW_MS);
    };

    const stop = listenForNotifications({
      onRow: (row) => {
        waiting.push(row as NotificationItem);
        gather ??= setTimeout(() => void show(), GATHER_MS);
      },
    });
    return () => {
      gone = true;
      stop();
      clearTimeout(gather);
      clearTimeout(hide);
    };
  }, []);

  const open = () => {
    if (swiped.current || !banner) return;
    setBanner(null);
    router.push(banner.href);
  };

  return (
    // Always there, so a screen reader announces what appears in it.
    <Place role="status">
      {banner && (
        <Card
          key={banner.title + banner.body}
          onClick={open}
          onPointerDown={(e) => {
            touchedAt.current = e.clientY;
            swiped.current = false;
          }}
          onPointerMove={(e) => {
            if (touchedAt.current === null || touchedAt.current - e.clientY < 24) return;
            swiped.current = true;
            setBanner(null);
          }}
          data-testid="alert-banner"
        >
          <Icon src="/icons/push/logo.png" alt="" />
          <Words>
            <Title>{banner.title}</Title>
            <Line>{banner.body}</Line>
          </Words>
          <Now>now</Now>
        </Card>
      )}
    </Place>
  );
}
