"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

/** A navigation that never arrives (a server error, a cancelled tap) stops showing as pending after this long. */
const MAX_PENDING_MS = 10_000;

/**
 * The path a tapped link is going to, from the tap until the router shows it;
 * null when nothing is pending.
 *
 * The App Router keeps the old page on screen until the new one's server
 * response arrives (and, in development, until the route has compiled), so a
 * tap on Diesel in the Menu would leave Trips showing for a second or more.
 * With this the layout can show the new page's name and a skeleton at once.
 *
 * It listens to clicks on internal links anywhere in the page, the same links
 * `NavigationProgress` reacts to: not downloads, new tabs, modified clicks,
 * `data-no-progress` links, or links that only change the query or hash.
 */
export function usePendingNavigation(enabled: boolean): string | null {
  const pathname = usePathname();
  const [pending, setPending] = useState<{ to: string; from: string } | null>(null);
  const [seenPath, setSeenPath] = useState(pathname);

  // Any move to another page ends the wait (set during render, React's way of
  // resetting state from a changed value, so the old wait never comes back).
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    setPending(null);
  }

  useEffect(() => {
    if (!enabled) return;
    const handleClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.("a");
      if (!link) return;
      const href = link.getAttribute("href");
      if (!href || href.startsWith("#")) return;
      if (
        link.hasAttribute("download") ||
        (link.getAttribute("target") ?? "_self") !== "_self" ||
        link.hasAttribute("data-no-progress")
      ) {
        return;
      }
      let url: URL;
      try {
        url = new URL(href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return;
      setPending({ to: url.pathname, from: window.location.pathname });
    };
    // Capture: next/link handles the click itself, and the Menu closes on it.
    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, [enabled]);

  // The back button (or anything else) can leave the page without a click.
  useEffect(() => {
    if (!pending) return;
    const clear = () => setPending(null);
    const timer = setTimeout(clear, MAX_PENDING_MS);
    window.addEventListener("popstate", clear);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("popstate", clear);
    };
  }, [pending]);

  // Pending only while the page it was tapped on is still the one showing.
  if (!enabled || !pending || pathname !== pending.from) return null;
  return pending.to;
}
