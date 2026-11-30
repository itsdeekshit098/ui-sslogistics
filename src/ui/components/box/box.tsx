import { createElement } from "react";
import type { BoxProps, BoxTag } from "./box.types";

/**
 * A box with no look of its own: the one place a layout `div` (or a landmark
 * such as `section`, `nav`, `main`) is written. Lay it out with `className`.
 */
export function Box<E extends BoxTag = "div">({ as, ...props }: BoxProps<E>) {
  return createElement(as ?? "div", { "data-ui": "box", ...props } as Record<string, unknown>);
}
