import type { ElementType, ReactNode } from "react";
import type { Tone } from "../../styles/tone";
import { NameAnchor, NameButton, Root, Sub, Top } from "./twoLine.styles";

/** A number plate (its spaces do not break) or a phone number stays on one line even where long words may split. */
const isWhole = (text: ReactNode) =>
  typeof text === "string" && text.length < 16 && (text.includes("\u00a0") || /^\+?[\d ]+$/.test(text));

export interface TwoLineProps {
  top: ReactNode;
  sub?: ReactNode;
  align?: "left" | "right";
  /** Makes the first line semibold. */
  strong?: boolean;
  /** Colours the first line. */
  tone?: Tone;
  /** Colours the second line. */
  subTone?: Tone;
}

/** A table cell of two lines: what it is, then a quieter detail. */
export function TwoLine({ top, sub, align = "left", strong = false, tone, subTone }: TwoLineProps) {
  return (
    <Root data-ui="two-line" $align={align}>
      <Top $whole={isWhole(top)} $strong={strong} $tone={tone}>
        {top}
      </Top>
      {sub != null && sub !== "" && <Sub $whole={isWhole(sub)} $tone={subTone}>{sub}</Sub>}
    </Root>
  );
}

export interface NameLinkProps {
  children: ReactNode;
  /** Opens a page; with `as`, through the app's own link. */
  href?: string;
  linkAs?: ElementType;
  /** Opens something over the page. */
  onClick?: () => void;
  /** With `onClick` only: what it opens is not ready yet. */
  disabled?: boolean;
  "data-testid"?: string;
}

/** A record's name in a table, underlined: it opens the record. */
export function NameLink({ children, href, linkAs, onClick, disabled, ...rest }: NameLinkProps) {
  if (href) {
    return (
      <NameAnchor $whole={isWhole(children)} as={linkAs} href={href} {...rest}>
        {children}
      </NameAnchor>
    );
  }
  return (
    <NameButton $whole={isWhole(children)} type="button" onClick={onClick} disabled={disabled} {...rest}>
      {children}
    </NameButton>
  );
}
