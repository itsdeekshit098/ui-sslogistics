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
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  userRole: null,
  loading: true,
  refreshSession: async () => {},
});

/**
 * Only refetch on visibilitychange if at least this many ms have elapsed.
 * Kept short so a session revoked elsewhere (single-login enforcement) is
 * detected promptly when the user returns to the tab, while still avoiding
 * a request storm from rapid tab switching.
 */
const STALE_THRESHOLD_MS = 15 * 1000; // 15 seconds

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const lastFetchedAt = useRef(0);

  // State is set in the callback, once the answer arrives, so the effect
  // below can start it. Any failure, including no network, counts as signed out.
  const fetchSession = useCallback(
    () =>
      callApi<AuthUser | null>("/api/auth/session").then((result) => {
        if (result.ok && result.data) {
          setUser(result.data);
          setUserRole(result.data.role || null);
        } else {
          setUser(null);
          setUserRole(null);
        }
        setLoading(false);
        lastFetchedAt.current = Date.now();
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
    <AuthContext.Provider value={{ user, userRole, loading, refreshSession: fetchSession }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
