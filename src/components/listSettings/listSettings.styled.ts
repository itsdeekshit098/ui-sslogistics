"use client";

import styled, { css } from "styled-components";
import { CardTitle, CardContent } from "@ui/components/card";
import { Box } from "@ui/components/box";
import { List, ListItem } from "@ui/components/list";
import { Text } from "@ui/components/text";
import { Button } from "@ui/components/button";

export const Row = styled(CardTitle)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1.125rem;
  line-height: var(--tw-leading, calc(1.75 / 1.125));
  @media (width >= 40rem) {
    font-size: 1.5rem;
    line-height: var(--tw-leading, calc(2 / 1.5));
  }
`;

export const StyledCardContent = styled(CardContent)`
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(1rem * var(--tw-space-y-reverse));
    margin-block-end: calc(1rem * calc(1 - var(--tw-space-y-reverse)));
  }
`;

export const Box2 = styled(Box)`
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(1rem * var(--tw-space-y-reverse));
    margin-block-end: calc(1rem * calc(1 - var(--tw-space-y-reverse)));
  }
`;

export const Row2 = styled(Box)`
  display: flex;
  gap: 0.5rem;
`;

export const Box3 = styled(Box)`
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--destructive);
  @supports (color: color-mix(in lab, red, red)) {
    border-color: color-mix(in oklab, var(--destructive) 20%, transparent);
  }
  background-color: var(--destructive);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--destructive) 10%, transparent);
  }
  padding: 0.75rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--destructive);
`;

export const Box4 = styled(Box)`
  padding-block: 1.5rem;
  text-align: center;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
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
`;

export const Row3 = styled(ListItem)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding-inline: 1rem;
  padding-block: 0.75rem;
`;

export const Row4 = styled(Box)`
  display: flex;
  min-width: 0rem;
  align-items: center;
  gap: 0.5rem;
`;

export const Text2 = styled(Text)<{ $optionIsActive?: boolean }>`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  ${(p) => (p.$optionIsActive) && css`
    --tw-font-weight: 500;
    font-weight: 500;
    color: var(--foreground);
  `}
  ${(p) => (!p.$optionIsActive) && css`
    color: var(--muted-foreground);
    text-decoration-line: line-through;
  `}
  /* A phone shows the whole name on as many lines as it needs, never "…". */
  @media (width < 48rem) {
    white-space: normal;
    overflow-wrap: anywhere;
  }
`;

export const Row5 = styled(Box)`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 0.5rem;
`;

export const StyledButton = styled(Button)`
  color: var(--destructive);
  &:hover {
    @media (hover: hover) {
      background-color: var(--destructive);
      @supports (color: color-mix(in lab, red, red)) {
        background-color: color-mix(in oklab, var(--destructive) 10%, transparent);
      }
    }
  }
`;


export const LoadingRows = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding-block: 0.75rem;
`;
