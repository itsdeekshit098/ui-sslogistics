"use client";

import { useEffect } from "react";
import { useMaintenance } from "@/context/MaintenanceContext";

/** The server remembers "in maintenance" for 5 seconds (`systemSettings.ts`); going sooner would come straight back here. */
const WAIT_MS = 6_000;

/** On `/maintenance`: opens the app again once the server says it is live. */
export function ReopenWhenLive() {
  const { live } = useMaintenance();
  useEffect(() => {
    if (!live) return;
    // A full load, so every page starts again with the live app.
    const timer = setTimeout(() => window.location.assign("/admin"), WAIT_MS);
    return () => clearTimeout(timer);
  }, [live]);
  return null;
}
