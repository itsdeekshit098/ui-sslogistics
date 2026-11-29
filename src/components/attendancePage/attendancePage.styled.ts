"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Button } from "@ui/components/button";
import { Text, Paragraph } from "@ui/components/text";
import { NativeDateInput } from "@ui/components/nativeDateInput";
import { SearchIcon, DownloadIcon, AlertTriangleIcon } from "@ui/icons";
import { Input } from "@ui/components/input";
import { ButtonBase } from "@ui/components/buttonBase";
import { SegmentedControl } from "@ui/components/segmentedControl";
import { MonthPicker } from "@ui/components/monthPicker";

export const Row = styled(Box)`
  display: flex;
  min-width: 0rem;
  align-items: center;
  gap: 0.25rem;
  @media (width >= 48rem) {
    gap: 0.5rem;
  }
`;

export const StyledButton = styled(Button)`
  @media (width < 48rem) {
    height: 2.25rem;
  }
  @media (width < 48rem) {
    width: 2rem;
  }
  @media (width < 48rem) {
    flex-shrink: 0;
  }
  @media (width < 48rem) {
    border-color: transparent;
  }
  @media (width < 48rem) {
    background-color: transparent;
  }
  @media (width < 48rem) {
    padding: 0rem;
  }
`;

export const Box2 = styled(Box)`
  position: relative;
  min-width: 0rem;
  cursor: pointer;
  text-align: center;
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--foreground);
  @media (width >= 48rem) {
    min-width: 9.5rem;
  }
`;

export const Text2 = styled(Text)`
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-leading: 1.25;
  line-height: 1.25;
`;

export const Text3 = styled(Text)`
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.6875rem;
  --tw-leading: 1.25;
  line-height: 1.25;
  --tw-font-weight: 400;
  font-weight: 400;
  color: var(--muted-foreground);
`;

export const Text4 = styled(Text)`
  white-space: nowrap;
`;

export const AttendanceDateInput = styled(NativeDateInput)`
  position: absolute;
  inset: 0rem;
  height: 100%;
  width: 100%;
  cursor: pointer;
  opacity: 0%;
`;

export const StyledButton2 = styled(Button)`
  @media (width < 48rem) {
    display: none;
  }
`;

export const Text5 = styled(Text)`
  min-width: 0rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-align: center;
  --tw-font-weight: 600;
  font-weight: 600;
  white-space: nowrap;
  color: var(--foreground);
  @media (width < 48rem) {
    font-size: 0.875rem;
    line-height: var(--tw-leading, calc(1.25 / 0.875));
  }
  @media (width >= 48rem) {
    min-width: 9.5rem;
  }
`;

export const Paragraph2 = styled(Paragraph)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--muted-foreground);
`;

export const Box3 = styled(Box)`
  height: 10rem;
`;

export const Box4 = styled(Box)`
  position: relative;
  width: 100%;
  @media (width >= 48rem) {
    max-width: 20rem;
  }
`;

export const StyledSearchIcon = styled(SearchIcon)`
  position: absolute;
  top: calc(1/2 * 100%);
  left: 0.75rem;
  --tw-translate-y: calc(calc(1/2 * 100%) * -1);
  translate: var(--tw-translate-x) var(--tw-translate-y);
  color: var(--muted-foreground);
`;

export const AttendanceSearchInput = styled(Input)`
  background-color: var(--background);
  padding-right: 2.25rem;
  padding-left: 2.25rem;
  @media (width < 48rem) {
    height: 2.25rem;
  }
  @media (width < 48rem) {
    border-color: transparent;
  }
  @media (width < 48rem) {
    background-color: var(--muted);
  }
  @media (width < 48rem) {
    &:focus-visible {
      --tw-ring-shadow: var(--tw-ring-inset,) 0 0 0 calc(1px + var(--tw-ring-offset-width)) var(--tw-ring-color, currentcolor);
      box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
    }
  }
  @media (width < 48rem) {
    &:focus-visible {
      --tw-ring-offset-width: 0px;
      --tw-ring-offset-shadow: var(--tw-ring-inset,) 0 0 0 var(--tw-ring-offset-width) var(--tw-ring-offset-color);
    }
  }
