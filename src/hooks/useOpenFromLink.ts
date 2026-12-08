"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

/** The query key the phone's Add new sheet uses to open a page's form. */
export const OPEN_PARAM = "new";

/**
 * Opens a page's form when the page is reached with `?new=<what>` (the
 * phone's "+" sheet links to `/admin/diesel-records?new=fill`), then drops
 * the parameter from the address so Back or a reload does not open it again.
 * `openers` maps each value the page understands to what opens it; any other
 * value is ignored. `ready` holds it back until the page can open the form
 * (a role check, say).
 */
export function useOpenFromLink(openers: Record<string, () => void>, ready = true) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const value = params.get(OPEN_PARAM);
  const latest = useRef(openers);
  useEffect(() => {
    latest.current = openers;
  });

  useEffect(() => {
    if (!value || !ready) return;
    const open = latest.current[value];
    const rest = new URLSearchParams(params.toString());
    rest.delete(OPEN_PARAM);
    const query = rest.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    open?.();
  }, [value, ready, params, pathname, router]);
}
