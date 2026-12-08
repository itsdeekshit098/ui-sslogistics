"use client";

import { forwardRef } from "react";
import { ActionSlot, Footer, Head, ListCard, Meta, Section, Spacer, Title } from "./sectionCard.styles";
import type { SectionCardProps } from "./sectionCard.types";

/**
 * A section of a phone screen: a 17/600 heading with an optional count and
 * action, then its content. `inset` puts both in one white card (Home's
 * "Today", a form section); `list` keeps the heading on the page and puts a
 * card of rows under it.
 */
export const SectionCard = forwardRef<HTMLElement, SectionCardProps>(function SectionCard(
  { title, meta, action, variant = "inset", titleSize = "section", headingLevel = 2, footer, children, testId, ...props },
  ref,
) {
  const head =
    title != null || action != null ? (
      <Head>
        {title != null && <Title as={`h${headingLevel}`} $size={titleSize}>{title}</Title>}
        {meta != null && <Meta>{meta}</Meta>}
        <Spacer />
        {action != null && <ActionSlot>{action}</ActionSlot>}
      </Head>
    ) : null;

  return (
    <Section ref={ref} data-ui="section-card" data-testid={testId} $variant={variant} {...props}>
      {head}
      {variant === "list" ? (
        <ListCard>
          {children}
          {footer && <Footer>{footer}</Footer>}
        </ListCard>
      ) : (
        <>
          {children}
          {footer && <Footer>{footer}</Footer>}
        </>
      )}
    </Section>
  );
});