`;

export const Row2 = styled(ButtonBase)`
  position: absolute;
  top: calc(1/2 * 100%);
  right: 0.25rem;
  display: flex;
  height: 2.25rem;
  width: 2.25rem;
  --tw-translate-y: calc(calc(1/2 * 100%) * -1);
  translate: var(--tw-translate-x) var(--tw-translate-y);
  align-items: center;
  justify-content: center;
  color: var(--muted-foreground);
  &:hover {
    @media (hover: hover) {
      color: var(--foreground);
    }
  }
`;

export const StyledDownloadIcon = styled(DownloadIcon)`
  margin-right: 0.5rem;
`;

export const Box5 = styled(Box)`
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

export const Box6 = styled(Box)`
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(0.75rem * var(--tw-space-y-reverse));
    margin-block-end: calc(0.75rem * calc(1 - var(--tw-space-y-reverse)));
  }
`;

export const Box7 = styled(Box)`
  position: sticky;
  top: -1rem;
  z-index: 10;
  margin-inline: -1rem;
  margin-top: -1rem;
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(0.5rem * var(--tw-space-y-reverse));
    margin-block-end: calc(0.5rem * calc(1 - var(--tw-space-y-reverse)));
  }
  border-bottom-style: var(--tw-border-style);
  border-bottom-width: 1px;
  border-color: var(--border);
  background-color: var(--background);
  padding-inline: 1rem;
  padding-top: 0.5rem;
  padding-bottom: 0.625rem;
`;

export const Row3 = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

export const Pressable = styled(ButtonBase)`
  height: 2.25rem;
  flex-shrink: 0;
  padding-inline: 0.25rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--primary);
  &:disabled {
    opacity: 50%;
  }
`;

export const Row4 = styled(Box)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
`;

export const Row5 = styled(Box)`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 0.25rem;
`;

export const Row6 = styled(ButtonBase)`
  display: flex;
  height: 2.25rem;
  width: 2.25rem;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius);
  color: var(--muted-foreground);
  &:disabled {
    opacity: 50%;
  }
`;

export const StyledSegmentedControl = styled(SegmentedControl)`
  &>button {
    padding-inline: 0.625rem;
  }
  &>button {
    padding-block: 0.25rem;
  }
`;

export const Row7 = styled(SegmentedControl)`
  display: flex;
  width: 100%;
  gap: 0.125rem;
  overflow-x: auto;
  scrollbar-width: none;
  @media (width < 48rem) {
    gap: 0.25rem;
  }
  &::-webkit-scrollbar {
    display: none;
  }
  &>button {
    min-width: fit-content;
  }
  &>button {
    flex: auto;
  }
  &>button {
    flex-shrink: 0;
  }
  &>button {
    justify-content: center;
  }
  &>button {
    gap: 0.25rem;
  }
  &>button {
    padding-inline: 0.25rem;
  }
  &>button {
    padding-block: 0.25rem;
  }
  &>button {
    font-size: 13px;
  }
  &>button {
    white-space: nowrap;
  }
  @media (width < 380px) {
    &>button {
      font-size: 0.75rem;
      line-height: var(--tw-leading, calc(1 / 0.75));
    }
  }
  @media (width < 360px) {
    &>button {
      gap: 0.125rem;
    }
  }
  @media (width < 360px) {
    &>button {
      font-size: 11.5px;
    }
  }
`;

export const Paragraph3 = styled(Paragraph)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--destructive);
`;

export const Row8 = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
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
  padding-block: 0.5rem;
  font-size: 13px;
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--warning-subtle-foreground);
  &>button {
    height: 2rem;
  }
  &>button {
    background-color: var(--card);
  }
  &>button {
    padding-inline: 0.625rem;
  }
  &>button {
    color: var(--foreground);
  }
`;

export const Text6 = styled(Text)`
  min-width: 3.25rem;
  flex: 1;
  white-space: nowrap;
`;

export const Row9 = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 0.5rem;
`;

export const Text7 = styled(Text)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--destructive);
`;

export const Box8 = styled(Box)`
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  background-color: var(--card);
  padding: 1rem;
  --tw-shadow: var(--shadow-sm);
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  @media (width >= 40rem) {
    padding: 1.25rem;
  }
`;

export const Box9 = styled(Box)`
  overflow: hidden;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  background-color: var(--card);
  --tw-shadow: var(--shadow-sm);
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
`;

export const Box10 = styled(Box)`
  border-bottom-style: var(--tw-border-style);
  border-bottom-width: 1px;
  border-color: var(--border);
  padding: 1rem;
  @media (width >= 40rem) {
    padding: 1.5rem;
  }
