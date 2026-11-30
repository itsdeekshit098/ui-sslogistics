import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { makeStore } from "@/store/store";
import { LIST_STALE_MS } from "@/store/createListSlice";
import { driversList, entitiesList, specializationsList } from "@/store/lists";
import { addLookup, clearLookups, loadLookups } from "@/store/lookupsSlice";

const DRIVERS = [
  { id: 1, name: "Ravi", is_active: true },
  { id: 2, name: "Suresh", is_active: false },
];

const fetchMock = vi.fn();

function answer(body: unknown, ok = true) {
  return Promise.resolve({ ok, json: async () => body });
}

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockImplementation(() => answer({ success: true, data: { data: DRIVERS } }));
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("a stored list (createListSlice)", () => {
  it("loads once from its own route and keeps the list under its own name", async () => {
    const store = makeStore();

    await store.dispatch(driversList.load());
    await store.dispatch(driversList.load());

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe("/api/drivers?include_inactive=true&pageSize=200");
    expect(store.getState().drivers.list).toEqual(DRIVERS);
    expect(store.getState().drivers.status).toBe("ready");
    // Another list is untouched.
    expect(store.getState().entities.status).toBe("idle");
  });

  it("shares one call when two forms ask at the same moment", async () => {
    const store = makeStore();

    await Promise.all([store.dispatch(driversList.load()), store.dispatch(driversList.load())]);

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("loads again once the list is older than the stale limit, or when forced", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-29T10:00:00Z"));
    const store = makeStore();
    await store.dispatch(driversList.load());

    await store.dispatch(driversList.load({ force: true }));
    expect(fetchMock).toHaveBeenCalledTimes(2);

    vi.setSystemTime(new Date(Date.now() + LIST_STALE_MS + 1));
    await store.dispatch(driversList.load());
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("tries again on the next load after a failure", async () => {
    fetchMock.mockImplementationOnce(() => answer({ success: false, error: "boom" }, false));
    const store = makeStore();

    await store.dispatch(driversList.load());
    expect(store.getState().drivers.status).toBe("failed");

    await store.dispatch(driversList.load());
    expect(store.getState().drivers.status).toBe("ready");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("add puts a new record into a loaded list, and is ignored before the first load", async () => {
    const store = makeStore();
    store.dispatch(driversList.add({ id: 3, name: "Early" } as never));
    expect(store.getState().drivers.list).toEqual([]);

    await store.dispatch(driversList.load());
    store.dispatch(driversList.add({ id: 3, name: "Mani", is_active: true } as never));

    expect(store.getState().drivers.list.map((d) => d.name)).toEqual(["Ravi", "Suresh", "Mani"]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("clear forgets the list so the next load calls the API, and drops a load already running", async () => {
    const store = makeStore();
    await store.dispatch(driversList.load());
    store.dispatch(driversList.clear());
    expect(store.getState().drivers.status).toBe("idle");

    let finish: (v: unknown) => void = () => {};
    fetchMock.mockImplementationOnce(() => new Promise((resolve) => { finish = resolve; }));
    const pending = store.dispatch(driversList.load());
    store.dispatch(driversList.clear());
    finish({ ok: true, json: async () => ({ success: true, data: { data: DRIVERS } }) });
    await pending;

    expect(store.getState().drivers.list).toEqual([]);
    expect(store.getState().drivers.status).toBe("idle");
  });

  it("reads a route that answers with the array itself", async () => {
    fetchMock.mockImplementation(() => answer({ success: true, data: [{ id: 1, name: "Electrical" }] }));
    const store = makeStore();

    await store.dispatch(specializationsList.load());

    expect(store.getState().specializations.list).toEqual([{ id: 1, name: "Electrical" }]);
  });

  it("asks for active firms and people only", async () => {
    const store = makeStore();
    await store.dispatch(entitiesList.load());
    expect(fetchMock.mock.calls[0][0]).toBe("/api/entities?is_active=true");
  });
});

describe("lookups, one stored list per category", () => {
  const option = (id: number, label: string, sort_order = 0) => ({
    id, category: "client_type", value: label.toUpperCase(), label, sort_order, is_active: true, is_system: false,
  });

  it("loads each category once, separately", async () => {
    fetchMock.mockImplementation(() => answer({ success: true, data: { data: [option(1, "Vendor")] } }));
    const store = makeStore();

    await store.dispatch(loadLookups({ category: "client_type" }));
    await store.dispatch(loadLookups({ category: "client_type" }));
    await store.dispatch(loadLookups({ category: "loan_type" }));

    expect(fetchMock.mock.calls.map((c) => c[0])).toEqual([
      "/api/lookups?category=client_type",
      "/api/lookups?category=loan_type",
    ]);
  });

  it("adds a new option in sort order, and clearing one category leaves the others", async () => {
    fetchMock.mockImplementation(() => answer({ success: true, data: { data: [option(1, "Vendor", 2)] } }));
    const store = makeStore();
    await store.dispatch(loadLookups({ category: "client_type" }));
    await store.dispatch(loadLookups({ category: "loan_type" }));

    store.dispatch(addLookup(option(2, "Agency", 1)));
    expect(store.getState().lookups.byCategory.client_type.list.map((o) => o.label)).toEqual(["Agency", "Vendor"]);

    store.dispatch(clearLookups("client_type"));
    expect(store.getState().lookups.byCategory.client_type).toBeUndefined();
    expect(store.getState().lookups.byCategory.loan_type.status).toBe("ready");
  });
});
