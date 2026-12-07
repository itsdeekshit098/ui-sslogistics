"use client";

import styled, { css } from "styled-components";
import { Button } from "@ui/components/button";
import { LogOutIcon } from "@ui/icons";
import { Text } from "@ui/components/text";
import { ModalContent } from "@ui/components/modal";
import { Box } from "@ui/components/box";

export const SignOutTriggerBtn = styled(Button)<{ $isIcon?: boolean; $variantDrawer?: boolean }>`
  ${(p) => (p.$isIcon && !p.$variantDrawer) && css`
    &:hover {
      @media (hover: hover) {
        background-color: oklch(97.1% 0.013 17.38);
      }
    }
  `}
  ${(p) => (p.$variantDrawer) && css`
    &:hover {
      @media (hover: hover) {
        background-color: transparent;
      }
    }
  `}
  &:focus {
    --tw-ring-shadow: var(--tw-ring-inset,) 0 0 0 calc(2px + var(--tw-ring-offset-width)) var(--tw-ring-color, currentcolor);
    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  }
  &:focus {
    --tw-ring-color: var(--ring);
  }
  ${(p) => (p.$variantDrawer) && css`
    &:focus {
      --tw-ring-offset-width: 0px;
      --tw-ring-offset-shadow: var(--tw-ring-inset,) 0 0 0 var(--tw-ring-offset-width) var(--tw-ring-offset-color);
    }
  `}
  ${(p) => (!p.$variantDrawer) && css`
    &:focus {
      --tw-ring-offset-width: 2px;
      --tw-ring-offset-shadow: var(--tw-ring-inset,) 0 0 0 var(--tw-ring-offset-width) var(--tw-ring-offset-color);
    }
  `}
  &:focus {
    --tw-outline-style: none;
    outline-style: none;
  }
`;

export const StyledLogOutIcon = styled(LogOutIcon)`
  flex-shrink: 0;
`;

export const Text2 = styled(Text)<{ $isDesktop?: boolean }>`
  margin-left: 0.5rem;
  ${(p) => (p.$isDesktop) && css`
    display: none;
    @media (width >= 40rem) {
      display: inline-block;
    }
  `}
`;

export const Row = styled(SignOutTriggerBtn)<{ $isIconInline?: boolean; $isDesktopInline?: boolean; $variantDrawerInline?: boolean }>`
  display: flex;
  align-items: center;
  transition: color var(--motion-fast) var(--motion-ease), background-color var(--motion-fast) var(--motion-ease), border-color var(--motion-fast) var(--motion-ease), box-shadow var(--motion-fast) var(--motion-ease);
  cursor: pointer;
  border: none;
  background: none;
  outline: none;
  ${(p) => (p.$isIconInline) && css`
    justify-content: center;
    border-radius: 0.5rem;
    padding: 0.625rem;
    color: var(--muted-foreground);
  `}
  ${(p) => (!p.$isIconInline && p.$isDesktopInline) && css`
    gap: 0.5rem;
    padding: 0.5rem 1rem;
    font-size: 0.875rem;
    font-weight: 500;
    color: #334155;
    background-color: white;
    border: 1px solid #e2e8f0;
    border-radius: 0.375rem;
    box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  `}
  ${(p) => (!p.$isIconInline && !p.$isDesktopInline && p.$variantDrawerInline) && css`
    width: 100%;
    height: 3rem;
    gap: 0.5rem;
    padding: 0;
    border: 1px solid color-mix(in oklab, var(--destructive) 45%, transparent);
    border-radius: var(--m-radius-control);
    background-color: var(--card);
    font-size: 0.9375rem;
    font-weight: 500;
    color: var(--destructive-subtle-foreground);
    justify-content: center;
  `}
  ${(p) => (!p.$isIconInline && !p.$isDesktopInline && !p.$variantDrawerInline) && css`
    width: 100%;
    gap: 0.75rem;
    padding: 0.625rem 0.75rem;
    border-radius: 0.5rem;
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--muted-foreground);
    justify-content: flex-start;
  `}
`;

export const StyledModalContent = styled(ModalContent)`
  max-width: 28rem;
`;

export const StyledBox = styled(Box)`
  padding: 0.75rem;
  border-radius: 0.375rem;
  border: 1px solid rgba(239, 68, 68, 0.2);
  background-color: rgba(239, 68, 68, 0.05);
  font-size: 0.875rem;
  color: var(--destructive);
  margin-top: 1rem;
`;

export const StyledButton = styled(Button)<{ $isSigningOut?: boolean }>`
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: #334155;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
  background-color: #f1f5f9;
  transition: background-color 0.2s;
  cursor: pointer;
  ${(p) => (p.$isSigningOut) && css`
    opacity: 0.5;
  `}
  ${(p) => (!p.$isSigningOut) && css`
    opacity: 1;
  `}
`;

export const Row2 = styled(Button)<{ $isSigningOut?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--destructive-foreground);
  background-color: var(--destructive);
  border-radius: 0.375rem;
  border: none;
  transition: background-color 0.2s;
  cursor: pointer;
  min-width: 100px;
  ${(p) => (p.$isSigningOut) && css`
    opacity: 0.7;
  `}
  ${(p) => (!p.$isSigningOut) && css`
    opacity: 1;
  `}
`;
