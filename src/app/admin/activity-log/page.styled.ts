"use client";

import styled, { css, type RuleSet } from "styled-components";
import { Box } from "@ui/components/box";
import { Button } from "@ui/components/button";
import { Heading, Paragraph, Text } from "@ui/components/text";
import { Badge } from "@ui/components/badge";
import { ActivityIcon, RefreshCwIcon, Trash2Icon, ArrowLeftIcon, AlertTriangleIcon } from "@ui/icons";
import { Card, CardHeader, CardTitle, CardContent } from "@ui/components/card";
import { SelectTrigger } from "@ui/components/select";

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

export const AppAdminActivityLogButton1 = styled(Button)`
  margin-bottom: 0.5rem;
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

export const Stack = styled(Box)`
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 1rem;
  @media (width >= 48rem) {
    flex-direction: row;
  }
  @media (width >= 48rem) {
    align-items: center;
  }
`;

export const Box3 = styled(Box)`
  @media (width < 48rem) {
    display: none;
  }
`;

export const Heading2 = styled(Heading)`
  font-size: 1.5rem;
  line-height: var(--tw-leading, calc(2 / 1.5));
  --tw-font-weight: 700;
  font-weight: 700;
  --tw-tracking: -0.025em;
  letter-spacing: -0.025em;
  @media (width >= 48rem) {
    font-size: 1.875rem;
    line-height: var(--tw-leading, calc(2.25 / 1.875));
  }
`;

export const Paragraph2 = styled(Paragraph)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--muted-foreground);
  @media (width >= 48rem) {
    font-size: 1rem;
    line-height: var(--tw-leading, calc(1.5 / 1));
  }
`;

export const Row = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  @media (width >= 48rem) {
    flex-wrap: wrap;
  }
  @media (width >= 48rem) {
    gap: 0.75rem;
  }
`;

export const StyledBadge = styled(Badge)`
  padding-inline: 0.75rem;
  padding-block: 0.25rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 500;
  font-weight: 500;
  white-space: nowrap;
  @media (width < 48rem) {
    margin-right: auto;
  }
  @media (width < 48rem) {
    padding-inline: 9px;
  }
  @media (width < 48rem) {
    padding-block: 0.25rem;
  }
  @media (width < 48rem) {
    font-size: 11px;
  }
`;

export const StyledActivityIcon = styled(ActivityIcon)`
  margin-right: 0.375rem;
`;

export const AppAdminActivityLogButton2 = styled(Button)`
  @media (width < 48rem) {
    height: 2.5rem;
  }
  @media (width < 48rem) {
    width: 2.5rem;
  }
  @media (width < 48rem) {
    padding-inline: 0rem;
  }
`;

export const StyledRefreshCwIcon = styled(RefreshCwIcon)<{ $refreshing?: boolean }>`
  margin-right: 0.5rem;
  ${(p) => (p.$refreshing) && css`
    animation: spin 1s linear infinite;
  `}
  @media (width < 48rem) {
    margin-right: 0rem;
  }
`;

export const Text2 = styled(Text)`
  @media (width < 48rem) {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
    border-width: 0;
  }
`;

export const AppAdminActivityLogButton3 = styled(Button)`
  color: var(--destructive);
  &:hover {
    @media (hover: hover) {
      color: var(--destructive);
    }
  }
  @media (width < 48rem) {
    height: 2.5rem;
  }
  @media (width < 48rem) {
    width: 2.5rem;
  }
  @media (width < 48rem) {
    padding-inline: 0rem;
  }
`;

export const StyledTrash2Icon = styled(Trash2Icon)`
  margin-right: 0.5rem;
  @media (width < 48rem) {
    margin-right: 0rem;
  }
`;

export const AppAdminActivityLogCard1 = styled(Card)`
  display: flex;
  flex-direction: column;
  overflow: hidden;
  --tw-shadow: var(--shadow-sm);
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  @media (width < 48rem) {
    --tw-shadow: var(--m-card-shadow);
    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  }
`;

export const StyledCardHeader = styled(CardHeader)`
  flex-shrink: 0;
  padding: 1rem;
  padding-bottom: 0.5rem;
  @media (width >= 40rem) {
    padding: 1.5rem;
  }
  @media (width >= 48rem) {
    padding: 1.5rem;
  }
  @media (width >= 48rem) {
    padding-bottom: 0.75rem;
  }
`;

export const StyledCardTitle = styled(CardTitle)`
  font-size: 1.125rem;
  line-height: var(--tw-leading, calc(1.75 / 1.125));
  @media (width >= 48rem) {
    font-size: 1.25rem;
    line-height: var(--tw-leading, calc(1.75 / 1.25));
  }
