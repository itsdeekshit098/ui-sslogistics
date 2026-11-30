import { createElement } from "react";
import type {
  HeadingProps,
  LineBreakProps,
  ParagraphProps,
  PreformattedProps,
  TextProps,
  TextTag,
} from "./text.types";

/** Inline text with no look of its own; style it with `className`. */
export function Text<E extends TextTag = "span">({ as, ...props }: TextProps<E>) {
  return createElement(as ?? "span", { "data-ui": "text", ...props } as Record<string, unknown>);
}

export function Paragraph(props: ParagraphProps) {
  return <p data-ui="paragraph" {...props} />;
}

export function Heading({ level, ...props }: HeadingProps) {
  return createElement(`h${level}`, { "data-ui": "heading", ...props });
}

export function LineBreak(props: LineBreakProps) {
  return <br data-ui="line-break" {...props} />;
}

export function Preformatted(props: PreformattedProps) {
  return <pre data-ui="preformatted" {...props} />;
}
