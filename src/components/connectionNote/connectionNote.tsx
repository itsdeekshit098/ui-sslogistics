"use client";

import { useEffect, useRef } from "react";
import { useOptionalToast } from "@ui/components/toast";
import { ALREADY_SAVED_EVENT } from "@/lib/callApi";

/** Draws nothing itself: a message that stays while there is no internet, and a short one when it is back or when a repeated save added nothing. */
export function ConnectionNote() {
  const { toast, dismiss } = useOptionalToast();
  const shown = useRef<string | null>(null);

  useEffect(() => {
    const lost = () => {
      if (shown.current) return;
      shown.current = toast({ title: "No internet", description: "You can still read what is on the screen. Nothing new can be saved.", tone: "warning", duration: 0 });
    };
    const back = () => {
      if (!shown.current) return;
      dismiss(shown.current);
      shown.current = null;
      toast({ title: "Back online", tone: "success" });
    };
    const already = () => toast({ title: "It was already saved", description: "It was not added a second time.", tone: "info" });
    window.addEventListener(ALREADY_SAVED_EVENT, already);
    window.addEventListener("offline", lost);
    window.addEventListener("online", back);
    return () => {
      window.removeEventListener(ALREADY_SAVED_EVENT, already);
      window.removeEventListener("offline", lost);
      window.removeEventListener("online", back);
    };
  }, [toast, dismiss]);

  return null;
}
