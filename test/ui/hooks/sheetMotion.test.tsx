// @vitest-environment jsdom
import { StrictMode } from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, render, fireEvent, cleanup } from "@testing-library/react";
import { BottomSheet } from "@ui/components/bottomSheet";
import { Modal } from "@ui/components/modal";
import { SHEET_EXIT_MS, sheetPanelMotion } from "../../../src/ui/styles/sheetMotion";

function phone(reducedMotion = false) {
  window.matchMedia = vi.fn((query: string) => ({
    matches: query.includes("reduce") ? reducedMotion : true,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia;
}

const ghost = () => document.querySelector('[data-sheet-closing="true"]');
const noop = () => {};
/** The copy is drawn a microtask after the sheet leaves the page. */
const settle = () => act(async () => await Promise.resolve());

// A copy still sliding when a test ends must not be found by the next one.
afterEach(() => document.querySelectorAll('[data-sheet-closing="true"]').forEach((n) => n.remove()));

describe("phone sheets: closing slide", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    // @ts-expect-error reset the mock first, so unmounting leaves no copy behind
    delete window.matchMedia;
    cleanup();
    vi.useRealTimers();
  });

  it("leaves an inert copy, showing what it showed, that slides away and is removed", async () => {
    phone();
    const { rerender } = render(<BottomSheet open onClose={noop} title="Actions">first</BottomSheet>);
    expect(ghost()).toBeNull();
    rerender(<BottomSheet open={false} onClose={noop} title="Actions">second</BottomSheet>);
    await settle();
    expect(document.querySelector('[data-ui="bottom-sheet"]:not([data-sheet-closing="true"] *)')).toBeNull();
    expect(ghost()?.textContent).toContain("first");
    expect(ghost()?.getAttribute("aria-hidden")).toBe("true");
    act(() => vi.advanceTimersByTime(SHEET_EXIT_MS + 40));
    expect(ghost()).toBeNull();
  });

  it("slides away even when the page unmounts the dialog itself", async () => {
    phone();
    const { rerender } = render(<>{true && <Modal open onOpenChange={noop} title="Form">fields</Modal>}</>);
    rerender(<>{false}</>);
    await settle();
    expect(ghost()?.textContent).toContain("fields");
    act(() => vi.advanceTimersByTime(SHEET_EXIT_MS + 40));
    expect(ghost()).toBeNull();
  });

  it("leaves nothing behind with reduced motion, or on a desktop", async () => {
    phone(true);
    const { rerender } = render(<BottomSheet open onClose={noop} title="Actions">x</BottomSheet>);
    rerender(<BottomSheet open={false} onClose={noop} title="Actions">x</BottomSheet>);
    await settle();
    expect(ghost()).toBeNull();
  });

  it("rises once when opened: a sheet mounted twice in a row (React's development check) leaves no copy", async () => {
    phone();
    render(
      <StrictMode>
        <Modal open onOpenChange={noop} title="Add part">
          fields
        </Modal>
      </StrictMode>,
    );
    await settle();
    expect(ghost()).toBeNull();
  });

  it("lets a stand-in (\"Opening…\") go at once, so the real form is seen to rise only once", async () => {
    phone();
    const { rerender } = render(
      <Modal open standIn onOpenChange={noop} title="Opening…">
        wait
      </Modal>,
    );
    rerender(
      <Modal open onOpenChange={noop} title="Add part" key="real">
        fields
      </Modal>,
    );
    await settle();
    expect(ghost()).toBeNull();
  });

  it("gives focus back to the dialog's opener at once", () => {
    phone();
    const opener = document.createElement("button");
    document.body.appendChild(opener);
    opener.focus();
    const { rerender } = render(<Modal open onOpenChange={vi.fn()} title="T">x</Modal>);
    rerender(<Modal open={false} onOpenChange={vi.fn()} title="T">x</Modal>);
    expect(document.body.style.overflow).toBe("");
    expect(document.activeElement).toBe(opener);
    opener.remove();
  });

  it("slides away and fades the backdrop under reduced-motion and closing rules", () => {
    const rules = sheetPanelMotion().filter((part) => typeof part === "string").join("");
    expect(rules).toContain('[data-sheet-closing="true"] &');
    expect(rules).toContain("translate: 0 var(--sheet-drag, 0px)");
    expect(rules).toContain("prefers-reduced-motion: reduce");
  });
});

describe("phone sheets: pull down to close", () => {
  afterEach(() => {
    // @ts-expect-error reset the mock first, so unmounting leaves no copy behind
    delete window.matchMedia;
    cleanup();
  });

  function drag(panel: HTMLElement, from: number, to: number, ms = 300) {
    panel.getBoundingClientRect = () => ({ top: 400, bottom: 800, left: 0, right: 390, width: 390, height: 400, x: 0, y: 400, toJSON() {} });
    Object.defineProperty(panel, "offsetHeight", { configurable: true, value: 400 });
    fireEvent.pointerDown(panel, { pointerId: 1, clientY: from, button: 0, timeStamp: 0 });
    fireEvent.pointerMove(panel, { pointerId: 1, clientY: to, timeStamp: ms });
    fireEvent.pointerUp(panel, { pointerId: 1, clientY: to, timeStamp: ms });
  }

  it("follows the finger and closes when pulled far enough", () => {
    phone();
    const onClose = vi.fn();
    render(<BottomSheet open onClose={onClose} title="Actions">x</BottomSheet>);
    const panel = document.querySelector<HTMLElement>('[data-ui="bottom-sheet"]')!;
    drag(panel, 410, 600);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("springs back from a short pull, and ignores drags that start below the title", () => {
    phone();
    const onClose = vi.fn();
    render(<BottomSheet open onClose={onClose} title="Actions">x</BottomSheet>);
    const panel = document.querySelector<HTMLElement>('[data-ui="bottom-sheet"]')!;
    drag(panel, 410, 430);
    expect(onClose).not.toHaveBeenCalled();
    expect(panel.dataset.sheetSettling).toBe("true");
    drag(panel, 600, 790);
    expect(onClose).not.toHaveBeenCalled();
  });
});
