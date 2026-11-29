import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { callApi } from "@/lib/callApi";

/** One vehicle as the pickers need it — the columns GET /api/vehicles/all returns. */
export interface VehicleSummary {
  id: number;
  vehicle_number: string;
  vehicle_type: string;
  seating_capacity: number | null;
  company: string | null;
  model: string | null;
  status: string | null;
  fuel_type: string | null;
  expected_kml: number | null;
  tank_capacity: number | null;
}

/**
 * How long a loaded list is reused before the next page that needs it loads
 * it again. Other people (and the mobile app) can change vehicles too, so the
 * list is not kept forever.
 */
export const VEHICLES_STALE_MS = 10 * 60_000;

type LoadStatus = "idle" | "loading" | "ready" | "failed";

export interface VehiclesState {
  list: VehicleSummary[];
  status: LoadStatus;
  /** When the list was last loaded (ms since epoch); null until the first load. */
  loadedAt: number | null;
  /** The load in progress, so a load started before clearVehicles() can't write old data back. */
  requestId: string | null;
}

const initialState: VehiclesState = {
  list: [],
  status: "idle",
  loadedAt: null,
  requestId: null,
};

/**
 * Loads every vehicle into the store — unless the store already has a fresh
 * list, or a load is already running (two pages asking at once share it).
 * Pass `{ force: true }` to load even when the list is fresh.
 */
export const loadVehicles = createAsyncThunk<
  { list: VehicleSummary[]; loadedAt: number },
  { force?: boolean } | void,
  { state: { vehicles: VehiclesState } }
>(
  "vehicles/load",
  async () => {
    const result = await callApi<VehicleSummary[]>("/api/vehicles/all", {
      fallbackError: "Failed to load vehicles",
    });
    // Throwing is how a thunk reports failure: it ends in loadVehicles.rejected.
    if (!result.ok) throw new Error(result.error);
    return { list: result.data ?? [], loadedAt: Date.now() };
  },
  {
    condition: (arg, { getState }) => {
      const { status, loadedAt } = getState().vehicles;
      if (status === "loading") return false;
      if (arg?.force) return true;
      const fresh = loadedAt !== null && Date.now() - loadedAt < VEHICLES_STALE_MS;
      return !(status === "ready" && fresh);
    },
  },
);

const vehiclesSlice = createSlice({
  name: "vehicles",
  initialState,
  reducers: {
    /**
     * Forget the list. Call after a vehicle is added, edited or deleted, and
     * on sign-out; any page that needs vehicles then loads them again.
     */
    clearVehicles: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadVehicles.pending, (state, action) => {
        state.status = "loading";
        state.requestId = action.meta.requestId;
      })
      .addCase(loadVehicles.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.list = action.payload.list;
        state.loadedAt = action.payload.loadedAt;
        state.status = "ready";
        state.requestId = null;
      })
      .addCase(loadVehicles.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.status = "failed";
        state.requestId = null;
      });
  },
});

export const { clearVehicles } = vehiclesSlice.actions;
export default vehiclesSlice.reducer;
