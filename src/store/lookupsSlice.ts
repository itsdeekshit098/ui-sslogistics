import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { callApi } from "@/lib/callApi";
import type { LookupOption } from "@/components/lookupSelect/lookupSelect.types";
import { emptyList, needsLoad, type ListState } from "./createListSlice";

/**
 * The options of each dropdown list in Settings → Dropdown Lists (client type,
 * loan type, payment method, …), one stored list per category, with the same
 * rules as every other stored list (see createListSlice).
 */
export interface LookupsState {
  byCategory: Record<string, ListState<LookupOption>>;
}

const initialState: LookupsState = { byCategory: {} };

function sortOptions(list: LookupOption[]): LookupOption[] {
  return [...list].sort((a, b) => a.sort_order - b.sort_order || a.label.localeCompare(b.label));
}

export const loadLookups = createAsyncThunk<
  { list: LookupOption[]; loadedAt: number },
  { category: string; force?: boolean },
  { state: { lookups: LookupsState } }
>(
  "lookups/load",
  async ({ category }) => {
    const result = await callApi<{ data: LookupOption[] }>(
      `/api/lookups?category=${encodeURIComponent(category)}`,
      { fallbackError: "Failed to load options" },
    );
    if (!result.ok) throw new Error(result.error);
    return { list: result.data.data ?? [], loadedAt: Date.now() };
  },
  {
    condition: ({ category, force }, { getState }) =>
      needsLoad(getState().lookups.byCategory[category], force),
  },
);

const lookupsSlice = createSlice({
  name: "lookups",
  initialState,
  reducers: {
    /** Forget one category, or every category when none is given. */
    clearLookups: (state, action: PayloadAction<string | undefined>) => {
      if (action.payload === undefined) state.byCategory = {};
      else delete state.byCategory[action.payload];
    },
    /** An option added from a dropdown's "+ Add new", shown everywhere at once. */
    addLookup: (state, action: PayloadAction<LookupOption>) => {
      const entry = state.byCategory[action.payload.category];
      if (entry?.loadedAt != null) entry.list = sortOptions([...entry.list, action.payload]);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadLookups.pending, (state, action) => {
        const entry = (state.byCategory[action.meta.arg.category] ??= emptyList<LookupOption>());
        entry.status = "loading";
        entry.requestId = action.meta.requestId;
      })
      .addCase(loadLookups.fulfilled, (state, action) => {
        const entry = state.byCategory[action.meta.arg.category];
        if (!entry || entry.requestId !== action.meta.requestId) return;
        entry.list = action.payload.list;
        entry.loadedAt = action.payload.loadedAt;
        entry.status = "ready";
        entry.requestId = null;
      })
      .addCase(loadLookups.rejected, (state, action) => {
        const entry = state.byCategory[action.meta.arg.category];
        if (!entry || entry.requestId !== action.meta.requestId) return;
        entry.status = "failed";
        entry.requestId = null;
      });
  },
});

export const { clearLookups, addLookup } = lookupsSlice.actions;
export default lookupsSlice.reducer;
