"use client";

import styled, { css } from "styled-components";
import { Heading, Paragraph, Text } from "@ui/components/text";
import { Box } from "@ui/components/box";
import { Money } from "@ui/components/money";
import { Badge } from "@ui/components/badge";
import { AlertTriangleIcon } from "@ui/icons";
import { Disclosure, DisclosureSummary } from "@ui/components/disclosure";
import { Button } from "@ui/components/button";
import { ButtonBase } from "@ui/components/buttonBase";
import { List, ListItem } from "@ui/components/list";
import { ModalContent } from "@ui/components/modal";

export const Heading2 = styled(Heading)`
  font-size: 0.6875rem;
  --tw-font-weight: 600;
  font-weight: 600;
  --tw-tracking: 0.05em;
  letter-spacing: 0.05em;
  color: var(--muted-foreground);
  text-transform: uppercase;
`;

export const Paragraph2 = styled(Paragraph)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--destructive);
`;

export const Stack = styled(Box)`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  padding-block: 2rem;
  text-align: center;
`;

export const Row = styled(Box)`
  display: flex;
  align-items: center;
  justify-content: center;
  padding-block: 3rem;
`;

export const Stack2 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
`;

export const Box2 = styled(Box)`
  border-bottom-style: var(--tw-border-style);
  border-bottom-width: 1px;
  border-color: var(--border);
  --tw-gradient-position: to bottom in oklab;
  background-image: linear-gradient(var(--tw-gradient-stops));
  --tw-gradient-from: var(--primary);
  @supports (color: color-mix(in lab, red, red)) {
    --tw-gradient-from: color-mix(in oklab, var(--primary) 6%, transparent);
  }
  --tw-gradient-stops: var(--tw-gradient-via-stops, var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position));
  --tw-gradient-to: transparent;
  --tw-gradient-stops: var(--tw-gradient-via-stops, var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position));
  padding-inline: 1.5rem;
  padding-top: 0.25rem;
  padding-bottom: 1.25rem;
`;

export const Paragraph3 = styled(Paragraph)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--muted-foreground);
`;

export const Paragraph4 = styled(Paragraph)`
  margin-top: 0.5rem;
  font-size: 0.6875rem;
  --tw-font-weight: 600;
  font-weight: 600;
  --tw-tracking: 0.05em;
  letter-spacing: 0.05em;
  color: var(--muted-foreground);
  text-transform: uppercase;
`;

export const Row2 = styled(Box)`
  margin-top: 0.25rem;
  display: flex;
  align-items: baseline;
  gap: 0.75rem;
`;

export const StyledMoney = styled(Money)`
  font-size: 2.25rem;
  --tw-leading: 1;
  line-height: 1;
  --tw-font-weight: 600;
  font-weight: 600;
  --tw-tracking: -0.025em;
  letter-spacing: -0.025em;
`;

export const Text2 = styled(Text)`
  font-size: 1.5rem;
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--muted-foreground);
`;

export const StyledBadge = styled(Badge)`
  margin-bottom: 0.25rem;
`;

export const Row3 = styled(Paragraph)`
  margin-top: 0.5rem;
  display: flex;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--warning-subtle-foreground);
`;

export const StyledAlertTriangleIcon = styled(AlertTriangleIcon)`
  flex-shrink: 0;
`;

export const StyledMoney2 = styled(Money)`
  --tw-font-weight: 500;
  font-weight: 500;
`;

export const Row4 = styled(Box)`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  padding-block: 0.375rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
`;

export const Text3 = styled(Text)`
  color: var(--muted-foreground);
`;

export const Text4 = styled(Text)`
  flex-shrink: 0;
`;

export const StyledDisclosure = styled(Disclosure)`
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
`;

export const Row5 = styled(DisclosureSummary)`
  display: flex;
  cursor: pointer;
  list-style-type: none;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding-inline: 1rem;
  padding-block: 0.625rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--muted-foreground);
  &::-webkit-details-marker {
    display: none;
  }
`;

export const Text5 = styled(Text)`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
  transition-property: transform, translate, scale, rotate;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  &:is(:where(.group):is([open], :popover-open, :open) *) {
    rotate: 180deg;
  }
