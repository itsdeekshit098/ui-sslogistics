"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { callApi, DATA_SAVED_EVENT } from "@/lib/callApi";
import type { HomeSummary } from "@/app/api/home/summary/home-summary.types";

interface HomeSummaryState {
  summary: HomeSummary | null;
  error: string | null;
  loading: boolean;
  reload: () => void;
}

const HomeSummaryContext = createContext<HomeSummaryState>({
  summary: null,
  error: null,
  loading: false,
  reload: () => {},
});

/** Whether a reply has the parts every reader of the summary relies on. */
export function isHomeSummary(value: unknown): value is HomeSummary {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return typeof v.today === "string" && !!v.today_stats && typeof v.today_stats === "object" && !!v.needs_you && typeof v.needs_you === "object";
}

/** How long a summary is fresh enough to show again without asking. */
const FRESH_MS = 30_000;

/** The routes whose saves can change a figure in the summary. */
const COUNTED_ROUTES = ["/api/trip-bookings", "/api/external-trips", "/api/driver-attendance", "/api/drivers", "/api/vehicles", "/api/loans", "/api/clients", "/api/diesel-records", "/api/repair-records", "/api/fundings", "/api/driver-salaries"];

/** Whether a save to this path can change a count on the bar, More or Home. */
export function changesSummary(path: string): boolean {
  return COUNTED_ROUTES.some((route) => path === route || path.startsWith(`${route}/`));
}

/**
 * Loads `GET /api/home/summary` for the signed-in pages: Home draws it, and
 * the desktop menu, the phone's bottom bar and More take their red counts from it. Asked again when the
 * page changes (at most every 30 s), and straight after a save that can change
 * a count, so the bar never disagrees with the page above it.
 */
export function HomeSummaryProvider({ enabled, path, children }: { enabled: boolean; path: string; children: ReactNode }) {
  const [state, setState] = useState<Omit<HomeSummaryState, "reload">>({ summary: null, error: null, loading: false });
  const [reloads, setReloads] = useState(0);
  const loadedAt = useRef(0);
  const forced = useRef(0);
  const inFlight = useRef(false);
  const askAgain = useRef(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const onSaved = (event: Event) => {
      if (changesSummary((event as CustomEvent<string>).detail)) setReloads((n) => n + 1);
    };
    window.addEventListener(DATA_SAVED_EVENT, onSaved);
    return () => window.removeEventListener(DATA_SAVED_EVENT, onSaved);
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    const force = reloads !== forced.current;
    if (!force && Date.now() - loadedAt.current < FRESH_MS) return;
    // One request at a time. The effect is not aborted on cleanup: a page
    // change (or React running the effect twice in development) would cancel
    // the first request and leave Home on its placeholders for longer.
    // A forced reload waits its turn: the reply under way may predate the save.
    if (inFlight.current) {
      if (force) askAgain.current = true;
      return;
    }
    forced.current = reloads;
    inFlight.current = true;
    setState((s) => ({ ...s, loading: true }));
    void callApi<HomeSummary>("/api/home/summary").then((result) => {
      inFlight.current = false;
      if (!mounted.current) return;
      if (askAgain.current) {
        askAgain.current = false;
        setReloads((n) => n + 1);
      }
      // A reply without the summary's parts must not take the bar and Home down.
      const usable = result.ok && isHomeSummary(result.data);
      if (usable) loadedAt.current = Date.now();
      setState((s) =>
        usable
          ? { summary: result.data, error: null, loading: false }
          : result.ok
            ? { summary: s.summary, error: "Couldn’t load today’s figures", loading: false }
          : { summary: s.summary, error: result.error, loading: false },
      );
    });
  }, [enabled, path, reloads]);

  const value: HomeSummaryState = { ...state, reload: () => setReloads((n) => n + 1) };
  return <HomeSummaryContext.Provider value={value}>{children}</HomeSummaryContext.Provider>;
}

export function useHomeSummary(): HomeSummaryState {
  return useContext(HomeSummaryContext);
}
