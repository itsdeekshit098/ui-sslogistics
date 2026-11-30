"use client";

import { useCallback, useRef } from "react";

/**
 * For a screen that fetches by hand (not through `useLoadData`): a slow old
 * answer must not replace a newer one. Call it as the request starts; the
 * function it returns says whether that request is still the latest.
 *
 * @example
 * const startRequest = useLatestOnly();
 * const isLatest = startRequest();
 * const result = await callApi(url);
 * if (!isLatest()) return;
 */
export function useLatestOnly(): () => () => boolean {
  const latest = useRef(0);
  return useCallback(() => {
    const mine = ++latest.current;
    return () => mine === latest.current;
  }, []);
}
