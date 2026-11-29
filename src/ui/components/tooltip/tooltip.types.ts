import type { ReactNode } from "react";

export type TooltipSide = "top" | "bottom" | "left" | "right";

/**
 * Which side of the trigger the bubble sits on, and how it lines up along that
 * side: `top-start` sits above, aligned with the trigger's left edge;
 * `right-end` sits to the right, aligned with its bottom edge. A side alone is
 * centred. If there is no room on that side, the bubble flips to the opposite one.
 */
export type TooltipPlacement =
  | TooltipSide
  | `${TooltipSide}-start`
  | `${TooltipSide}-end`;

/** `inverse` is the dark bubble (the default); `neutral` is a light card with a border, for longer or richer content. */
export type TooltipAppearance = "inverse" | "neutral";

export type TooltipSize = "sm" | "md" | "lg";

/** What opens it. Hover also covers press-and-hold on a touch screen. */
export type TooltipTrigger = "hover" | "focus" | "click";

export interface TooltipProps {
  children: ReactNode;
  /** What the bubble says. Nothing is shown when it is empty. */
  content: ReactNode;
  /** Where it sits. Default `top`. */
  placement?: TooltipPlacement;
  /** The older name for `placement` (`top`, `bottom`, `left`, `right`); still works. */
  position?: TooltipSide;
  appearance?: TooltipAppearance;
  /** Text size and padding. Default `md`. */
  size?: TooltipSize;
  /** What opens it; one or several. Default hover and focus. */
  trigger?: TooltipTrigger | TooltipTrigger[];
  /** Wait this long (ms) before opening on hover or focus. Default 200. */
  delay?: number;
  /** Wait this long (ms) before closing after the pointer leaves. Default 0, or 150 when `interactive`. */
  closeDelay?: number;
  /** Widest the bubble may grow, in px. Default 250. */
  maxWidth?: number;
  /** Show the small arrow pointing at the trigger. Default true. */
  arrow?: boolean;
  /**
   * The bubble can be hovered and clicked, so it may hold a link or a button.
   * It stays open while the pointer is over it.
   */
  interactive?: boolean;
  /** Never opens. */
  disabled?: boolean;
  /** Controlled: whether it is showing. Leave out to let the tooltip decide. */
  open?: boolean;
  /** Uncontrolled: show it from the start. */
  defaultOpen?: boolean;
  /** Called when it wants to open or close (on hover, focus, click, Escape, a click outside). */
  onOpenChange?: (open: boolean) => void;
}
