// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import type { ReactNode } from "react";
import { renderHook, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { makeStore } from "@/store/store";
import { driversList, lendersList } from "@/store/lists";
import { useStoredList } from "@/hooks/useStoredList";

const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockImplementation(async () => ({
    ok: true,
    json: async () => ({
      success: true,
      data: { data: [
        { id: 1, name: "HDFC", lender_kind: "INSTITUTION" },
        { id: 2, name: "Ramesh", lender_kind: "PRIVATE" },
      ] },
    }),
  }));
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function setup() {
  const store = makeStore();
  const wrapper = ({ children }: { children: ReactNode }) => <Provider store={store}>{children}</Provider>;
  return { store, wrapper };
}

describe("useStoredList", () => {
  it("loads on first use, and a form opened again reuses the list without calling the API", async () => {
    const { wrapper } = setup();

    const first = renderHook(() => useStoredList(lendersList), { wrapper });
    expect(first.result.current.loading).toBe(true);
    await waitFor(() => expect(first.result.current.list).toHaveLength(2));
    first.unmount();

    const second = renderHook(() => useStoredList(lendersList), { wrapper });
    expect(second.result.current.loading).toBe(false);
    expect(second.result.current.list).toHaveLength(2);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("filters what one form needs from the shared list", async () => {
    const { wrapper } = setup();

    const { result } = renderHook(
      () => useStoredList(lendersList, { filter: (l) => l.lender_kind === "PRIVATE" }),
      { wrapper },
    );

    await waitFor(() => expect(result.current.list.map((l) => l.name)).toEqual(["Ramesh"]));
  });

  it("waits while given null", () => {
    const { wrapper } = setup();

    const { result } = renderHook(() => useStoredList(null), { wrapper });

    expect(result.current.loading).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("loads again when the list is cleared after an edit elsewhere", async () => {
    const { store, wrapper } = setup();
    renderHook(() => useStoredList(driversList), { wrapper });
    await waitFor(() => expect(store.getState().drivers.status).toBe("ready"));

    store.dispatch(driversList.clear());

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
  });
});
