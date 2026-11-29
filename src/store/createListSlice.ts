import { createAsyncThunk, createSlice, type Draft, type PayloadAction } from "@reduxjs/toolkit";
import { callApi } from "@/lib/callApi";

/**
 * How long a loaded list is reused before the next screen that needs it loads
 * it again. Other people (and the mobile app) change these lists too, so a
 * list is not kept forever.
 */
export const LIST_STALE_MS = 10 * 60_000;

export type LoadStatus = "idle" | "loading" | "ready" | "failed";

/** One list kept in the store, e.g. every driver or every bank account. */
export interface ListState<T> {
  list: T[];
  status: LoadStatus;
  /** When the list was last loaded (ms since epoch); null until the first load. */
  loadedAt: number | null;
  /** The load in progress, so a load started before a clear can't write old data back. */
  requestId: string | null;
}

export function emptyList<T>(): ListState<T> {
  return { list: [], status: "idle", loadedAt: null, requestId: null };
}

/** Whether a list needs loading: missing, out of date, failed, or forced; never while a load is running. */
export function needsLoad(state: ListState<unknown> | undefined, force?: boolean): boolean {
  if (!state) return true;
  if (state.status === "loading") return false;
  if (force) return true;
  const fresh = state.loadedAt !== null && Date.now() - state.loadedAt < LIST_STALE_MS;
  return !(state.status === "ready" && fresh);
}

/** Most list routes answer `{ data: [...] }`. */
function dataArray<T>(data: unknown): T[] {
  return ((data as { data?: T[] } | null)?.data ?? []) as T[];
}

export interface ListSliceOptions<T> {
  /** Turns the route's answer into the list. Defaults to reading `{ data: [...] }`. */
  parse?: (data: unknown) => T[];
  /** Message when the load fails. */
  fallbackError?: string;
}

/**
 * Builds one Redux slice that keeps one list from the API, with the rules every
 * stored list shares:
 *
 * - `load()` calls the API only when the list is missing, older than
 *   `LIST_STALE_MS`, or failed — or with `{ force: true }`. Two screens asking
 *   at once share one call.
 * - `clear()` forgets the list. Call it after a record in it is edited,
 *   deleted or switched off, so every screen loads the change.
 * - `add(item)` puts a record created from a form into the list straight away,
 *   so it shows in every open dropdown.
 *
 * The slice must be registered in the store under its own `name`.
 */
export function createListSlice<T>(name: string, url: string, options: ListSliceOptions<T> = {}) {
  const parse = options.parse ?? dataArray<T>;
  const select = (state: unknown): ListState<T> | undefined =>
    (state as Record<string, ListState<T> | undefined>)[name];

  const load = createAsyncThunk<{ list: T[]; loadedAt: number }, { force?: boolean } | void>(
    `${name}/load`,
    async () => {
      const result = await callApi<unknown>(url, { fallbackError: options.fallbackError ?? `Failed to load ${name}` });
      // Throwing is how a thunk reports failure: it ends in load.rejected.
      if (!result.ok) throw new Error(result.error);
      return { list: parse(result.data), loadedAt: Date.now() };
    },
    { condition: (arg, { getState }) => needsLoad(select(getState()), arg?.force) },
  );

  const slice = createSlice({
    name,
    initialState: emptyList<T>(),
    reducers: {
      clear: () => emptyList<T>(),
      add: (state, action: PayloadAction<T>) => {
        // A list that isn't loaded yet will include the record when it loads.
        if (state.loadedAt !== null) state.list.push(action.payload as Draft<T>);
      },
    },
    extraReducers: (builder) => {
      builder
        .addCase(load.pending, (state, action) => {
          state.status = "loading";
          state.requestId = action.meta.requestId;
        })
        .addCase(load.fulfilled, (state, action) => {
          if (state.requestId !== action.meta.requestId) return;
          state.list = action.payload.list as Draft<T>[];
          state.loadedAt = action.payload.loadedAt;
          state.status = "ready";
          state.requestId = null;
        })
        .addCase(load.rejected, (state, action) => {
          if (state.requestId !== action.meta.requestId) return;
          state.status = "failed";
          state.requestId = null;
        });
    },
  });

  return {
    name,
    reducer: slice.reducer,
    load,
    clear: slice.actions.clear,
    add: slice.actions.add,
    select,
  };
}

export type StoredList<T> = ReturnType<typeof createListSlice<T>>;
