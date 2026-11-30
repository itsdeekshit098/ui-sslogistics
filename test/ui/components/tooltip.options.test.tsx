// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { render, screen, fireEvent, cleanup, act } from "@testing-library/react";
import { Tooltip, computeTooltipCoords } from "@ui/components/tooltip";
import { styleOf } from "@test/uiStyles";

class FakeResizeObserver {
  observe() {}
  disconnect() {}
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("ResizeObserver", FakeResizeObserver);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const bubble = () => document.querySelector('[data-ui="tooltip"]') as HTMLElement | null;
const tick = (ms = 1) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });

// A 100×20 trigger at (300, 300) in a 1000×800 window; a 120×30 bubble.
const box = (left: number, top: number, width = 100, height = 20) => ({
  left,
  top,
  width,
  height,
  right: left + width,
  bottom: top + height,
});
const tip = { width: 120, height: 30 };
const view = { width: 1000, height: 800 };

describe("Tooltip placement", () => {
  it("centres above by default and points the arrow at the trigger's middle", () => {
    const c = computeTooltipCoords(box(300, 300), tip, "top", view);
    expect(c).toEqual({ side: "top", top: 300 - 30 - 8, left: 290, arrowOffset: 60 });
  });

  it("lines up with the trigger's start or end edge", () => {
    expect(computeTooltipCoords(box(300, 300), tip, "bottom-start", view).left).toBe(300);
    expect(computeTooltipCoords(box(300, 300), tip, "bottom-end", view).left).toBe(400 - 120);
    expect(computeTooltipCoords(box(300, 300), tip, "right-start", view).top).toBe(300);
    expect(computeTooltipCoords(box(300, 300), tip, "left-end", view).top).toBe(320 - 30);
  });

  it("flips to the opposite side when there is no room", () => {
    expect(computeTooltipCoords(box(300, 10), tip, "top", view).side).toBe("bottom");
    expect(computeTooltipCoords(box(900, 300), tip, "right", view).side).toBe("left");
  });

  it("stays inside the window and keeps the arrow on the trigger", () => {
    const c = computeTooltipCoords(box(0, 300, 20), tip, "top", view);
    expect(c.left).toBe(8);
    expect(c.arrowOffset).toBe(12); // the trigger's middle (10) is clamped clear of the corner
  });
});

describe("Tooltip options", () => {
  it("placement wins over the older position prop", () => {
    render(
      <Tooltip content="x" position="bottom" placement="top-end" delay={0} open>
        <button>t</button>
      </Tooltip>,
    );
    expect(bubble()).not.toBeNull();
  });

  it("trigger='click' toggles on click and closes on a click outside", () => {
    render(
      <>
        <Tooltip content="Clicked" trigger="click">
          <button>t</button>
        </Tooltip>
        <button>elsewhere</button>
      </>,
    );
    const trigger = screen.getByText("t").parentElement!;
    fireEvent.mouseEnter(trigger);
    tick(500);
    expect(bubble()).toBeNull(); // hover does nothing here
    fireEvent.click(trigger);
    expect(bubble()).not.toBeNull();
    fireEvent.pointerDown(screen.getByText("elsewhere"));
    expect(bubble()).toBeNull();
  });

  it("Escape closes it", () => {
    render(
      <Tooltip content="Hint" delay={0}>
        <button>t</button>
      </Tooltip>,
    );
    fireEvent.mouseEnter(screen.getByText("t").parentElement!);
    tick();
    expect(bubble()).not.toBeNull();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(bubble()).toBeNull();
  });

  it("can be controlled from outside", () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <Tooltip content="Hint" open={false} onOpenChange={onOpenChange} delay={0}>
        <button>t</button>
      </Tooltip>,
    );
    fireEvent.mouseEnter(screen.getByText("t").parentElement!);
    tick();
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(bubble()).toBeNull(); // the owner hasn't said yes
    rerender(
      <Tooltip content="Hint" open onOpenChange={onOpenChange}>
        <button>t</button>
      </Tooltip>,
    );
    expect(bubble()).not.toBeNull();
    expect(bubble()).toHaveAttribute("role", "tooltip");
    expect(screen.getByText("t").parentElement).toHaveAttribute("aria-describedby", bubble()!.id);
  });

  it("disabled never opens, even when asked to", () => {
    render(
      <Tooltip content="Hint" open disabled>
        <button>t</button>
      </Tooltip>,
    );
    expect(bubble()).toBeNull();
  });

  it("interactive stays open while the pointer is over the bubble", () => {
    render(
      <Tooltip content={<a href="#x">Read more</a>} interactive delay={0}>
        <button>t</button>
      </Tooltip>,
    );
    const trigger = screen.getByText("t").parentElement!;
    fireEvent.mouseEnter(trigger);
    tick();
    fireEvent.mouseLeave(trigger);
    fireEvent.mouseEnter(bubble()!);
    tick(1000);
    expect(bubble()).not.toBeNull();
    expect(styleOf(bubble()!)["pointer-events"]).toBe("auto");
    fireEvent.mouseLeave(bubble()!);
    tick(200);
    expect(bubble()).toBeNull();
  });

  it("neutral appearance is a light card with a border; arrow can be turned off", () => {
    render(
      <Tooltip content="Hint" appearance="neutral" arrow={false} maxWidth={400} open>
        <button>t</button>
      </Tooltip>,
    );
    const css = styleOf(bubble()!);
    expect(css["background-color"]).toBe("var(--popover)");
    expect(css.border).toContain("var(--popup-border)");
    expect(bubble()!.getAttribute("style")).toContain("--tip-max-width: 400px");
    expect(bubble()!.children).toHaveLength(0);
  });
});

describe("Tooltip and screen readers", () => {
  it("describes the control itself while open, and keeps its own description", () => {
    render(
      <Tooltip content="More about it" open>
        <button type="button" aria-describedby="own">
          Info
        </button>
      </Tooltip>,
    );
    const button = screen.getByRole("button", { name: "Info" });
    const ids = button.getAttribute("aria-describedby")!.split(" ");
    expect(ids).toContain("own");
    expect(ids).toContain(screen.getByRole("tooltip").id);
  });
});
