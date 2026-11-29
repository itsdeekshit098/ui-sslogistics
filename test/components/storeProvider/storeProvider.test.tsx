// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from "vitest";
import { useEffect } from "react";
import { render, waitFor } from "@testing-library/react";
import { useStore } from "react-redux";
import { StoreProvider } from "@/components/storeProvider";
import { vehicleCacheProbe } from "./probe";

const auth = { user: { id: "u1" } as { id: string } | null, loading: false };
vi.mock("@/context/AuthContext", () => ({ useAuth: () => auth }));
const invalidateOwners = vi.fn();
vi.mock("@/hooks/useVehicleOwners", () => ({ invalidateVehicleOwnersCache: () => invalidateOwners() }));

let storeRef: ReturnType<typeof useStore> | null = null;
function Capture() {
  const store = useStore();
  useEffect(() => {
    storeRef = store;
  }, [store]);
  return null;
}

beforeEach(() => {
  auth.user = { id: "u1" };
  auth.loading = false;
  storeRef = null;
  invalidateOwners.mockClear();
});

describe("StoreProvider", () => {
  it("wipes the stored vehicles when the signed-in user changes or signs out", async () => {
    const { rerender } = render(
      <StoreProvider>
        <Capture />
      </StoreProvider>,
    );
    vehicleCacheProbe.fill(storeRef!);
    expect(vehicleCacheProbe.count(storeRef!)).toBe(1);

    auth.user = null;
    rerender(
      <StoreProvider>
        <Capture />
      </StoreProvider>,
    );

    await waitFor(() => expect(vehicleCacheProbe.count(storeRef!)).toBe(0));
    // The vehicle forms' owner names are cached outside the store.
    expect(invalidateOwners).toHaveBeenCalled();
  });

  it("keeps the stored vehicles while the same user stays signed in", async () => {
    const { rerender } = render(
      <StoreProvider>
        <Capture />
      </StoreProvider>,
    );
    vehicleCacheProbe.fill(storeRef!);

    rerender(
      <StoreProvider>
        <Capture />
      </StoreProvider>,
    );

    expect(vehicleCacheProbe.count(storeRef!)).toBe(1);
  });
});
