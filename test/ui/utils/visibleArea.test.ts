// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { visibleArea } from "@ui/utils/visibleArea";

const LAYOUT = 781;
function screen(vv: object | null, scrollY = 0) {
  vi.spyOn(document.documentElement, "clientHeight", "get").mockReturnValue(LAYOUT);
  vi.stubGlobal("visualViewport", vv);
  vi.stubGlobal("scrollY", scrollY);
}
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("visibleArea", () => {
  it("is the whole screen with no keyboard", () => {
    screen({ height: LAYOUT, offsetTop: 0, pageTop: 0 });
    expect(visibleArea()).toEqual({ top: 0, bottom: LAYOUT, fixedTop: 0, fixedBottom: LAYOUT });
  });
  it("stops at the keyboard", () => {
    screen({ height: 432, offsetTop: 0, pageTop: 0 });
    expect(visibleArea()).toEqual({ top: 0, bottom: 432, fixedTop: 0, fixedBottom: LAYOUT });
  });
  it("follows an iPhone that scrolled the window: fixed things moved up too", () => {
    screen({ height: 432, offsetTop: 349, pageTop: 349 }, 349);
    expect(visibleArea()).toEqual({ top: 0, bottom: 432, fixedTop: -349, fixedBottom: 432 });
  });
  it("follows a browser that moved only what is seen", () => {
    screen({ height: 432, offsetTop: 349, pageTop: 349 });
    expect(visibleArea()).toEqual({ top: 349, bottom: LAYOUT, fixedTop: 0, fixedBottom: LAYOUT });
  });
  it("manages without a visual viewport", () => {
    screen(null);
    expect(visibleArea()).toMatchObject({ top: 0, fixedBottom: LAYOUT });
  });
});
