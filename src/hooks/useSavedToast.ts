"use client";

import { useCallback } from "react";
import { useOptionalToast } from "@ui/components/toast";
import { useIsMobile } from "@ui/hooks/useIsMobile";

/**
 * The short message after a save. A phone always gets one, in its own words
 * ("Trip booked"); `desktop` is what wider screens already say, and without it
 * they stay quiet, as they were.
 */
export function useSavedToast() {
  const { toast } = useOptionalToast();
  const isMobile = useIsMobile();
  return useCallback(
    (phone: string, desktop?: string) => {
      const title = isMobile ? phone : desktop;
      if (title) toast({ title, tone: "success" });
    },
    [toast, isMobile],
  );
}
