"use client";

import { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { loadVehicles, type VehicleSummary } from "@/store/vehiclesSlice";

/**
 * Every vehicle, for dropdowns and pickers. Reads the Redux store and only
 * calls the API when the store is empty, out of date, or was cleared after a
 * vehicle changed.
 */
export function useVehicles(): {
  vehicles: VehicleSummary[];
  loading: boolean;
  error: boolean;
  reload: () => void;
} {
  const dispatch = useAppDispatch();
  const { list, status, loadedAt } = useAppSelector((s) => s.vehicles);
  const isIdle = status === "idle";

  // On mount (loads if missing or stale), and again whenever the list is cleared.
  useEffect(() => {
    void dispatch(loadVehicles());
  }, [dispatch, isIdle]);

  const reload = useCallback(() => {
    void dispatch(loadVehicles({ force: true }));
  }, [dispatch]);

  const hasList = loadedAt !== null;
  return {
    vehicles: list,
    // A refresh of a list we already have doesn't block the dropdown.
    loading: !hasList && status !== "failed",
    error: status === "failed" && !hasList,
    reload,
  };
}

/**
 * What a vehicle dropdown says when it has nothing to show. A list that failed
 * to load must not read as "there are no vehicles".
 */
export function useVehicleEmptyMessage(none = "No vehicles found."): string {
  const failed = useAppSelector((s) => s.vehicles.status === "failed" && s.vehicles.loadedAt === null);
  return failed ? "Couldn't load vehicles. Reload the page to try again." : none;
}
