"use client";

import { useCallback, useRef, useState } from "react";
import type React from "react";
import { downloadFile } from "@/lib/callApi";
import { useOptionalToast } from "@ui/components/toast";

/**
 * Downloads behind a link, with progress. A file link (a vehicle paper, a
 * photo) stays a real `<a href download>` — long-press and "Save link" still
 * work — but a plain tap fetches the file here, so the button can show a
 * spinner until it is saved (a download in a tab, the share sheet in the
 * iPhone home-screen app) and say so if it failed. Links that use it carry
 * `data-download="tracked"`, which the home-screen handler leaves alone.
 *
 * @example
 * const files = useFileDownload();
 * <a href={url} download data-download="tracked" onClick={files.onClick} aria-busy={files.busy(url)}>…</a>
 */
export function useFileDownload() {
  const [busyHref, setBusyHref] = useState<string | null>(null);
  const running = useRef(false);
  const { toast } = useOptionalToast();

  const onClick = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>) => {
      // A modified click (new tab, save as) is the browser's to handle.
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (running.current) return;
      const link = event.currentTarget;
      const href = link.getAttribute("href");
      if (!href) return;
      running.current = true;
      setBusyHref(href);
      const name = link.getAttribute("download") || null;
      void downloadFile(href, name).then((result) => {
        running.current = false;
        setBusyHref(null);
        if (!result.ok) toast({ title: "Couldn't download the file", description: result.error, tone: "danger" });
      });
    },
    [toast],
  );

  return {
    onClick,
    /** Whether this link's file is being fetched. */
    busy: (href: string) => busyHref === href,
    /** Whether any file is being fetched. */
    anyBusy: busyHref !== null,
  };
}
