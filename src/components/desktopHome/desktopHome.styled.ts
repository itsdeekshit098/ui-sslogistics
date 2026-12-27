"use client";

import Link from "next/link";
import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Skeleton } from "@ui/components/skeleton";
import { Button } from "@ui/components/button";
import { DescriptionDetails, DescriptionList, DescriptionTerm, List, ListItem } from "@ui/components/list";
import { Panel } from "@ui/patterns/panel";
import { Heading, Paragraph, Text } from "@ui/components/text";
import { desktopText } from "@ui/styles/mixins";
import { toneColors, type Tone } from "@ui/styles/tone";
import { color, desktop, desktopType } from "@ui/tokens/tokens";

/* Drawn only on desktop: phones have their own Home (`mobileDashboard`). */
export const Page = styled(Box)`
  display: flex;
  width: 100%;
  max-width: ${desktop.pageMax};
  flex-direction: column;
  gap: ${desktop.gap};
  @media (width < 48rem) {
    display: none;
  }
`;

const focus = `
  &:focus-visible {
    outline: 2px solid ${color.ring};
    outline-offset: 2px;
  }
`;

export const QuickGrid = styled(Box)`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1rem;
  @media (width < 80rem) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

export const QuickCard = styled(Link)`
  display: flex;
  min-height: 3.5rem;
  align-items: center;
  gap: 0.75rem;
  padding: 0 1rem;
  border: 1px solid ${color.border};
  border-radius: ${desktop.radiusCard};
  background-color: ${color.card};
  ${desktopText(desktopType.strong)}
  & > svg {
    flex-shrink: 0;
    color: ${color.primaryText};
  }
  ${focus}
  @media (hover: hover) {
    &:hover {
      border-color: ${desktop.lineStrong};
    }
  }
`;

export const Columns = styled(Box)`
  display: grid;
  grid-template-columns: minmax(0, 1.7fr) minmax(300px, 1fr);
  align-items: start;
  gap: ${desktop.gap};
  /* Under 1024px two columns leave the left one too narrow to read. */
  @media (width < 64rem) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const Column = styled(Box)`
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: ${desktop.gap};
`;

export const Section = styled(Panel)`
  min-width: 0;
  overflow: clip;
`;

export const SectionHead = styled(Box)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 1rem 1.25rem 0.75rem;
`;

export const SectionTitle = styled(Heading)`
  margin: 0;
  ${desktopText(desktopType.section)}
`;

export const SectionNote = styled(Text)`
  ${desktopText(desktopType.body)}
  color: ${color.mutedForeground};
`;

export const SectionLink = styled(Link)`
  border-radius: ${desktop.radiusTick};
  ${desktopText(desktopType.strong)}
  color: ${color.primaryText};
  ${focus}
  @media (hover: hover) {
    &:hover {
      text-decoration: underline;
    }
  }
`;

export const SectionBody = styled(Box)`
  padding: 0 1.25rem 1.25rem;
`;

export const Rows = styled(List)`
  margin: 0;
  padding: 0;
`;

export const Row = styled(ListItem)`
  display: flex;
  align-items: center;
  gap: 0.875rem;
  padding: 0.75rem 1.25rem;
  border-top: 1px solid ${desktop.lineSoft};
`;

export const RowText = styled(Box)`
  min-width: 0;
  flex: 1;
`;

export const RowTitle = styled(Text)`
  display: block;
  ${desktopText(desktopType.strong)}
`;

export const RowLine = styled(Text)`
  display: block;
  ${desktopText(desktopType.small)}
  color: ${color.mutedForeground};
`;

export const Quiet = styled(Paragraph)`
  margin: 0;
  ${desktopText(desktopType.body)}
  color: ${color.mutedForeground};
`;

export const Empty = styled(Box)`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.75rem;
`;

export const Figures = styled(DescriptionList)`
  display: flex;
  margin: 0;
  flex-direction: column;
  gap: 0.625rem;
`;

export const FigureRow = styled(Box)`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.75rem;
`;

export const FigureName = styled(DescriptionTerm)`
  min-width: 0;
  ${desktopText(desktopType.body)}
  color: ${color.mutedForeground};
`;

export const FigureValue = styled(DescriptionDetails)`
  margin: 0;
  ${desktopText(desktopType.strong)}
  text-align: right;
  white-space: nowrap;
`;

/** A coming trip: the whole line opens it. */
export const TripLink = styled(Link)`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.75rem 1.25rem;
  border-top: 1px solid ${desktop.lineSoft};
  &:focus-visible {
    outline: 2px solid ${color.ring};
    outline-offset: -2px;
  }
  @media (hover: hover) {
    &:hover {
      background-color: ${color.muted};
    }
  }
`;

export const TripDates = styled(Text)`
  flex-shrink: 0;
  ${desktopText(desktopType.small)}
  white-space: nowrap;
  color: ${color.mutedForeground};
`;

/* ── A driver's Home ── */

export const AddDiesel = styled(Button)`
  gap: 0.5rem;
`;

export const Week = styled(List)`
  display: flex;
  margin: 0 0 1rem;
  padding: 0;
  gap: 0.5rem;
`;

export const DayBox = styled(ListItem)<{ $tone: Tone }>`
  min-width: 0;
  flex: 1;
  padding: 0.75rem 0.25rem;
  border-radius: ${desktop.radiusBox};
  text-align: center;
  background-color: ${({ $tone }) => toneColors[$tone].subtle};
  color: ${({ $tone }) => toneColors[$tone].onSubtle};
`;

export const DayMark = styled(Text)`
  display: block;
  margin-top: 0.25rem;
  ${desktopText(desktopType.strong)}
`;

export const StatRow = styled(Box)`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
`;

export const Stat = styled(Panel)`
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 2px;
  padding: 1rem 1.25rem;
`;

export const StatValue = styled(Text)`
  ${desktopText(desktopType.stat)}
`;

export const LoadingLine = styled(Skeleton)`
  margin-top: 0.5rem;
`;
