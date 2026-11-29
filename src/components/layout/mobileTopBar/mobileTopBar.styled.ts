"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { ButtonBase } from "@ui/components/buttonBase";
import { Heading } from "@ui/components/text";

export const AdminMobileTopbar = styled(Box)`
  z-index: 35;
  flex-shrink: 0;
  background-color: var(--m-appbar);
  padding-top: env(safe-area-inset-top);
`;

export const Row = styled(Box)`
  display: flex;
  height: 3.5rem;
  align-items: center;
  gap: 0.25rem;
  padding-inline: 0.25rem;
`;

export const Row2 = styled(ButtonBase)`
  display: flex;
  height: 2.5rem;
  width: 2.5rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: calc(infinity * 1px);
  color: var(--foreground);
  transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  &:hover {
    @media (hover: hover) {
      background-color: var(--muted);
    }
  }
  &:focus-visible {
    --tw-ring-shadow: var(--tw-ring-inset,) 0 0 0 calc(2px + var(--tw-ring-offset-width)) var(--tw-ring-color, currentcolor);
    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  }
  &:focus-visible {
    --tw-ring-color: var(--ring);
  }
  &:focus-visible {
    --tw-outline-style: none;
    outline-style: none;
  }
  &:active {
    background-color: var(--muted);
  }
`;

export const Heading2 = styled(Heading)`
  min-width: 0rem;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding-left: 0.25rem;
  font-size: 1.125rem;
  line-height: var(--tw-leading, calc(1.75 / 1.125));
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--foreground);
`;

export const AdminMobileAvatarBtn = styled(ButtonBase)`
  margin-right: 0.25rem;
  display: flex;
  height: 2.5rem;
  width: 2.5rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: calc(infinity * 1px);
  color: var(--foreground);
  transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  &:hover {
    @media (hover: hover) {
      background-color: var(--muted);
    }
  }
  &:focus-visible {
    --tw-ring-shadow: var(--tw-ring-inset,) 0 0 0 calc(2px + var(--tw-ring-offset-width)) var(--tw-ring-color, currentcolor);
    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  }
  &:focus-visible {
    --tw-ring-color: var(--ring);
  }
  &:focus-visible {
    --tw-outline-style: none;
    outline-style: none;
  }
  &:active {
    background-color: var(--muted);
  }
`;