`;

export const Box3 = styled(Box)`
  border-top-style: var(--tw-border-style);
  border-top-width: 1px;
  border-color: var(--border);
  padding-inline: 1rem;
  padding-block: 0.25rem;
`;

export const Text6 = styled(Text)`
  display: block;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
`;

export const Text7 = styled(Text)`
  color: var(--warning-subtle-foreground);
`;

export const Text8 = styled(Text)`
  display: block;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  opacity: 80%;
`;

export const StyledMoney3 = styled(Money)`
  color: var(--warning-subtle-foreground);
`;

export const Paragraph5 = styled(Paragraph)`
  border-top-style: var(--tw-border-style);
  border-top-width: 1px;
  border-color: var(--border);
  padding-inline: 1rem;
  padding-block: 0.5rem;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const Text9 = styled(Text)`
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--warning-subtle-foreground);
`;

export const Row6 = styled(Box)`
  display: flex;
  justify-content: flex-end;
`;

export const Row7 = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

export const Text10 = styled(Text)`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const StyledButton = styled(Button)`
  color: var(--destructive);
`;

export const StyledButton2 = styled(Button)`
  color: var(--muted-foreground);
`;

export const Box4 = styled(Box)`
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(0.5rem * var(--tw-space-y-reverse));
    margin-block-end: calc(0.5rem * calc(1 - var(--tw-space-y-reverse)));
  }
`;

export const Box5 = styled(Box)<{ $settlementCarryForward?: boolean }>`
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  ${(p) => (!p.$settlementCarryForward) && css`
    border-color: var(--border);
  `}
  ${(p) => (p.$settlementCarryForward) && css`
    border-color: var(--warning);
    @supports (color: color-mix(in lab, red, red)) {
      border-color: color-mix(in oklab, var(--warning) 40%, transparent);
    }
  `}
  ${(p) => (!p.$settlementCarryForward) && css`
    background-color: var(--muted);
    @supports (color: color-mix(in lab, red, red)) {
      background-color: color-mix(in oklab, var(--muted) 40%, transparent);
    }
  `}
  ${(p) => (p.$settlementCarryForward) && css`
    background-color: var(--warning-subtle);
  `}
  padding-inline: 1rem;
  padding-block: 0.75rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
`;

export const Paragraph6 = styled(Paragraph)`
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--warning-subtle-foreground);
`;

export const Paragraph7 = styled(Paragraph)`
  margin-top: 0.125rem;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const Paragraph8 = styled(Paragraph)<{ $settlementCarryForward?: boolean }>`
  ${(p) => (p.$settlementCarryForward) && css`
    margin-top: 0.375rem;
    border-top-style: var(--tw-border-style);
    border-top-width: 1px;
    border-color: var(--warning);
    @supports (color: color-mix(in lab, red, red)) {
      border-color: color-mix(in oklab, var(--warning) 30%, transparent);
    }
    padding-top: 0.375rem;
  `}
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const Box6 = styled(Box)`
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(0.625rem * var(--tw-space-y-reverse));
    margin-block-end: calc(0.625rem * calc(1 - var(--tw-space-y-reverse)));
  }
`;

export const Box7 = styled(Box)`
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(0.75rem * var(--tw-space-y-reverse));
    margin-block-end: calc(0.75rem * calc(1 - var(--tw-space-y-reverse)));
  }
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
  padding: 0.75rem;
`;

export const Paragraph9 = styled(Paragraph)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--foreground);
`;

export const Paragraph10 = styled(Paragraph)<{ $gap?: boolean }>`
  border-radius: var(--radius);
  ${(p) => (!p.$gap) && css`
    background-color: var(--muted);
  `}
  ${(p) => (p.$gap) && css`
    background-color: var(--warning-subtle);
  `}
  padding-inline: 0.625rem;
  padding-block: 0.5rem;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  ${(p) => (!p.$gap) && css`
    color: var(--muted-foreground);
  `}
  ${(p) => (p.$gap) && css`
    color: var(--warning-subtle-foreground);
  `}
`;

export const Row8 = styled(Box)`
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
`;

export const StyledButton3 = styled(Button)`
  width: 100%;
`;

export const Paragraph11 = styled(Paragraph)`
  text-align: center;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const Row9 = styled(Box)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
`;

