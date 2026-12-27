"use client";

import Image from "next/image";
import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Heading, Paragraph, Text } from "@ui/components/text";
import { desktopText } from "@ui/styles/mixins";
import { color, desktopType } from "@ui/tokens/tokens";

/* These pages have a phone layout and a desktop one; the server can't tell
   which it is drawing for, so both are sent and CSS shows one. */
export const PhoneOnly = styled(Box)`
  display: contents;
  @media (width >= 48rem) {
    display: none;
  }
`;

export const DesktopOnly = styled(Box)`
  display: none;
  @media (width >= 48rem) {
    display: contents;
  }
`;

export const Root = styled(Box)`
  display: flex;
  min-height: 100dvh;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  padding: 3.5rem;
  background-color: ${color.background};
  color: ${color.foreground};
  text-align: center;
`;

export const Mark = styled(Image)`
  width: 56px;
  height: 56px;
  margin-bottom: 0.5rem;
  object-fit: contain;
`;

export const Title = styled(Heading)`
  margin: 0;
  font-size: 1.75rem;
  line-height: 2.25rem;
  font-weight: 600;
  letter-spacing: -0.5px;
`;

export const Message = styled(Paragraph)`
  max-width: 27.5rem;
  margin: 0;
  font-size: 1rem;
  line-height: 1.5rem;
  overflow-wrap: anywhere;
  color: ${color.mutedForeground};
`;

export const Note = styled(Paragraph)`
  margin: 0;
  ${desktopText(desktopType.body)}
  color: ${color.mutedForeground};
`;

export const Actions = styled(Box)`
  display: flex;
  margin-top: 0.5rem;
  gap: 0.5rem;
`;

/** The same, for a few words inside a line. */
export const PhoneWords = styled(Text)`
  @media (width >= 48rem) {
    display: none;
  }
`;

export const DesktopWords = styled(Text)`
  @media (width < 48rem) {
    display: none;
  }
`;