`;

export const Row10 = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  border-bottom-style: var(--tw-border-style);
  border-bottom-width: 1px;
  border-color: var(--border);
  padding-inline: 1rem;
  padding-block: 0.75rem;
  @media (width >= 40rem) {
    padding-inline: 1.5rem;
  }
`;

export const Row11 = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
`;

export const Text8 = styled(Text)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--muted-foreground);
`;

export const Paragraph4 = styled(Paragraph)`
  padding-inline: 1rem;
  padding-top: 0.75rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--destructive);
  @media (width >= 40rem) {
    padding-inline: 1.5rem;
  }
`;

export const Row12 = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
`;

export const AttendanceMonthInput = styled(MonthPicker)`
  width: auto;
`;

export const Row13 = styled(Box)`
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 0.75rem;
`;

export const Box11 = styled(Box)`
  padding: 1rem;
  @media (width >= 40rem) {
    padding: 1.5rem;
  }
`;

export const AttendanceSaveBar = styled(Box)`
  pointer-events: none;
  position: sticky;
  bottom: calc(var(--mobile-bottom-clearance,0px) + 1rem);
  z-index: 10;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.5rem;
`;

export const Text9 = styled(Text)`
  pointer-events: auto;
  max-width: 100%;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--destructive);
  @supports (color: color-mix(in lab, red, red)) {
    border-color: color-mix(in oklab, var(--destructive) 30%, transparent);
  }
  background-color: var(--card);
  padding-inline: 0.75rem;
  padding-block: 0.5rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--destructive);
  --tw-shadow: var(--shadow-lg);
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
`;

export const Row14 = styled(Box)`
  pointer-events: auto;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

export const Row15 = styled(ButtonBase)`
  display: flex;
  height: 2.75rem;
  width: 2.75rem;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
  background-color: var(--card);
  color: var(--muted-foreground);
  --tw-shadow: var(--shadow-lg);
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  transition-property: transform, translate, scale, rotate;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  &:active {
    --tw-scale-x: 95%;
    --tw-scale-y: 95%;
    --tw-scale-z: 95%;
    scale: var(--tw-scale-x) var(--tw-scale-y);
  }
  &:disabled {
    opacity: 50%;
  }
`;

export const AttendanceSaveBtn = styled(Button)`
  height: 2.75rem;
  gap: 0.5rem;
  border-radius: var(--radius);
  padding-inline: 1rem;
  --tw-shadow: var(--shadow-lg);
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  transition-property: transform, translate, scale, rotate;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  &:active {
    --tw-scale-x: 95%;
    --tw-scale-y: 95%;
    --tw-scale-z: 95%;
    scale: var(--tw-scale-x) var(--tw-scale-y);
  }
`;

export const AttendanceSaveBar2 = styled(Box)`
  position: sticky;
  bottom: 1rem;
  z-index: 10;
  margin-inline: auto;
  display: flex;
  max-width: 42rem;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
  background-color: var(--card);
  padding-inline: 1rem;
  padding-block: 0.625rem;
  --tw-shadow: var(--shadow-lg);
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
`;

export const Text10 = styled(Text)`
  order: 9999;
  width: 100%;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--destructive);
`;

export const Row16 = styled(Box)`
  pointer-events: none;
  position: sticky;
  bottom: calc(var(--mobile-bottom-clearance,0px) + 1rem);
  z-index: 10;
  display: flex;
  justify-content: flex-end;
`;

export const Row17 = styled(Paragraph)`
  display: flex;
  height: 2.75rem;
  align-items: center;
  gap: 0.5rem;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--success);
  @supports (color: color-mix(in lab, red, red)) {
    border-color: color-mix(in oklab, var(--success) 30%, transparent);
  }
  background-color: var(--success-subtle);
  padding-inline: 1rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--success-subtle-foreground);
  --tw-shadow: var(--shadow-lg);
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  animation-name: ss-enter;
  animation-duration: 150ms;
  animation-fill-mode: both;
  --tw-enter-opacity: 0;
  --tw-enter-translate-y: 0.5rem;
`;

export const Paragraph5 = styled(Paragraph)`
  text-align: center;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--success-subtle-foreground);
`;

export const StyledAlertTriangleIcon = styled(AlertTriangleIcon)`
  color: var(--warning);
`;
