import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { makeStore } from "@/store/store";
import { clearVehicles, loadVehicles, VEHICLES_STALE_MS } from "@/store/vehiclesSlice";

const FLEET = [
  { id: 1, vehicle_number: "KA01", vehicle_type: "CAR", seating_capacity: 4, company: null, model: null,
    status: "Active", fuel_type: "DIESEL", expected_kml: 12, tank_capacity: 40 },
];

const fetchMock = vi.fn();

function answer(body: unknown, ok = true) {
  return Promise.resolve({ ok, json: async () => body });
}

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockImplementation(() => answer({ success: true, data: FLEET }));
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("loadVehicles", () => {
  it("calls /api/vehicles/all once and keeps the list in the store", async () => {
    const store = makeStore();

    await store.dispatch(loadVehicles());

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe("/api/vehicles/all");
    expect(store.getState().vehicles.list).toEqual(FLEET);
    expect(store.getState().vehicles.status).toBe("ready");
  });

  it("does not call the API again while the list is fresh", async () => {
    const store = makeStore();

    await store.dispatch(loadVehicles());
    await store.dispatch(loadVehicles());
    await store.dispatch(loadVehicles());

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("shares one call when two pages ask at the same moment", async () => {
    const store = makeStore();

    await Promise.all([store.dispatch(loadVehicles()), store.dispatch(loadVehicles())]);

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("calls the API again once the list is older than the stale limit", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-24T10:00:00Z"));
    const store = makeStore();
    await store.dispatch(loadVehicles());

    vi.setSystemTime(new Date(Date.now() + VEHICLES_STALE_MS + 1));
    await store.dispatch(loadVehicles());

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("calls the API when forced, even if the list is fresh", async () => {
    const store = makeStore();
    await store.dispatch(loadVehicles());

    await store.dispatch(loadVehicles({ force: true }));

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("marks the load as failed when the API answers with an error", async () => {
    fetchMock.mockImplementation(() => answer({ success: false, error: "boom" }, false));
    const store = makeStore();

    await store.dispatch(loadVehicles());

    expect(store.getState().vehicles.status).toBe("failed");
    expect(store.getState().vehicles.list).toEqual([]);
  });
});

describe("clearVehicles", () => {
  it("empties the list so the next load calls the API", async () => {
    const store = makeStore();
    await store.dispatch(loadVehicles());

    store.dispatch(clearVehicles());
    expect(store.getState().vehicles.list).toEqual([]);
    expect(store.getState().vehicles.status).toBe("idle");

    await store.dispatch(loadVehicles());
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("drops a load that was already running, so old data can't come back", async () => {
    let finish: (v: unknown) => void = () => {};
    fetchMock.mockImplementationOnce(
      () => new Promise((resolve) => { finish = resolve; }),
    );
    const store = makeStore();

    const pending = store.dispatch(loadVehicles());
    store.dispatch(clearVehicles());
    finish({ ok: true, json: async () => ({ success: true, data: FLEET }) });
    await pending;

    expect(store.getState().vehicles.list).toEqual([]);
    expect(store.getState().vehicles.status).toBe("idle");
  });
});
