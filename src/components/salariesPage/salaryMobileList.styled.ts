"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Paragraph, Text } from "@ui/components/text";
import { Money } from "@ui/components/money";
import { List, ListItem } from "@ui/components/list";
import { ButtonBase } from "@ui/components/buttonBase";
import { ChevronRightIcon } from "@ui/icons";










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
  overflow: hidden;
  border-radius: var(--m-radius-control);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
  background-color: var(--card);
`;

export const Row = styled(ListItem)`
  display: flex;
  align-items: center;
`;

export const Row2 = styled(ButtonBase)`
  display: flex;
  min-width: 0rem;
  flex: 1;
  align-items: center;
  gap: 0.75rem;
  padding-inline: 0.875rem;
  padding-block: 0.75rem;
  text-align: left;
  &:active {
    background-color: var(--muted);
    @supports (color: color-mix(in lab, red, red)) {
      background-color: color-mix(in oklab, var(--muted) 60%, transparent);
    }
  }
`;

export const Box5 = styled(Box)`
  min-width: 0rem;
  flex: 1;
`;

export const Paragraph3 = styled(Paragraph)`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--foreground);
`;

export const Paragraph4 = styled(Paragraph)`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const Row3 = styled(Paragraph)`
  margin-top: 0.125rem;
  display: flex;
  flex-wrap: wrap;
  column-gap: 0.5rem;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const Text3 = styled(Text)`
  white-space: nowrap;
`;

export const Row4 = styled(ButtonBase)`
  display: flex;
  height: 2.25rem;
  width: 2.25rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius);
  color: var(--muted-foreground);
  &:active {
    background-color: var(--muted);
    @supports (color: color-mix(in lab, red, red)) {
      background-color: color-mix(in oklab, var(--muted) 60%, transparent);
    }
  }
  &:disabled {
    opacity: 30%;
  }
`;

export const Row5 = styled(ButtonBase)`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 0.5rem;
  padding-block: 0.75rem;
  padding-right: 0.875rem;
  padding-left: 0.25rem;
  text-align: left;
  &:active {
    background-color: var(--muted);
    @supports (color: color-mix(in lab, red, red)) {
      background-color: color-mix(in oklab, var(--muted) 60%, transparent);
    }
  }
`;

export const Box6 = styled(Box)`
  flex-shrink: 0;
  text-align: right;
`;

export const StyledMoney2 = styled(Money)`
  display: block;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 600;
  font-weight: 600;
`;

export const Text4 = styled(Text)`
  display: block;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--success);
`;

export const Text5 = styled(Text)`
  display: block;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
  --tw-numeric-spacing: tabular-nums;
  font-variant-numeric: var(--tw-ordinal,) var(--tw-slashed-zero,) var(--tw-numeric-figure,) var(--tw-numeric-spacing,) var(--tw-numeric-fraction,);
`;

export const Text6 = styled(Text)`
  flex-shrink: 0;
  font-size: 0.8125rem;
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--primary);
`;

export const StyledChevronRightIcon = styled(ChevronRightIcon)`
  flex-shrink: 0;
  color: var(--muted-foreground);
`;
