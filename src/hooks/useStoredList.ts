"use client";

import { useCallback, useEffect, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { StoredList } from "@/store/createListSlice";
import { addLookup, loadLookups } from "@/store/lookupsSlice";
import type { LookupOption } from "@/components/lookupSelect/lookupSelect.types";

export interface StoredListResult<T> {
  /** The list, filtered when a filter was given. */
  list: T[];
  /** True only until the first answer; a refresh of a list we have doesn't block a dropdown. */
  loading: boolean;
  /** True when the list failed to load and there is nothing to show. */
  error: boolean;
  /** Load it again now. */
  reload: () => void;
  /** Put a record just created from a form into the list, for every screen. */
  add: (item: T) => void;
}

/**
 * What a dropdown says when it has nothing to show. A list that failed to load
 * must not read as "there are none".
 */
export function listEmptyMessage(failed: boolean, none: string): string {
  return failed ? "Couldn't load the list. Close this and open it again." : none;
}

/**
 * A list kept in the store (drivers, bank accounts, firms and people, …), for
 * dropdowns. It loads only when the store has no fresh copy, so opening a form
 * again doesn't call the API again. Pass `null` to wait (e.g. until a role is known).
 *
 * @example
 * const { list: drivers, loading } = useStoredList(driversList, { filter: (d) => d.is_active });
 */
export function useStoredList<T>(
  stored: StoredList<T> | null,
  { filter }: { filter?: (item: T) => boolean } = {},
): StoredListResult<T> {
  const dispatch = useAppDispatch();
  const state = useAppSelector((s) => (stored ? stored.select(s) : undefined));
  const isIdle = !state || state.status === "idle";

  // On mount (loads if missing or stale), and again whenever the list is cleared.
  useEffect(() => {
    if (stored) void dispatch(stored.load());
  }, [dispatch, stored, isIdle]);

  const reload = useCallback(() => {
    if (stored) void dispatch(stored.load({ force: true }));
  }, [dispatch, stored]);
  const add = useCallback((item: T) => {
    if (stored) dispatch(stored.add(item));
  }, [dispatch, stored]);

  const all = state?.list;
  const list = useMemo(() => {
    const items = (all ?? []) as T[];
    return filter ? items.filter(filter) : items;
    // A filter is usually an inline arrow; the list only changes when the stored one does.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [all]);

  const hasList = state?.loadedAt != null;
  return {
    list,
    loading: stored !== null && !hasList && state?.status !== "failed",
    error: state?.status === "failed" && !hasList,
    reload,
    add,
  };
}

/** The options of one dropdown list (Settings → Dropdown Lists), kept in the store. */
export function useLookupOptions(category: string): StoredListResult<LookupOption> {
  const dispatch = useAppDispatch();
  const state = useAppSelector((s) => s.lookups.byCategory[category]);
  const isIdle = !state || state.status === "idle";

  useEffect(() => {
    void dispatch(loadLookups({ category }));
  }, [dispatch, category, isIdle]);

  const reload = useCallback(() => {
    void dispatch(loadLookups({ category, force: true }));
  }, [dispatch, category]);
  const add = useCallback((option: LookupOption) => {
    dispatch(addLookup(option));
  }, [dispatch]);

  const hasList = state?.loadedAt != null;
  return {
    list: state?.list ?? NO_OPTIONS,
    loading: !hasList && state?.status !== "failed",
    error: state?.status === "failed" && !hasList,
    reload,
    add,
  };
}

const NO_OPTIONS: LookupOption[] = [];
