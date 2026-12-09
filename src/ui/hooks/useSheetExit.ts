"use client";

import { useCallback } from "react";
import { SHEET_EXIT_MS } from "../styles/sheetMotion";

/** Whether the closing slide should play: on a phone-sized screen, unless motion is reduced. */
function slides(query: string): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia(query).matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Leaves a still copy of the sheet on screen to slide away once it is gone.
 *
 * Most pages mount a dialog only while it is open (`{show && <Modal …/>}`), so
 * the sheet leaves the page the moment it closes and cannot animate itself.
 * Instead, as it is removed, a copy is taken (its scroll positions and a drag
 * offset included), marked `data-sheet-closing`, which plays the closing slide
 * in `sheetMotion`, and removed when that ends. The copy is inert and hidden
 * from assistive technology; the real dialog has already handed focus back.
 *
 * Returns a ref for the element holding the backdrop and the sheet.
 * `query` is the media query (without "@media") under which it is a sheet.
 */
export function useSheetExit(query: string) {
  return useCallback(
    (layer: HTMLElement | null) => {
      if (!layer) return;
      return () => leave(layer, query);
    },
    [query],
  );
}

function leave(layer: HTMLElement, query: string) {
  if (!layer.isConnected || !slides(query)) return;
  // A stand-in ("Opening…" while a form's code loads) is replaced by the real
  // sheet in the same moment; sliding it away would show a rise, a fall and a
  // second rise.
  if (layer.hasAttribute("data-sheet-stand-in")) return;

  const parts = Array.from(layer.querySelectorAll<HTMLElement>("*"));
  const scrolled = parts.flatMap((el, i) => (el.scrollTop > 0 ? [[i, el.scrollTop] as const] : []));

  // The copy is taken now, while the sheet still shows its last state, but
  // only drawn once the sheet has really left the page: a ref detached and
  // attached again in one go (React's development check of a new component,
  // or a re-render that keeps the same element) is not a close.
  const ghost = layer.cloneNode(true) as HTMLElement;
  queueMicrotask(() => {
    if (layer.isConnected) return;
    ghost.dataset.sheetClosing = "true";
    ghost.setAttribute("aria-hidden", "true");
    ghost.inert = true;
    ghost.removeAttribute("id");
    document.body.appendChild(ghost);

    const copies = Array.from(ghost.querySelectorAll<HTMLElement>("*"));
    for (const [i, top] of scrolled) copies[i].scrollTop = top;
    // A copy must not answer for the live page: no ids, no test ids.
    for (const el of copies) {
      el.removeAttribute("id");
      el.removeAttribute("data-testid");
    }

    setTimeout(() => ghost.remove(), SHEET_EXIT_MS + 40);
  });
}
