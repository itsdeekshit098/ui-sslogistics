"use client";

import { forwardRef } from "react";
import {
  Actions,
  Brand,
  BrandMark,
  BrandName,
  BrandSub,
  BrandText,
  Eyebrow,
  Heading,
  Root,
  Title,
  Top,
} from "./heroHeader.styles";
import type { HeroBrandProps, HeroHeaderProps } from "./heroHeader.types";

export { HeroOverlap } from "./heroHeader.styles";

/**
 * The navy head of Home: a top row with the brand and round buttons, a quiet
 * line, a big greeting, and a slot under it (the search field). It runs edge
 * to edge and under the clock. With `overlap`, wrap the next card in
 * `HeroOverlap` and it rises into the navy.
 */
export const HeroHeader = forwardRef<HTMLElement, HeroHeaderProps>(function HeroHeader(
  { brand, actions, eyebrow, title, children, overlap = false, testId, ...props },
  ref,
) {
  return (
    <Root ref={ref} data-ui="hero-header" data-testid={testId} $overlap={overlap} {...props}>
      {(brand != null || actions != null) && (
        <Top>
          {brand}
          {actions != null && <Actions>{actions}</Actions>}
        </Top>
      )}
      {(eyebrow != null || title != null) && (
        <Heading>
          {eyebrow != null && <Eyebrow>{eyebrow}</Eyebrow>}
          {title != null && <Title>{title}</Title>}
        </Heading>
      )}
      {children}
    </Root>
  );
});

/** The logo, the company name and a line under it, at the left of a hero's top row. */
export function HeroBrand({ mark, name, subtitle, ...props }: HeroBrandProps) {
  return (
    <Brand data-ui="hero-brand" {...props}>
      {mark != null && <BrandMark aria-hidden="true">{mark}</BrandMark>}
      <BrandText>
        <BrandName>{name}</BrandName>
        {subtitle != null && <BrandSub>{subtitle}</BrandSub>}
      </BrandText>
    </Brand>
  );
}
