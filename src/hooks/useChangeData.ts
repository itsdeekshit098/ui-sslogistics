"use client";

import { useCallback, useRef, useState } from "react";
import { callApi, type ApiResult, type CallApiOptions } from "@/lib/callApi";

/**
 * Changes data on the server: add, edit or delete.
 *
 * Unlike `useLoadData`, nothing happens by itself. The call is made only when
 * you run `send()`, for example from a Save or Delete button. It is not
 * cancelled when the screen closes, because the server may already have it.
 *
 * Use one per action, so each button has its own spinner and message.
 * If `send()` runs again before the first call ends, `loading` stays `true`
 * until both have ended.
 *
 * @returns
 * - `send(url, options)`: makes the call and gives back the result. Check
 *   `result.ok` before closing a dialog or reloading a list.
 * - `loading`: `true` while the call is running (for the button's spinner).
 * - `error`: the message from the last failed call, otherwise `null`.
 * - `clearError()`: remove that message, e.g. when a dialog is closed.
 *
 * @example
 * const remove = useChangeData();
 * const result = await remove.send("/api/drivers?id=7", { method: "DELETE" });
 * if (result.ok) reload();
 */
export function useChangeData<T = unknown>() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // How many calls are still running, so the spinner stops only after the last one.
  const running = useRef(0);

  const send = useCallback(async (url: string, options: CallApiOptions = {}): Promise<ApiResult<T>> => {
    running.current += 1;
    setLoading(true);
    setError(null); // forget the last attempt's message
    const result = await callApi<T>(url, options); // never throws
    if (!result.ok) setError(result.error);
    running.current -= 1;
    if (running.current === 0) setLoading(false);
    return result;
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return { send, loading, error, clearError };
}
