import type { useStore } from "react-redux";
import { loadVehicles } from "@/store/vehiclesSlice";
import type { RootState } from "@/store/store";

type AnyStore = ReturnType<typeof useStore>;

/** Puts one vehicle into a store (as if a load had finished) and counts what's stored. */
export const vehicleCacheProbe = {
  fill(store: AnyStore) {
    store.dispatch({ type: loadVehicles.pending.type, meta: { requestId: "probe" } });
    store.dispatch({
      type: loadVehicles.fulfilled.type,
      meta: { requestId: "probe" },
      payload: {
        list: [{ id: 1, vehicle_number: "KA01", vehicle_type: "CAR", seating_capacity: 4, company: null,
          model: null, status: "Active", fuel_type: null, expected_kml: null, tank_capacity: null }],
        loadedAt: Date.now(),
      },
    });
  },
  count(store: AnyStore) {
    return (store.getState() as RootState).vehicles.list.length;
  },
};
