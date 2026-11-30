import { Dot, Root } from "./statusDot.styles";
import type { StatusDotProps } from "./statusDot.types";

/** A coloured dot with a word: "Active", "Overdue", "Closed". The word carries the meaning; the colour backs it up. */
export function StatusDot({ tone = "neutral", children, ...props }: StatusDotProps) {
  return (
    <Root data-ui="status-dot" {...props}>
      <Dot $tone={tone} aria-hidden="true" />
      {children}
    </Root>
  );
}