`;

export const Stack2 = styled(CardContent)`
  display: flex;
  flex-direction: column;
  padding: 0rem;
  @media (width >= 40rem) {
    padding: 1.5rem;
  }
  @media (width >= 40rem) {
    padding-top: 0rem;
  }
`;

export const Box4 = styled(Box)`
  max-height: calc(100vh - 300px);
  min-height: 300px;
  overflow-y: auto;
  padding: 1rem;
  padding-top: 0rem;
  --tw-duration: 200ms;
  transition-duration: 200ms;
  animation-name: ss-enter;
  animation-duration: 150ms;
  animation-fill-mode: both;
  --tw-enter-opacity: 0;
  @media (width < 48rem) {
    max-height: none;
  }
  @media (width < 48rem) {
    min-height: 0rem;
  }
  @media (width < 48rem) {
    overflow: visible;
  }
  @media (width >= 48rem) {
    padding: 1.5rem;
  }
  @media (width >= 48rem) {
    padding-top: 0rem;
  }
`;

export const Box5 = styled(Box)`
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(0.25rem * var(--tw-space-y-reverse));
    margin-block-end: calc(0.25rem * calc(1 - var(--tw-space-y-reverse)));
  }
`;

export const Row2 = styled(Box)`
  display: flex;
  gap: 0.75rem;
  border-radius: var(--radius);
  padding: 0.75rem;
  transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  &:hover {
    @media (hover: hover) {
      background-color: var(--muted);
      @supports (color: color-mix(in lab, red, red)) {
        background-color: color-mix(in oklab, var(--muted) 50%, transparent);
      }
    }
  }
`;

export const Box6 = styled(Box)`
  min-width: 0rem;
  flex: 1;
`;

export const Stack3 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  @media (width >= 40rem) {
    flex-direction: row;
  }
  @media (width >= 40rem) {
    align-items: center;
  }
  @media (width >= 40rem) {
    gap: 0.5rem;
  }
`;

export const Text3 = styled(Text)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--foreground);
`;

export const Row3 = styled(Box)`
  margin-top: 0.25rem;
  display: flex;
  width: 100%;
  flex-wrap: wrap;
  column-gap: 0.75rem;
  row-gap: 0.25rem;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const Row4 = styled(Text)`
  display: inline-flex;
  max-width: 100%;
  align-items: baseline;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding-right: 0.25rem;
`;

export const Text4 = styled(Text)`
  flex-shrink: 0;
`;

export const Text5 = styled(Text)`
  margin-left: 0.25rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--foreground);
  @supports (color: color-mix(in lab, red, red)) {
    color: color-mix(in oklab, var(--foreground) 70%, transparent);
  }
`;

export const Row5 = styled(Box)`
  margin-top: 0.375rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
  @supports (color: color-mix(in lab, red, red)) {
    color: color-mix(in oklab, var(--muted-foreground) 70%, transparent);
  }
`;

export const Row6 = styled(Text)`
  display: flex;
  align-items: center;
  gap: 0.25rem;
`;

export const Box7 = styled(Box)`
  position: relative;
  z-index: 20;
  flex-shrink: 0;
  border-top-style: var(--tw-border-style);
  border-top-width: 1px;
  border-color: var(--border);
  background-color: var(--background);
  padding-inline: 1rem;
  padding-block: 0.5rem;
  --tw-shadow: 0 -4px 6px -4px var(--tw-shadow-color, rgba(0,0,0,0.05));
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
`;

export const Stack4 = styled(Box)`
  display: flex;
  width: 100%;
  flex-direction: column;
  gap: 1rem;
`;

export const Stack5 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
`;

export const StyledSelectTrigger = styled(SelectTrigger)`
  width: 100%;
`;

export const Paragraph3 = styled(Paragraph)`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const Box8 = styled(Box)`
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
  background-color: var(--muted);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--muted) 40%, transparent);
  }
  padding-inline: 0.75rem;
  padding-block: 0.5rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
`;

export const Text6 = styled(Text)`
  color: var(--muted-foreground);
`;

export const Text7 = styled(Text)`
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--destructive);
`;

export const ActionTile = styled(Box)<{ $tone: RuleSet<object> }>`
  display: flex;
  height: 2.5rem;
  width: 2.5rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius);
  ${(p) => p.$tone}
`;

export const ToneIcon = styled.svg<{ $tone: RuleSet<object> }>`
  ${(p) => p.$tone}
`;

export const ActionLabel = styled(Text)<{ $tone: RuleSet<object> }>`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 600;
  font-weight: 600;
  ${(p) => p.$tone}
`;

export const StyledArrowLeftIcon = styled(ArrowLeftIcon)`
  margin-right: 0.5rem;
`;

export const StyledAlertTriangleIcon = styled(AlertTriangleIcon)`
  color: var(--destructive);
`;
