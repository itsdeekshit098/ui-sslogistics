"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Enough for the rows on a phone screen and a little below. */
const MAX_PREFETCH = 12;

/**
 * Fetches the record pages a list's rows open (`/admin/loans/12`, …) ahead
 * of a tap, so opening one doesn't wait for the server first. A record route
 * has its own `loading.tsx`, so this fetches the route up to that loading
 * screen: a tap then shows the record's skeleton at once while its data loads.
 *
 * Next.js only prefetches in production; in `npm run dev` this does nothing.
 */
export function usePrefetchRoutes(hrefs: readonly string[]) {
  const router = useRouter();
  // A string, so the effect runs when the rows change, not on every render.
  const key = hrefs.slice(0, MAX_PREFETCH).join("\n");

  useEffect(() => {
    if (!key) return;
    for (const href of key.split("\n")) router.prefetch(href);
  }, [key, router]);
}
