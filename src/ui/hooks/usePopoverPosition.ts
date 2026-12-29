import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { visibleArea } from "../utils/visibleArea";

export type Placement = "bottom-start" | "bottom-end" | "top-start" | "top-end";

export interface PopoverPosition {
  left: number;
  /** Open downward: distance from the viewport top. */
  top?: number;
  /** Open upward: distance from the viewport bottom. */
  bottom?: number;
  /** Room available on the chosen side. */
  maxHeight: number;
  /** The anchor's width, for a popup that should match it. */
  anchorWidth: number;
  side: "top" | "bottom";
}

const GAP = 6;
const MARGIN = 8;
const MIN_ROOM = 160;

/**
 * Where to put a popup relative to the element that opened it: below by
 * default, flipping above when there is less than `minRoom` (~160px) below and
 * more above.
 * Measured against the visual viewport, so the on-screen keyboard is respected.
 * Recomputed on scroll and resize while open.
 */
export function usePopoverPosition(
  anchor: HTMLElement | null,
  open: boolean,
  placement: Placement = "bottom-start",
  popupWidth = 0,
  minRoom = MIN_ROOM,
): PopoverPosition | null {
  const [position, setPosition] = useState<PopoverPosition | null>(null);

  const measure = useCallback(() => {
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    const vv = window.visualViewport;
    const { top: visibleTop, bottom: visibleBottom, fixedTop, fixedBottom } = visibleArea();
    const visibleWidth = vv?.width ?? window.innerWidth;
    const below = visibleBottom - rect.bottom - MARGIN;
    const above = rect.top - visibleTop - MARGIN;
    const preferUp = placement.startsWith("top");
    const goUp = preferUp ? !(above < minRoom && below > above) : below < minRoom && above > below;

    let left = placement.endsWith("end") ? rect.right - popupWidth : rect.left;
    if (popupWidth) left = Math.min(Math.max(left, MARGIN), Math.max(visibleWidth - popupWidth - MARGIN, MARGIN));

    setPosition({
      left,
      anchorWidth: rect.width,
      side: goUp ? "top" : "bottom",
      ...(goUp
        ? {
            // Never lower than what is visible: the anchor itself may be behind the keyboard.
            bottom: fixedBottom - Math.min(rect.top - GAP, visibleBottom - MARGIN),
            maxHeight: Math.max(Math.min(rect.top - GAP, visibleBottom - MARGIN) - visibleTop - MARGIN, 120),
          }
        : { top: rect.bottom + GAP - fixedTop, maxHeight: Math.max(below - GAP, 120) }),
    });
  }, [anchor, placement, popupWidth, minRoom]);

  useLayoutEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    measure();
  }, [open, measure]);

  useEffect(() => {
    if (!open) return;
    window.addEventListener("scroll", measure, { passive: true, capture: true });
    window.addEventListener("resize", measure, { passive: true });
    window.visualViewport?.addEventListener("resize", measure);
    window.visualViewport?.addEventListener("scroll", measure);
    return () => {
      window.removeEventListener("scroll", measure, true);
      window.removeEventListener("resize", measure);
      window.visualViewport?.removeEventListener("resize", measure);
      window.visualViewport?.removeEventListener("scroll", measure);
    };
  }, [open, measure]);

  return open ? position : null;
}