export const Stack3 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
`;

export const Grid = styled(Box)`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem;
`;

export const Pressable = styled(ButtonBase)<{ $active?: boolean }>`
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  ${(p) => (!p.$active) && css`
    border-color: var(--border);
  `}
  ${(p) => (p.$active) && css`
    border-color: var(--primary);
    background-color: var(--primary);
    @supports (color: color-mix(in lab, red, red)) {
      background-color: color-mix(in oklab, var(--primary) 10%, transparent);
    }
  `}
  padding-inline: 0.75rem;
  padding-block: 0.5rem;
  @media (width < 48rem) {
    min-height: var(--m-tap);
  }
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 600;
  font-weight: 600;
  ${(p) => (p.$active) && css`
    color: var(--foreground);
  `}
  ${(p) => (!p.$active) && css`
    color: var(--muted-foreground);
  `}
  transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  ${(p) => (!p.$active) && css`
    &:hover {
      @media (hover: hover) {
        background-color: var(--muted);
      }
    }
  `}
  &:disabled {
    opacity: 60%;
  }
`;

export const Grid2 = styled(Box)`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;

  /* Side by side, a phone has no room for the whole date ("10 Dec 2…"). */
  @media (width < 48rem) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const Paragraph12 = styled(Paragraph)`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const StyledList = styled(List)`
  :where(& > :not(:last-child)) {
    --tw-divide-y-reverse: 0;
    border-bottom-style: var(--tw-border-style);
    border-top-style: var(--tw-border-style);
    border-top-width: calc(1px * var(--tw-divide-y-reverse));
    border-bottom-width: calc(1px * calc(1 - var(--tw-divide-y-reverse)));
  }
  :where(& > :not(:last-child)) {
    border-color: var(--border);
  }
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
`;

export const Row10 = styled(ListItem)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding-inline: 0.75rem;
  padding-block: 0.5rem;
`;

export const Text11 = styled(Text)`
  --tw-font-weight: 500;
  font-weight: 500;
`;

export const Paragraph13 = styled(Paragraph)`
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
  padding-inline: 0.75rem;
  padding-block: 0.5rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
`;

export const Text12 = styled(Text)`
  --tw-font-weight: 600;
  font-weight: 600;
`;

export const Row11 = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
`;

export const Row12 = styled(Box)`
  display: flex;
  gap: 0.5rem;
`;

export const Paragraph14 = styled(Paragraph)`
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  --tw-border-style: dashed;
  border-style: dashed;
  border-color: var(--border);
  padding-inline: 0.75rem;
  padding-block: 1rem;
  text-align: center;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--muted-foreground);
`;

export const StyledList2 = styled(List)`
  :where(& > :not(:last-child)) {
    --tw-divide-y-reverse: 0;
    border-bottom-style: var(--tw-border-style);
    border-top-style: var(--tw-border-style);
    border-top-width: calc(1px * var(--tw-divide-y-reverse));
    border-bottom-width: calc(1px * calc(1 - var(--tw-divide-y-reverse)));
  }
  :where(& > :not(:last-child)) {
    border-color: var(--border);
  }
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
`;

export const Row13 = styled(ListItem)<{ $isCarryForwardDead?: boolean }>`
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  ${(p) => (p.$isCarryForwardDead) && css`
    background-color: var(--warning-subtle);
    @supports (color: color-mix(in lab, red, red)) {
      background-color: color-mix(in oklab, var(--warning-subtle) 40%, transparent);
    }
  `}
  padding-inline: 0.75rem;
  padding-block: 0.625rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
`;

export const Box8 = styled(Box)`
  min-width: 0rem;
  flex: 1;
`;

export const Row14 = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
`;

export const Text13 = styled(Text)<{ $dead?: boolean }>`
  --tw-font-weight: 500;
  font-weight: 500;
  ${(p) => (p.$dead) && css`
    color: var(--muted-foreground);
    text-decoration-line: line-through;
  `}
`;

export const Box9 = styled(Box)`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const Row15 = styled(Box)`
  display: flex;
  flex-shrink: 0;
  gap: 0.375rem;
`;

export const StyledButton4 = styled(Button)`
  flex-shrink: 0;
  color: var(--muted-foreground);
`;

export const StyledModalContent = styled(ModalContent)`
  max-width: 34rem;
  padding: 0;
`;
