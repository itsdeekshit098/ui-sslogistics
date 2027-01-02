"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { callApi, SESSION_ENDED_EVENT } from "@/lib/callApi";

interface AuthUser {
  id: string;
  email: string | null;
  role: string | null;
  displayName: string | null;
}

interface AuthContextType {
  user: AuthUser | null;
  userRole: string | null;
  loading: boolean;
  /** The server could not be reached to ask who this is. It says nothing about being signed in. */
  unreachable: boolean;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  userRole: null,
  loading: true,
  unreachable: false,
  refreshSession: async () => {},
});

/**
 * Only refetch on visibilitychange if at least this many ms have elapsed.
 * Kept short so a session revoked elsewhere (single-login enforcement) is
 * detected promptly when the user returns to the tab, while still avoiding
 * a request storm from rapid tab switching.
 */
const STALE_THRESHOLD_MS = 15 * 1000; // 15 seconds

/** Waits before asking again when a page opens and the first check gets no answer. */
const FIRST_CHECK_RETRY_MS = [1000, 3000];

/** A weak signal can leave a request hanging for a minute; the page asks again sooner. */
const GIVE_UP_AFTER_MS = 12_000;

const NO_ANSWER = "no-answer";

/**
 * Who is signed in: the user, null when the server says nobody (401), or
 * NO_ANSWER. No network, a timeout or a server error says nothing about the
 * session. A page that is just opening has no user to keep, so it asks again
 * a couple of times before giving up.
 */
async function askForSession(alreadySignedIn: () => boolean): Promise<AuthUser | null | typeof NO_ANSWER> {
  for (let attempt = 0; ; attempt++) {
    const result = await callApi<AuthUser | null>("/api/auth/session", { signal: AbortSignal.timeout(GIVE_UP_AFTER_MS) });
    if (result.ok) return result.data ?? null;
    if (result.status === 401) return null;
    if (alreadySignedIn() || attempt >= FIRST_CHECK_RETRY_MS.length) return NO_ANSWER;
    await new Promise((resolve) => setTimeout(resolve, FIRST_CHECK_RETRY_MS[attempt]));
  }
}

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [unreachable, setUnreachable] = useState(false);
  const lastFetchedAt = useRef(0);
  const signedIn = useRef(false);

  // State is set in the callback, once the answer arrives, so the effect
  // below can start it. With no answer, someone already signed in stays signed
  // in, and the next return to the tab asks again.
  const fetchSession = useCallback(
    () =>
      askForSession(() => signedIn.current).then((answer) => {
        if (answer !== NO_ANSWER || !signedIn.current) {
          const found = answer === NO_ANSWER ? null : answer;
          signedIn.current = found !== null;
          setUser(found);
          setUserRole(found?.role || null);
          lastFetchedAt.current = Date.now();
          setUnreachable(answer === NO_ANSWER);
        }
        setLoading(false);
      }),
    [],
  );

  useEffect(() => {
    // Fetch session on mount
    fetchSession();

    // Re-check session when user returns to the tab (throttled)
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        const elapsed = Date.now() - lastFetchedAt.current;
        if (elapsed >= STALE_THRESHOLD_MS) {
          fetchSession();
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    // Any API call that finds the session gone signs the page out at once,
    // rather than waiting for the next tab switch while screens show errors.
    const handleSessionEnded = () => {
      signedIn.current = false;
      setUnreachable(false);
      setUser(null);
      setUserRole(null);
      setLoading(false);
    };
    window.addEventListener(SESSION_ENDED_EVENT, handleSessionEnded);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener(SESSION_ENDED_EVENT, handleSessionEnded);
    };
  }, [fetchSession]);

  return (
    <AuthContext.Provider value={{ user, userRole, loading, unreachable, refreshSession: fetchSession }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
