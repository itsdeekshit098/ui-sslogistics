"use client";

import { tapArea } from "@ui/styles/mixins";
import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import { Anchor } from "@ui/components/anchor";
import { Button } from "@ui/components/button";
import { Heading, Text } from "@ui/components/text";
import { phoneText } from "@ui/styles/mixins";
import { phone, phoneType } from "@ui/tokens/tokens";

/* Below the sheet's handle: the same 1.25rem edge as every sheet's title. */
export const Head = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem 0.75rem 1.25rem;
  border-bottom: 1px solid var(--border);
  background-color: var(--background);
`;

export const Words = styled(Box)`
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 0.125rem;
`;

export const Title = styled(Heading)`
  margin: 0;
  overflow-wrap: anywhere;
  ${phoneText(phoneType.sheetTitle)}
  color: var(--foreground);
`;

export const Detail = styled(Text)`
  ${phoneText(phoneType.secondary)}
  color: var(--muted-foreground);
`;

export const Actions = styled(Box)`
  display: flex;
  flex: none;
  align-items: center;
  gap: 0.5rem;
`;

const round = css`
  display: inline-flex;
  width: ${phone.tap};
  height: ${phone.tap};
  min-width: 0;
  flex: none;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 0;
  border-radius: ${phone.radiusPill};
  background-color: var(--muted);
  color: var(--foreground);
  transition: background-color 120ms ease-out;
  &:active {
    background-color: var(--accent);
  }
  &:focus-visible {
    outline: 2px solid var(--ring);
    outline-offset: 2px;
  }
`;

export const RoundLink = styled(Anchor)<{ $small?: boolean; $busy?: boolean }>`
  ${tapArea}
  ${round}
  ${(p) =>
    p.$busy &&
    css`
      pointer-events: none;
      color: var(--muted-foreground);
    `}
  ${(p) =>
    p.$small &&
    css`
      width: 2.25rem;
      height: 2.25rem;
    `}
`;

export const RoundButton = styled(Button)`
  ${round}
`;
