// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useMenuOpen } from "@/hooks/useMenuOpen";

const kept = new Map<string, string>();
beforeEach(() => {
  kept.clear();
  vi.stubGlobal("localStorage", { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v) });
});
afterEach(() => vi.unstubAllGlobals());

it("starts open, closes, and remembers it next time", () => {
  const { result } = renderHook(() => useMenuOpen());
  expect(result.current[0]).toBe(true);
  act(() => result.current[1]());
  expect(result.current[0]).toBe(false);
  expect(renderHook(() => useMenuOpen()).result.current[0]).toBe(false);
  act(() => result.current[1]());
  expect(renderHook(() => useMenuOpen()).result.current[0]).toBe(true);
});

it("still opens and closes when the browser refuses storage", () => {
  const denied = () => {
    throw new Error("denied");
  };
  vi.stubGlobal("localStorage", { getItem: denied, setItem: denied });
  const { result } = renderHook(() => useMenuOpen());
  expect(result.current[0]).toBe(true);
  act(() => result.current[1]());
  expect(result.current[0]).toBe(false);
});
