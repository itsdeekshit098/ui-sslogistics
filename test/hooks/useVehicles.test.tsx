// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import type { ReactNode } from "react";
import { renderHook, waitFor, act } from "@testing-library/react";
import { Provider } from "react-redux";
import { makeStore } from "@/store/store";
import { clearVehicles } from "@/store/vehiclesSlice";
import { useVehicles } from "@/hooks/useVehicles";

const FLEET = [
  { id: 1, vehicle_number: "KA01", vehicle_type: "CAR", seating_capacity: 4, company: "Tata",
    model: "Nexon", status: "Active", fuel_type: "DIESEL", expected_kml: 12, tank_capacity: 40 },
];

const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockImplementation(async () => ({
    ok: true,
    json: async () => ({ success: true, data: FLEET }),
  }));
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function setup() {
  const store = makeStore();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <Provider store={store}>{children}</Provider>
  );
  return { store, wrapper };
}

describe("useVehicles", () => {
  it("loads the fleet on first use and reports loading until it arrives", async () => {
    const { wrapper } = setup();

    const { result } = renderHook(() => useVehicles(), { wrapper });

    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.vehicles).toEqual(FLEET));
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBe(false);
  });

  it("a second page using it reads the store without another API call", async () => {
    const { wrapper } = setup();
    const first = renderHook(() => useVehicles(), { wrapper });
    await waitFor(() => expect(first.result.current.vehicles).toEqual(FLEET));

    const second = renderHook(() => useVehicles(), { wrapper });

    expect(second.result.current.vehicles).toEqual(FLEET);
    expect(second.result.current.loading).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("loads again by itself after the list is cleared (a vehicle was added or edited)", async () => {
    const { store, wrapper } = setup();
    const { result } = renderHook(() => useVehicles(), { wrapper });
    await waitFor(() => expect(result.current.vehicles).toEqual(FLEET));

    act(() => {
      store.dispatch(clearVehicles());
    });

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(result.current.vehicles).toEqual(FLEET));
  });

  it("reports an error, without retrying in a loop, when the load fails", async () => {
    fetchMock.mockImplementation(async () => ({
      ok: false,
      json: async () => ({ success: false, error: "down" }),
    }));
    const { wrapper } = setup();

    const { result } = renderHook(() => useVehicles(), { wrapper });

    await waitFor(() => expect(result.current.error).toBe(true));
    expect(result.current.loading).toBe(false);
    await new Promise((r) => setTimeout(r, 20));
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("reload() calls the API even when the list is fresh", async () => {
    const { wrapper } = setup();
    const { result } = renderHook(() => useVehicles(), { wrapper });
    await waitFor(() => expect(result.current.vehicles).toEqual(FLEET));

    act(() => result.current.reload());

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
  });
});
