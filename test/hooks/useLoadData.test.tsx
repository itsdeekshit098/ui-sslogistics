// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { useLoadData } from "@/hooks/useLoadData";
import { useChangeData } from "@/hooks/useChangeData";

const ok = (data: unknown) => new Response(JSON.stringify({ success: true, data }));
const fail = (error: string) => new Response(JSON.stringify({ success: false, error }), { status: 500 });

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("useLoadData", () => {
  it("does nothing while the url is null", () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const { result } = renderHook(() => useLoadData(null));
    expect(result.current.loading).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("loads, then keeps the data while reloading and after a failed reload", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(ok([1])).mockResolvedValueOnce(fail("Down")));
    const { result } = renderHook(() => useLoadData<number[]>("/api/x"));
    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.data).toEqual([1]));

    act(() => result.current.reload());
    expect(result.current.loading).toBe(true);
    expect(result.current.data).toEqual([1]);
    await waitFor(() => expect(result.current.error).toBe("Down"));
    expect(result.current.data).toEqual([1]);
  });

  it("cancels the earlier request when the url changes, so a late old answer is ignored", async () => {
    let answerFirst: (res: Response) => void = () => {};
    const fetchMock = vi
      .fn()
      .mockImplementationOnce(() => new Promise<Response>((resolve) => (answerFirst = resolve)))
      .mockResolvedValueOnce(ok("second"));
    vi.stubGlobal("fetch", fetchMock);

    const { result, rerender } = renderHook(({ url }) => useLoadData<string>(url), {
      initialProps: { url: "/api/x?page=1" },
    });
    rerender({ url: "/api/x?page=2" });
    await waitFor(() => expect(result.current.data).toBe("second"));
    await act(async () => answerFirst(ok("first")));

    expect(fetchMock.mock.calls[0][1].signal.aborted).toBe(true);
    expect(result.current.data).toBe("second");
  });
});

describe("useChangeData", () => {
  it("keeps the error until clearError", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(fail("In use")));
    const { result } = renderHook(() => useChangeData());

    await act(async () => {
      await result.current.send("/api/x?id=1", { method: "DELETE" });
    });
    expect(result.current).toMatchObject({ error: "In use", loading: false });

    act(() => result.current.clearError());
    expect(result.current.error).toBeNull();
  });
});
