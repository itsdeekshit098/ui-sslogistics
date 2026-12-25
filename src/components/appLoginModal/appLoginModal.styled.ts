"use client";

import styled from "styled-components";
import { Alert } from "@ui/components/alert";
import { Box } from "@ui/components/box";
import { ModalContent } from "@ui/components/modal";
import { Paragraph } from "@ui/components/text";
import { color, radius } from "@ui/tokens/tokens";

export const Content = styled(ModalContent)`
  max-width: 28rem;
`;

export const Stack = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

export const Buttons = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  & > * {
    flex: 1 1 auto;
  }
`;

export const Label = styled(Paragraph)`
  margin: 0;
  font-size: 0.875rem;
  line-height: 1.25rem;
  color: ${color.mutedForeground};
`;

/** A form card draws its title on phones only; a computer needs the words here. */
export const DesktopLabel = styled(Label)`
  @media (width < 48rem) {
    display: none;
  }
`;

/** An email or a password on a line of its own; it wraps rather than being cut. */
export const Value = styled(Paragraph)`
  margin: 0;
  font-size: 1rem;
  line-height: 1.5rem;
  font-weight: 600;
  overflow-wrap: anywhere;
`;

/** Wide spacing and a fixed-width face, since it is read out and typed by hand. */
export const Password = styled(Value)`
  padding: 0.75rem;
  border-radius: ${radius.base};
  background-color: ${color.muted};
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 1.125rem;
  letter-spacing: 0.04em;
  text-align: center;
  user-select: all;
`;

export const Note = styled(Alert)`
  overflow-wrap: anywhere;
`;
