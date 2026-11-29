"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Heading, Paragraph, Text } from "@ui/components/text";
import { Button } from "@ui/components/button";

export const Box2 = styled(Box)`
  width: 100%;
  max-width: 28rem;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--destructive);
  @supports (color: color-mix(in lab, red, red)) {
    border-color: color-mix(in oklab, var(--destructive) 20%, transparent);
  }
  background-color: var(--card);
  padding: 2rem;
  text-align: center;
  --tw-shadow: var(--shadow-sm);
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
`;

export const Row = styled(Box)`
  margin-inline: auto;
  margin-bottom: 1.5rem;
  display: flex;
  height: 4rem;
  width: 4rem;
  align-items: center;
  justify-content: center;
  border-radius: calc(infinity * 1px);
  background-color: var(--destructive);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--destructive) 10%, transparent);
  }
  color: var(--destructive);
`;

export const Heading2 = styled(Heading)`
  margin-bottom: 0.5rem;
  font-size: 1.5rem;
  line-height: var(--tw-leading, calc(2 / 1.5));
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--foreground);
`;

export const Paragraph2 = styled(Paragraph)`
  margin-bottom: 1.5rem;
  color: var(--muted-foreground);
`;

export const Text2 = styled(Text)`
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--foreground);
`;

export const Box3 = styled(Box)`
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(0.75rem * var(--tw-space-y-reverse));
    margin-block-end: calc(0.75rem * calc(1 - var(--tw-space-y-reverse)));
  }
`;

export const StyledButton = styled(Button)`
  height: auto;
  width: 100%;
  border-radius: calc(infinity * 1px);
  background-color: var(--destructive);
  padding-inline: 1rem;
  padding-block: 0.625rem;
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--destructive-foreground);
  transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  &:hover {
    @media (hover: hover) {
      background-color: var(--destructive);
      @supports (color: color-mix(in lab, red, red)) {
        background-color: color-mix(in oklab, var(--destructive) 90%, transparent);
      }
    }
  }
  &:disabled {
    opacity: 70%;
  }
`;

export const StyledButton2 = styled(Button)`
  height: auto;
  width: 100%;
  border-radius: calc(infinity * 1px);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
  background-color: transparent;
  padding-inline: 1rem;
  padding-block: 0.625rem;
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--foreground);
  transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  &:hover {
    @media (hover: hover) {
      background-color: var(--muted);
    }
  }
`;

export const Row2 = styled(Box)`
  display: flex;
  min-height: 100vh;
  align-items: center;
  justify-content: center;
  background-color: var(--muted);
  padding: 1rem;
`;

export const Box4 = styled(Box)`
  width: 100%;
  max-width: 28rem;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--destructive);
  @supports (color: color-mix(in lab, red, red)) {
    border-color: color-mix(in oklab, var(--destructive) 20%, transparent);
  }
  background-color: var(--card);
  padding: 2rem;
  text-align: center;
  color: var(--muted-foreground);
  --tw-shadow: var(--shadow-sm);
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
`;
