"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import Link from "next/link";
import { Heading, Paragraph, Text } from "@ui/components/text";
import { List } from "@ui/components/list";
import { Anchor } from "@ui/components/anchor";

export const Box2 = styled(Box)`
  height: 100%;
  overflow-y: auto;
  background-color: var(--muted);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--muted) 50%, transparent);
  }
`;

export const Box3 = styled(Box)`
  margin-inline: auto;
  max-width: 48rem;
  padding-inline: 1rem;
  padding-block: 3rem;
  @media (width >= 48rem) {
    padding-block: 4rem;
  }
`;

export const StyledLink = styled(Link)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--muted-foreground);
  transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  &:hover {
    @media (hover: hover) {
      color: var(--foreground);
    }
  }
`;

export const Box4 = styled(Box)`
  margin-top: 1.5rem;
  border-radius: var(--modal-radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
  background-color: var(--card);
  padding: 2rem;
  --tw-shadow: var(--card-shadow);
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  @media (width >= 48rem) {
    padding: 2.5rem;
  }
`;

export const Heading2 = styled(Heading)`
  font-size: 1.5rem;
  line-height: var(--tw-leading, calc(2 / 1.5));
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--foreground);
  @media (width >= 48rem) {
    font-size: 1.875rem;
    line-height: var(--tw-leading, calc(2.25 / 1.875));
  }
`;

export const Paragraph2 = styled(Paragraph)`
  margin-top: 0.5rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--muted-foreground);
`;

export const Box5 = styled(Box)`
  margin-top: 2rem;
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(2rem * var(--tw-space-y-reverse));
    margin-block-end: calc(2rem * calc(1 - var(--tw-space-y-reverse)));
  }
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-leading: 1.625;
  line-height: 1.625;
  color: var(--foreground);
`;

export const Heading3 = styled(Heading)`
  margin-bottom: 0.5rem;
  font-size: 1rem;
  line-height: var(--tw-leading, calc(1.5 / 1));
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--foreground);
`;

export const StyledList = styled(List)`
  list-style-type: disc;
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(0.5rem * var(--tw-space-y-reverse));
    margin-block-end: calc(0.5rem * calc(1 - var(--tw-space-y-reverse)));
  }
  padding-left: 1.25rem;
`;

export const Text2 = styled(Text)`
  --tw-font-weight: 500;
  font-weight: 500;
`;

export const Paragraph3 = styled(Paragraph)`
  margin-top: 0.75rem;
`;

export const StyledAnchor = styled(Anchor)`
  color: var(--primary);
  text-decoration-line: underline;
  text-underline-offset: 2px;
`;
