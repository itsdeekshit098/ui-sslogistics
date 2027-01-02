import { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";
import { isMissingCode, reloadForNewVersion } from "@/lib/staleApp";

/**
 * For the error pages (error.tsx, admin/error.tsx, global-error.tsx): reports
 * the error, since these never pass through `handleApiError`, and returns what
 * "Try again" does. A page left open over a deploy reloads by itself instead.
 */
export function usePageError(error: Error, reset: () => void): () => void {
  useEffect(() => {
    if (isMissingCode(error) && reloadForNewVersion()) return;
    Sentry.captureException(error);
  }, [error]);
  return isMissingCode(error) ? () => window.location.reload() : reset;
}
