import { Root } from "./iconBox.styles";
import type { IconBoxProps } from "./iconBox.types";

/**
 * A small coloured box with an icon, at the start of a line on desktop: what
 * needs doing, a notification. The words beside it say the same, so it is
 * hidden from screen readers. The phone's is `IconTile`.
 */
export function IconBox({ tone = "neutral", children, ...props }: IconBoxProps) {
  return (
    <Root data-ui="icon-box" aria-hidden="true" $tone={tone} {...props}>
      {children}
    </Root>
  );
}
