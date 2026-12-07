"use client";

import { useCallback, useEffect, useState } from "react";
import { callApi } from "@/lib/callApi";

/** The last answer that arrived. */
interface LastAnswer<T> {
  /** Which request it answers (see `wanted` below). `null` before the first answer. */
  answers: string | null;
  /** The `group` the request was made under. */
  group: string | undefined;
  data: T | undefined;
  error: string | null;
}

/**
 * Reads data for ONE screen: use it for lists, details and dropdown options
 * that no other screen needs.
 *
 * You only give it a URL. It loads when the screen opens, and again whenever
 * the URL changes (a new search or page) or you call `reload()`. An older
 * request is cancelled, so a slow old answer can't replace a newer one.
 *
 * @param url The route to read, or `null` to wait (for example until we know
 *            who is signed in).
 * @param group Optional: which tab or filter the list is for (e.g. "open").
 *            While a request for a different group loads, `data` is
 *            `undefined`, so the list shows its loading rows instead of the
 *            old tab's rows. A new search or page in the same group keeps them.
 * @returns
 * - `data`: what the server sent; `undefined` before the first answer. The old
 *   data stays while loading (unless the group changed) and after a failure.
 * - `lastData`: the last answer whatever its group, for figures that should
 *   not blink while a tab loads (counts on the tabs themselves).
 * - `loading`: `true` while waiting for the current URL.
 * - `error`: a message if the last load failed, otherwise `null`.
 * - `reload()`: load the same URL again, e.g. after adding a row.
 * - `updateData(fn)`: change the data on screen without calling the server.
 *
 * Data shared between screens belongs in the store instead (see `useVehicles`).
 *
 * @example
 * const { data, loading, error, reload } = useLoadData<Driver[]>("/api/drivers");
 */
export function useLoadData<T>(
  url: string | null,
  { fallbackError, group }: { fallbackError?: string; group?: string } = {},
) {
  // Goes up by one on every reload(), so the same URL counts as a new request.
  const [reloadCount, setReloadCount] = useState(0);
  const [last, setLast] = useState<LastAnswer<T>>({ answers: null, group: undefined, data: undefined, error: null });

  // A label for the request we want right now.
  const wanted = url === null ? null : `${reloadCount} ${url}`;

  // Runs whenever the label changes.
  useEffect(() => {
    if (url === null || wanted === null) return;
    const controller = new AbortController();

    void callApi<T>(url, { signal: controller.signal, fallbackError }).then((result) => {
      // This request was replaced or the screen closed: ignore its answer.
      if (controller.signal.aborted) return;
      setLast((previous) =>
        result.ok
          ? { answers: wanted, group, data: result.data, error: null }
          : { answers: wanted, group, data: previous.data, error: result.error },
      );
    });

    // Cleanup: cancel this request before the next one, or when leaving.
    return () => controller.abort();
  }, [url, wanted, fallbackError, group]);

  const reload = useCallback(() => setReloadCount((count) => count + 1), []);

  const updateData = useCallback((change: (data: T | undefined) => T | undefined) => {
    setLast((previous) => ({ ...previous, data: change(previous.data) }));
  }, []);

  // Worked out rather than stored: we are loading while the answer we have is
  // not for the request we want.
  const loading = wanted !== null && last.answers !== wanted;

  const otherGroup = loading && last.answers !== null && last.group !== group;

  return {
    data: otherGroup ? undefined : last.data,
    lastData: last.data,
    loading,
    error: loading ? null : last.error,
    reload,
    updateData,
  };
}
