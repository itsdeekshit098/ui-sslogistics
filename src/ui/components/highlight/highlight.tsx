import { Mark } from "./highlight.styles";
import type { HighlightProps } from "./highlight.types";
import { getHighlightSegments } from "./highlight.utils";

/** Text with the part a search matched marked: `<Highlight text="KA 01 AB 1234" query="ka01" />`. */
export function Highlight({ text, query, ...props }: HighlightProps) {
  return (
    <span data-ui="highlight" {...props}>
      {getHighlightSegments(text, query).map((segment, index) =>
        segment.highlighted ? <Mark key={index}>{segment.text}</Mark> : segment.text,
      )}
    </span>
  );
}
