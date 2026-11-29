"use client";

import { FormField } from "@ui/components/formField";
import styled, { css, type RuleSet } from "styled-components";
import { Box } from "@ui/components/box";
import { Button } from "@ui/components/button";
import { Heading, Paragraph, Text } from "@ui/components/text";
import { Badge } from "@ui/components/badge";
import { ActivityIcon, RefreshCwIcon, Trash2Icon, ArrowLeftIcon, AlertTriangleIcon } from "@ui/icons";
import { Card } from "@ui/components/card";
import { SelectTrigger } from "@ui/components/select";
import { AccordionItem } from "@ui/components/accordion";
import { DescriptionDetails, DescriptionList, DescriptionTerm } from "@ui/components/list";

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
  gap: 1rem;
  padding: 1rem;
  @media (width >= 48rem) {
    padding: 1.5rem;
  }
  @media (width < 48rem) {
    padding: 0.75rem;
    box-shadow: var(--m-card-shadow);
  }
`;

export const Stack4 = styled(Box)`
  display: flex;
  width: 100%;
  flex-direction: column;
  gap: 1rem;
`;

export const Stack5 = styled(FormField)`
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
  height: 2rem;
  width: 2rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: 0.5rem;
  ${(p) => p.$tone}
`;

export const ToneIcon = styled.svg<{ $tone: RuleSet<object> }>`
  ${(p) => p.$tone}
`;

export const ActionLabel = styled(Text)<{ $tone: RuleSet<object> }>`
  font-size: 0.875rem;
  font-weight: 500;
  ${(p) => p.$tone}
`;

export const StyledArrowLeftIcon = styled(ArrowLeftIcon)`
  margin-right: 0.5rem;
`;

export const StyledAlertTriangleIcon = styled(AlertTriangleIcon)`
  color: var(--destructive);
`;

export const EntryItem = styled(AccordionItem)`
  & > summary {
    padding-inline: 0.75rem;
  }
`;

export const EntryTitle = styled(Text)`
  display: flex;
  flex-wrap: wrap;
  column-gap: 0.5rem;
`;

export const EntryTime = styled(Text)`
  font-variant-numeric: tabular-nums;
  font-size: 0.75rem;
  font-weight: 400;
  color: var(--muted-foreground);
  white-space: nowrap;
`;

export const NoDetails = styled(Paragraph)`
  margin-left: 2.5rem;
  font-size: 0.8125rem;
  color: var(--muted-foreground);
`;

export const DetailList = styled(DescriptionList)`
  display: grid;
  grid-template-columns: minmax(7rem, 11rem) minmax(0, 1fr);
  column-gap: 1.5rem;
  row-gap: 0.5rem;
  margin: 0 0 0.25rem 2.5rem;
  border-left: 2px solid var(--border);
  padding: 0.25rem 0 0.25rem 0.75rem;
  font-size: 0.8125rem;
  line-height: 1.25rem;
  @media (width < 48rem) {
    grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
    column-gap: 0.75rem;
  }
`;

export const DetailTerm = styled(DescriptionTerm)`
  color: var(--muted-foreground);
  overflow-wrap: anywhere;
`;

export const DetailValue = styled(DescriptionDetails)`
  margin: 0;
  color: var(--foreground);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
`;

export const Subject = styled(Text)`
  font-size: 0.875rem;
  color: var(--muted-foreground);
  font-variant-numeric: tabular-nums;
`;

export const DayGroup = styled(Box).attrs({ as: "section" })`
  & + & {
    border-top: 1px solid var(--border);
  }
`;

export const DayHeading = styled(Heading)`
  border-bottom: 1px solid var(--border);
  background-color: var(--muted);
  padding: 0.5rem 0.75rem;
  font-size: 0.75rem;
  line-height: 1rem;
  font-weight: 600;
  color: var(--muted-foreground);
`;

export const PagingBar = styled(Box)``;

/** The bordered box the entries sit in, like the frame around the other lists' tables. */
export const LogFrame = styled(Box)<{ $busy?: boolean }>`
  overflow: clip;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  transition: opacity 150ms ease;
  ${(p) => p.$busy && css`
    opacity: 0.55;
    pointer-events: none;
  `}
`;

export const SkeletonHeading = styled(Box)`
  border-bottom: 1px solid var(--border);
  background-color: var(--muted);
  padding: 0.75rem;
`;

export const SkeletonRow = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
  & + & {
    border-top: 1px solid var(--border);
  }
`;

export const SkeletonLines = styled(Box)`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.375rem;
`;
