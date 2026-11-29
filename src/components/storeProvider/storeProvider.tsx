"use client";

import { useEffect, useRef, useState } from "react";
import { Provider } from "react-redux";
import { useAuth } from "@/context/AuthContext";
import { makeStore } from "@/store/store";
import { clearVehicles } from "@/store/vehiclesSlice";
import { clearLookups } from "@/store/lookupsSlice";
import { allLists } from "@/store/lists";
import { invalidateVehicleOwnersCache } from "@/hooks/useVehicleOwners";
import type { StoreProviderProps } from "./storeProvider.types";

/**
 * Gives the admin area its Redux store, created once per browser tab.
 *
 * The store is wiped whenever the signed-in user changes — signing out, or
 * another login replacing this session — so the next person never sees the
 * previous user's data.
 */
export const StoreProvider = ({ children }: StoreProviderProps) => {
  const [store] = useState(makeStore);
  const { user, loading } = useAuth();
  const userId = user?.id ?? null;
  const lastUserId = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    if (loading) return;
    if (lastUserId.current !== undefined && lastUserId.current !== userId) {
      store.dispatch(clearVehicles());
      store.dispatch(clearLookups());
      for (const list of allLists) store.dispatch(list.clear());
      // Cached outside the store.
      invalidateVehicleOwnersCache();
    }
    lastUserId.current = userId;
  }, [loading, userId, store]);

  return <Provider store={store}>{children}</Provider>;
};
