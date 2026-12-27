"use client";

import { desktop } from "@ui/tokens/tokens";
import { FormField } from "@ui/components/formField";
import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import { ButtonBase } from "@ui/components/buttonBase";
import { Text, Paragraph } from "@ui/components/text";
import { List, ListItem } from "@ui/components/list";
import { ModalContent } from "@ui/components/modal";

export const Stack = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

export const Stack2 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

export const Grid = styled(Box)`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.5rem;
`;

export const Stack3 = styled(ButtonBase)<{ $active?: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.125rem;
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
  padding-block: 0.625rem;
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
  @media (max-width: 639.98px) {
    padding: 0.75rem;
    border-radius: var(--m-radius-control);
    border-width: ${(p) => (p.$active ? "2px" : "1px")};
  }
`;

export const Text2 = styled(Text)`
  font-size: 1.125rem;
  line-height: var(--tw-leading, calc(1.75 / 1.125));
  --tw-font-weight: 600;
  font-weight: 600;
  --tw-numeric-spacing: tabular-nums;
  font-variant-numeric: var(--tw-ordinal,) var(--tw-slashed-zero,) var(--tw-numeric-figure,) var(--tw-numeric-spacing,) var(--tw-numeric-fraction,);
`;

export const Text3 = styled(Text)`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  --tw-font-weight: 600;
  font-weight: 600;
`;

export const Stack4 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
`;

export const Paragraph2 = styled(Paragraph)`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const Paragraph3 = styled(Paragraph)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--destructive);
`;

export const Row = styled(Box)`
  display: flex;
  justify-content: center;
  padding-block: 0.5rem;
`;

export const Text4 = styled(Text)`
  font-size: 0.6875rem;
  --tw-font-weight: 600;
  font-weight: 600;
  --tw-tracking: 0.05em;
  letter-spacing: 0.05em;
  color: var(--muted-foreground);
  text-transform: uppercase;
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

export const Row2 = styled(ListItem)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding-inline: 0.75rem;
  padding-block: 0.5rem;
`;

export const Text5 = styled(Text)`
  color: var(--muted-foreground);
`;

export const Text6 = styled(Text)`
  --tw-font-weight: 500;
  font-weight: 500;
`;

export const Stack5 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--warning);
  @supports (color: color-mix(in lab, red, red)) {
    border-color: color-mix(in oklab, var(--warning) 40%, transparent);
  }
  background-color: var(--warning-subtle);
  padding-inline: 0.75rem;
  padding-block: 0.625rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--warning-subtle-foreground);
`;

export const Paragraph4 = styled(Paragraph)`
  --tw-font-weight: 600;
  font-weight: 600;
`;

export const Paragraph5 = styled(Paragraph)`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
`;

export const Row3 = styled(Box)`
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
`;

export const StyledModalContent = styled(ModalContent)`
  max-width: 30rem;
`;

export const FieldStack4 = styled(FormField)`
  gap: 0.375rem;
`;

/* Phones (the sheet look, under 640px): left-aligned choice cards and pill buttons. */
export const PhoneOption = styled(Box)`
  display: flex;
  width: 100%;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.125rem;
  text-align: left;
`;

export const PhoneOptionTitle = styled(Text)`
  font-size: var(--m-text-row);
  line-height: var(--m-leading-row);
  font-weight: 700;
  color: var(--foreground);
`;

export const PhoneOptionSub = styled(Text)`
  font-size: var(--m-text-caption);
  line-height: var(--m-leading-caption);
  color: var(--muted-foreground);
`;

export const PhoneButtons = styled(Row3)`
  @media (max-width: 639.98px) {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr);
    order: 10;
    & > button {
      height: var(--m-btn-main);
      border-radius: var(--m-radius-pill);
      font-size: var(--m-text-row);
    }
    & > button[data-variant="ghost"] {
      background-color: var(--card);
    }
    & > :only-child {
      grid-column: 1 / -1;
    }
  }
`;

/** From 768px: one of the three choices, the picked one ringed in blue. */
export const WideOption = styled(ButtonBase)<{ $on: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.125rem;
  padding: 0.75rem;
  border: 1px solid ${(p) => (p.$on ? desktop.selectedRing : desktop.lineStrong)};
  border-radius: ${desktop.radiusBox};
  background-color: ${(p) => (p.$on ? desktop.selected : desktop.field)};
  color: ${(p) => (p.$on ? desktop.selectedForeground : "inherit")};
  font-size: 0.875rem;
  text-align: left;
`;
