import type { TooltipPlacement, TooltipSide, TooltipTrigger } from "./tooltip.types";

/** Space between the trigger and the bubble, and between the bubble and the window edge. */
const GAP = 8;
/** The arrow never sits closer than this to a corner of the bubble. */
const ARROW_INSET = 12;

export interface TooltipCoords {
  top: number;
  left: number;
  /** The side it ended up on, after flipping for room. */
  side: TooltipSide;
  /** Where the arrow points, in px from the bubble's left (top/bottom) or top (left/right) edge. */
  arrowOffset: number;
}

interface Box {
  top: number;
  left: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

const OPPOSITE: Record<TooltipSide, TooltipSide> = { top: "bottom", bottom: "top", left: "right", right: "left" };

export function splitPlacement(placement: TooltipPlacement): [TooltipSide, "start" | "center" | "end"] {
  const [side, align] = placement.split("-") as [TooltipSide, "start" | "end" | undefined];
  return [side, align ?? "center"];
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max));

/**
 * Where the bubble goes: on the asked-for side when it fits, otherwise the
 * opposite side; lined up with the trigger's start, centre or end; then pushed
 * back inside the window. The arrow keeps pointing at the trigger's middle.
 */
export function computeTooltipCoords(
  trigger: Box,
  bubble: { width: number; height: number },
  placement: TooltipPlacement,
  viewport: { width: number; height: number },
): TooltipCoords {
  const [wanted, align] = splitPlacement(placement);

  const fits: Record<TooltipSide, boolean> = {
    top: trigger.top - bubble.height - GAP >= GAP,
    bottom: trigger.bottom + GAP + bubble.height <= viewport.height - GAP,
    left: trigger.left - bubble.width - GAP >= GAP,
    right: trigger.right + GAP + bubble.width <= viewport.width - GAP,
  };
  const side = fits[wanted] || !fits[OPPOSITE[wanted]] ? wanted : OPPOSITE[wanted];

  if (side === "top" || side === "bottom") {
    const start = trigger.left;
    const centre = trigger.left + trigger.width / 2 - bubble.width / 2;
    const end = trigger.right - bubble.width;
    const raw = align === "start" ? start : align === "end" ? end : centre;
    const left = clamp(raw, GAP, viewport.width - bubble.width - GAP);
    const top = side === "top" ? trigger.top - bubble.height - GAP : trigger.bottom + GAP;
    const arrowOffset = clamp(trigger.left + trigger.width / 2 - left, ARROW_INSET, bubble.width - ARROW_INSET);
    return { top, left, side, arrowOffset };
  }

  const start = trigger.top;
  const centre = trigger.top + trigger.height / 2 - bubble.height / 2;
  const end = trigger.bottom - bubble.height;
  const raw = align === "start" ? start : align === "end" ? end : centre;
  const top = clamp(raw, GAP, viewport.height - bubble.height - GAP);
  const left = side === "left" ? trigger.left - bubble.width - GAP : trigger.right + GAP;
  const arrowOffset = clamp(trigger.top + trigger.height / 2 - top, ARROW_INSET, bubble.height - ARROW_INSET);
  return { top, left, side, arrowOffset };
}

export function normaliseTriggers(trigger: TooltipTrigger | TooltipTrigger[] | undefined): Set<TooltipTrigger> {
  if (!trigger) return new Set(["hover", "focus"]);
  return new Set(Array.isArray(trigger) ? trigger : [trigger]);
}
