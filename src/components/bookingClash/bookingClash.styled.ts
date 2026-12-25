"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { ModalContent } from "@ui/components/modal";
import { Heading, Paragraph } from "@ui/components/text";
import { SectionCard } from "@ui/mobile/sectionCard";

export const Content = styled(ModalContent)`
  max-width: 28rem;
`;

export const Why = styled(Paragraph)`
  margin-bottom: 0.875rem;
  font-size: 0.9375rem;
  line-height: 1.25rem;
  color: var(--muted-foreground);
`;

export const Groups = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  /* On a phone the sheet's body is already a card: the rows run to its edges. */
  @media (width < 48rem) {
    margin: 0 calc(-1 * var(--m-gap-lg)) calc(-1 * var(--m-gap));
  }
`;

export const Group = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

/** Whose trips these are, when both the vehicle and the driver are busy. */
export const GroupName = styled(Heading).attrs({ level: 3 })`
  font-size: 0.875rem;
  line-height: 1.25rem;
  font-weight: 600;
  @media (width < 48rem) {
    padding: 0 var(--m-gap-lg);
  }
`;

export const Trips = styled(SectionCard)`
  @media (width >= 48rem) {
    border: 1px solid var(--border);
    border-radius: var(--radius);
  }
`;
