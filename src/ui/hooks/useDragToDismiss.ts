"use client";

import { useEffect, useRef, type RefObject } from "react";

const INTERACTIVE = 'button, a, input, select, textarea, label, [role="button"], [role="combobox"], [contenteditable="true"]';

interface Options {
  /** Off while the sheet is closed, or on screens where it is not a sheet. */
  enabled: boolean;
  /** Called when the sheet is pulled down far or fast enough. May refuse (unsaved changes, a save in flight). */
  onDismiss: () => void;
  /** How far from the sheet's top edge a drag may start, in px: the handle and the title. */
  grabZone?: number;
  /** Only while this media query matches (the sheet is a sheet), e.g. "(max-width: 639.98px)". */
  query?: string;
}

/**
 * Lets a phone sheet be pulled down by its top edge to close it.
 *
 * The sheet follows the finger through `--sheet-drag` (a pull upwards gives a
 * little, then resists). Let go past a third of its height (at most 160px), or
 * with a quick flick, and `onDismiss` runs; the closing slide then starts from
 * where the finger left it. Otherwise, or if `onDismiss` keeps it open, it
 * springs back. Drags start only in the top strip, never on a button or field,
 * so scrolling the form and tapping its parts are untouched.
 */
export function useDragToDismiss(panelRef: RefObject<HTMLElement | null>, { enabled, onDismiss, grabZone = 72, query }: Options) {
  const dismissRef = useRef(onDismiss);
  useEffect(() => {
    dismissRef.current = onDismiss;
  });

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel || !enabled) return;

    let pointer = -1;
    let startY = 0;
    let lastY = 0;
    let lastT = 0;
    let speed = 0;
    let settleTimer: ReturnType<typeof setTimeout> | undefined;

    const offset = (px: number) => panel.style.setProperty("--sheet-drag", `${px}px`);
    const settle = () => {
      panel.dataset.sheetSettling = "true";
      panel.style.removeProperty("--sheet-drag");
      clearTimeout(settleTimer);
      settleTimer = setTimeout(() => delete panel.dataset.sheetSettling, 400);
    };

    const onDown = (e: PointerEvent) => {
      if (pointer !== -1 || (e.pointerType === "mouse" && e.button !== 0)) return;
      if (query && !window.matchMedia?.(query).matches) return;
      const target = e.target as Element | null;
      if (target?.closest?.(INTERACTIVE)) return;
      if (e.clientY - panel.getBoundingClientRect().top > grabZone) return;
      pointer = e.pointerId;
      startY = lastY = e.clientY;
      lastT = e.timeStamp;
      speed = 0;
      delete panel.dataset.sheetSettling;
      panel.setPointerCapture?.(pointer);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerId !== pointer) return;
      const dy = e.clientY - startY;
      const dt = Math.max(1, e.timeStamp - lastT);
      speed = (e.clientY - lastY) / dt;
      lastY = e.clientY;
      lastT = e.timeStamp;
      // Down follows the finger; up gives a little and then resists.
      offset(dy >= 0 ? dy : -Math.sqrt(-dy) * 2);
    };

    const onUp = (e: PointerEvent) => {
      if (e.pointerId !== pointer) return;
      pointer = -1;
      const dy = e.clientY - startY;
      const far = dy > Math.min(panel.offsetHeight / 3, 160);
      const flicked = dy > 24 && speed > 0.5;
      if (e.type === "pointerup" && (far || flicked)) {
        dismissRef.current();
        // If it is still open a moment later (asked to keep the changes, or saving), spring back.
        setTimeout(() => {
          if (panel.isConnected) settle();
        }, 60);
      } else if (dy !== 0) {
        settle();
      }
    };

    panel.addEventListener("pointerdown", onDown);
    panel.addEventListener("pointermove", onMove);
    panel.addEventListener("pointerup", onUp);
    panel.addEventListener("pointercancel", onUp);
    return () => {
      clearTimeout(settleTimer);
      panel.removeEventListener("pointerdown", onDown);
      panel.removeEventListener("pointermove", onMove);
      panel.removeEventListener("pointerup", onUp);
      panel.removeEventListener("pointercancel", onUp);
    };
  }, [panelRef, enabled, grabZone, query]);
}
