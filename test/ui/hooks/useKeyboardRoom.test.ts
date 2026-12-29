// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useKeyboardRoom } from "@ui/hooks/useKeyboardRoom";

const SCREEN = 800;
const root = document.documentElement;
let vv: EventTarget & { height: number; offsetTop: number; scale: number };

function field(html: string) {
  document.body.insertAdjacentHTML("beforeend", html);
  return document.body.lastElementChild as HTMLElement;
}

/** The browser says how much is visible; the hook answers on the next frame. */
async function visible(height: number, offsetTop = 0, scale = 1) {
  Object.assign(vv, { height, offsetTop, scale });
  await act(async () => {
    vv.dispatchEvent(new Event("resize"));
    await new Promise((done) => requestAnimationFrame(() => done(null)));
  });
}

const lengths = () => ["--keyboard", "--visible-top", "--visible-height"].map((name) => root.style.getPropertyValue(name));

beforeEach(() => {
  vv = Object.assign(new EventTarget(), { height: SCREEN, offsetTop: 0, scale: 1 });
  vi.stubGlobal("visualViewport", vv);
  // jsdom has no layout: everything's bottom edge is the screen's.
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({ top: 0, bottom: SCREEN, height: 0, left: 0, right: 0, width: 0 } as DOMRect);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  document.body.innerHTML = "";
});

describe("useKeyboardRoom", () => {
  it("says what the keyboard covers while a field is typed in, and forgets it after", async () => {
    renderHook(() => useKeyboardRoom());
    const input = field("<input />");
    input.focus();
    await visible(500);
    expect(root.dataset.keyboard).toBe("open");
    expect(lengths()).toEqual(["300px", "0px", "500px"]);

    input.blur();
    await visible(SCREEN);
    expect(root.dataset.keyboard).toBeUndefined();
    expect(lengths()).toEqual(["", "", ""]);
  });

  it("counts how far an iPhone pushed the page up", async () => {
    renderHook(() => useKeyboardRoom());
    field("<textarea></textarea>").focus();
    await visible(500, 120);
    expect(lengths()).toEqual(["180px", "120px", "500px"]);
  });

  // Read from an iPhone 13 Pro Max: Safari scrolled the window by 349, so every rectangle moved up with it.
  it("knows an iPhone's keyboard is up when the whole window was scrolled", async () => {
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({ top: -349, bottom: 432, height: 781, left: 0, right: 0, width: 0 } as DOMRect);
    vi.stubGlobal("scrollY", 349);
    renderHook(() => useKeyboardRoom());
    field("<textarea></textarea>").focus();
    Object.assign(vv, { pageTop: 349 });
    await visible(432, 349);
    expect(root.dataset.keyboard).toBe("open");
    // Fixed to the bottom is already above the keyboard; the visible part starts 349 below "top: 0".
    expect(lengths()).toEqual(["0px", "349px", "432px"]);
  });

  it("says when very little is left", async () => {
    renderHook(() => useKeyboardRoom());
    field("<input type='search' />").focus();
    await visible(200);
    expect(root.dataset.keyboard).toBe("tight");
  });

  it.each([
    ["nothing is typed in", "<button>Save</button>", 500, 1],
    ["a tick box has focus", "<input type='checkbox' />", 500, 1],
    ["a field that can't be typed in has focus", "<input readonly />", 500, 1],
    ["only the browser's bar moved", "<input />", 740, 1],
    ["the page is zoomed in", "<input />", 400, 2],
  ])("does nothing when %s", async (_, html, height, scale) => {
    renderHook(() => useKeyboardRoom());
    field(html).focus();
    await visible(height, 0, scale);
    expect(root.dataset.keyboard).toBeUndefined();
  });

  it("leaves nothing behind when it goes", async () => {
    const { unmount } = renderHook(() => useKeyboardRoom());
    field("<input />").focus();
    await visible(500);
    unmount();
    expect(root.dataset.keyboard).toBeUndefined();
    expect(document.querySelectorAll('div[aria-hidden="true"]')).toHaveLength(0);
  });
});
