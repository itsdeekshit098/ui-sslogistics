"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Text, Paragraph } from "@ui/components/text";
import { AlertTriangleIcon } from "@ui/icons";
import { Input } from "@ui/components/input";
import { ButtonBase } from "@ui/components/buttonBase";
import { SegmentedControl } from "@ui/components/segmentedControl";

/** The shown day, which opens the calendar. */
export const DateLabel = styled(ButtonBase)`
  display: block;
  min-width: 0rem;
  cursor: pointer;
  text-align: center;
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--foreground);
  @media (width < 48rem) {
    /* As tall as the arrows beside it, so it is as easy to tap; reads left to right. */
    display: flex;
    min-height: var(--m-tap);
    flex-direction: column;
    justify-content: center;
    text-align: left;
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

export const Box4 = styled(Box)`
  position: relative;
  width: 100%;
  @media (width >= 48rem) {
    max-width: 20rem;
  }
`;

export const AttendanceSearchInput = styled(Input)`
  background-color: var(--background);
  @media (width >= 48rem) {
    background-color: var(--d-field);
  }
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
    &:has(input:focus-visible) {
      --tw-ring-shadow: var(--tw-ring-inset,) 0 0 0 calc(1px + var(--tw-ring-offset-width)) var(--tw-ring-color, currentcolor);
      box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
    }
  }
  @media (width < 48rem) {
    &:has(input:focus-visible) {
      --tw-ring-offset-width: 0px;
      --tw-ring-offset-shadow: var(--tw-ring-inset,) 0 0 0 var(--tw-ring-offset-width) var(--tw-ring-offset-color);
    }
  }
`;

export const Box5 = styled(Box)`
  width: 100%;
  max-width: var(--page-max-width);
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

export const StyledSegmentedControl = styled(SegmentedControl)`
  &>button {
    padding-inline: 0.625rem;
  }
  /* Narrow phones: room for the page title beside it. */
  @media (width < 22.5rem) {
    &>button {
      padding-inline: 0.375rem;
    }
  }
  &>button {
    padding-block: 0.25rem;
  }
`;

export const Paragraph3 = styled(Paragraph)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--destructive);
`;

export const Text7 = styled(Text)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--destructive);
`;

export const StyledAlertTriangleIcon = styled(AlertTriangleIcon)`
  color: var(--warning);
`;
