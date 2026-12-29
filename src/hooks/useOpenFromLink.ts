"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

/** The query key the phone's Add new sheet uses to open a page's form. */
export const OPEN_PARAM = "new";

/**
 * Runs `open` once when the page is reached with `?<name>=<value>`, then drops
 * the parameter (and any in `also`, handed to `open`) from the address, so Back
 * or a reload does not open it again. `ready` holds it back until the page can
 * open it (a role check, or a record still loading).
 */
export function useLinkParam(name: string, open: (value: string, also: string | null) => void, ready = true, also?: string) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const value = params?.get(name) ?? null;
  const latest = useRef(open);
  useEffect(() => {
    latest.current = open;
  });

  useEffect(() => {
    if (!value || !ready) return;
    const rest = new URLSearchParams(params.toString());
    rest.delete(name);
    if (also) rest.delete(also);
    const query = rest.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    latest.current(value, also ? params.get(also) : null);
  }, [value, ready, params, pathname, router, name, also]);
}

/**
 * Opens a page's form when the page is reached with `?new=<what>` (the
 * phone's "+" sheet links to `/admin/diesel-records?new=fill`). `openers` maps
 * each value the page understands to what opens it; any other value is ignored.
 */
export function useOpenFromLink(openers: Record<string, () => void>, ready = true) {
  useLinkParam(OPEN_PARAM, (value) => openers[value]?.(), ready);
}
