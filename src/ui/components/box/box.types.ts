import type { ComponentPropsWithRef } from "react";

/** The elements a Box can be. `div` unless a landmark or a label is meant. */
export type BoxTag =
  | "div"
  | "section"
  | "header"
  | "footer"
  | "nav"
  | "main"
  | "aside"
  | "article"
  | "fieldset"
  | "figure"
  | "label";

export type BoxProps<E extends BoxTag = "div"> = {
  /** The element to render. Pick the landmark that says what the box is. */
  as?: E;
} & Omit<ComponentPropsWithRef<E>, "as">;
