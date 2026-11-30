"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Button } from "@ui/components/button";
import { ArrowLeftIcon, ArrowRightIcon } from "@ui/icons";
import { Heading, Paragraph } from "@ui/components/text";
import Link from "next/link";
import { Card, CardHeader, CardContent, CardTitle } from "@ui/components/card";

export const Box2 = styled(Box)`
  width: 100%;
  @media (width >= 40rem) {
    max-width: 40rem;
  }
  @media (width >= 48rem) {
    max-width: 48rem;
  }
  @media (width >= 64rem) {
    max-width: 64rem;
  }
  @media (width >= 80rem) {
    max-width: 80rem;
  }
  @media (width >= 96rem) {
    max-width: 96rem;
  }
  margin-inline: auto;
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(1.5rem * var(--tw-space-y-reverse));
    margin-block-end: calc(1.5rem * calc(1 - var(--tw-space-y-reverse)));
  }
  @media (width >= 48rem) {
    :where(& > :not(:last-child)) {
      --tw-space-y-reverse: 0;
      margin-block-start: calc(2rem * var(--tw-space-y-reverse));
      margin-block-end: calc(2rem * calc(1 - var(--tw-space-y-reverse)));
    }
  }
`;

export const Box3 = styled(Box)`
  margin-bottom: 0.5rem;
  @media (width < 48rem) {
    display: none;
  }
`;

export const AppAdminButton1 = styled(Button)`
  margin-left: -0.5rem;
  width: fit-content;
  color: var(--muted-foreground);
  &:hover {
    @media (hover: hover) {
      color: var(--foreground);
    }
  }
  @media (width < 48rem) {
    display: none;
  }
`;

export const StyledArrowLeftIcon = styled(ArrowLeftIcon)`
  margin-right: 0.5rem;
`;

export const Box4 = styled(Box)`
  @media (width < 48rem) {
    display: none;
  }
`;

export const Heading2 = styled(Heading)`
  font-size: 1.5rem;
  line-height: var(--tw-leading, calc(2 / 1.5));
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--foreground);
`;

export const Paragraph2 = styled(Paragraph)`
  margin-top: 0.25rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--muted-foreground);
`;

export const StyledLink = styled(Link)`
  --tw-font-weight: 500;
  font-weight: 500;
  &:hover {
    @media (hover: hover) {
      text-decoration-line: underline;
    }
  }
`;

/** One line of the desktop "Needs attention" list. */
export const AttentionItem = styled(Box)`
  padding-block: 0.125rem;
`;

export const Grid = styled(Box)`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
  @media (width < 48rem) {
    display: none;
  }
  @media (width >= 40rem) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  @media (width >= 48rem) {
    gap: 1.5rem;
  }
  @media (width >= 64rem) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  @media (width >= 80rem) {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
`;

export const StyledLink2 = styled(Link)`
  display: block;
  height: 100%;
`;

export const AppAdminCard1 = styled(Card)`
  height: 100%;
  transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  &:is(:where(.group):focus-visible *) {
    border-color: var(--input);
  }
  &:hover {
    @media (hover: hover) {
      border-color: var(--input);
    }
  }
`;

export const Row = styled(CardHeader)`
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(0rem * var(--tw-space-y-reverse));
    margin-block-end: calc(0rem * calc(1 - var(--tw-space-y-reverse)));
  }
  padding: 0.75rem;
  padding-bottom: 0.5rem;
  @media (width >= 48rem) {
    padding: 1.25rem;
  }
  @media (width >= 48rem) {
    padding-bottom: 0.5rem;
  }
`;

export const StyledArrowRightIcon = styled(ArrowRightIcon)`
  color: var(--muted-foreground);
  transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  &:is(:where(.group):hover *) {
    @media (hover: hover) {
      color: var(--foreground);
    }
  }
`;

export const StyledCardContent = styled(CardContent)`
  padding: 0.75rem;
  padding-top: 0.5rem;
  @media (width >= 48rem) {
    padding: 1.25rem;
  }
  @media (width >= 48rem) {
    padding-top: 0.75rem;
  }
`;

export const StyledCardTitle = styled(CardTitle)`
  margin-bottom: 0.25rem;
  font-size: 1rem;
  line-height: var(--tw-leading, calc(1.5 / 1));
  --tw-leading: 1.375;
  line-height: 1.375;
  --tw-font-weight: 600;
  font-weight: 600;
  --tw-tracking: 0em;
  letter-spacing: 0em;
  color: var(--foreground);
`;

export const Paragraph3 = styled(Paragraph)`
  display: none;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--muted-foreground);
  @media (width >= 40rem) {
    display: block;
  }
`;

export const AppAdminCard2 = styled(Card)`
  height: 100%;
  cursor: not-allowed;
  --tw-border-style: dashed;
  border-style: dashed;
  opacity: 60%;
`;

export const StyledCardTitle2 = styled(CardTitle)`
  margin-bottom: 0.25rem;
  font-size: 1rem;
  line-height: var(--tw-leading, calc(1.5 / 1));
  --tw-leading: 1.375;
  line-height: 1.375;
  --tw-font-weight: 600;
  font-weight: 600;
  --tw-tracking: 0em;
  letter-spacing: 0em;
  color: var(--muted-foreground);
`;

export const HoverIcon = styled.svg`
  color: var(--muted-foreground);
  transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 150ms;
  &:is(:where(.group):hover *) {
    @media (hover: hover) {
      color: var(--primary);
    }
  }
`;

export const MutedIcon = styled.svg`
  color: var(--muted-foreground);
`;
