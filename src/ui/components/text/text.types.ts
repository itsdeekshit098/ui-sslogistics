import type { ComponentPropsWithRef } from "react";

/** Inline text elements. `span` unless the meaning is stronger. */
export type TextTag = "span" | "strong" | "em" | "mark" | "small" | "code" | "b" | "i" | "sup" | "sub" | "kbd";

export type TextProps<E extends TextTag = "span"> = {
  as?: E;
} & Omit<ComponentPropsWithRef<E>, "as">;

export type ParagraphProps = ComponentPropsWithRef<"p">;

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

export type HeadingProps = {
  /** 1 to 6: the heading's place in the page outline, not its size (size is the caller's class). */
  level: HeadingLevel;
} & ComponentPropsWithRef<"h1">;

export type LineBreakProps = ComponentPropsWithRef<"br">;

export type PreformattedProps = ComponentPropsWithRef<"pre">;
