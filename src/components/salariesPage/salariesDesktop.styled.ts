"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Button } from "@ui/components/button";
import { Disclosure } from "@ui/components/disclosure";
import { Heading, Paragraph, Text } from "@ui/components/text";
import { color, desktop } from "@ui/tokens/tokens";

export const MonthBar = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem 1.25rem;
`;

export const MonthSlot = styled(Box)`
  width: 11rem;
`;

export const MonthTotal = styled(Box)`
  display: flex;
  flex-direction: column;
  margin-left: auto;
  text-align: right;
`;

export const TotalLabel = styled(Text)`
  font-size: 0.8125rem;
  line-height: 1.125rem;
  color: ${color.mutedForeground};
`;

export const TotalFigure = styled(Text)`
  font-size: 1.375rem;
  line-height: 1.75rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
`;

export const Notices = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 0 1.25rem 1rem;
`;

export const Strong = styled(Text)`
  font-weight: 600;
`;

export const Net = styled(Text)<{ $bad?: boolean }>`
  font-size: 0.9375rem;
  font-weight: 600;
  ${(p) => p.$bad && `color: ${color.destructiveSubtleForeground};`}
`;

export const Quiet = styled(Text)`
  font-size: 0.8125rem;
  line-height: 1.25rem;
  color: ${color.mutedForeground};
`;

export const StatusLine = styled(Text)`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.25rem;
`;

export const PanelBody = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding-top: 0.5rem;
`;

export const PanelFoot = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
  min-height: 2.5rem;
`;

export const DangerButton = styled(Button)`
  color: ${color.destructiveSubtleForeground};
  border-color: color-mix(in srgb, ${color.destructive} 45%, transparent);
`;

export const Hero = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
`;

export const HeroFigure = styled(Text)<{ $bad?: boolean }>`
  font-size: 1.875rem;
  line-height: 2.375rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  ${(p) => p.$bad && `color: ${color.destructiveSubtleForeground};`}
`;

export const Part = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

export const PartTitle = styled(Heading)`
  margin: 0;
  font-size: 1rem;
  line-height: 1.5rem;
  font-weight: 600;
`;

export const PastPay = styled(Disclosure)`
  font-size: 0.8125rem;
  & > summary {
    cursor: pointer;
    color: ${color.mutedForeground};
  }
`;

export const HistoryLine = styled(Box)`
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.5rem 0;
  border-bottom: 1px solid ${desktop.lineSoft};
`;

export const Entries = styled(Box)`
  border-top: 1px solid ${desktop.lineSoft};
`;

export const Entry = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 0;
  border-bottom: 1px solid ${desktop.lineSoft};
`;

export const EntryText = styled(Box)`
  flex: 1;
  min-width: 0;
`;

export const EntryName = styled(Paragraph)<{ $dead?: boolean }>`
  margin: 0;
  font-weight: 600;
  ${(p) => p.$dead && "text-decoration: line-through;"}
`;

export const EntryNote = styled(Paragraph)`
  margin: 0;
  font-size: 0.8125rem;
  line-height: 1.25rem;
  color: ${color.mutedForeground};
  overflow-wrap: anywhere;
`;

export const Amount = styled(Text)<{ $dead?: boolean }>`
  white-space: nowrap;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  ${(p) => p.$dead && `color: ${color.mutedForeground}; text-decoration: line-through;`}
`;

export const Actions = styled(Box)`
  display: flex;
  gap: 0.5rem;
`;

/** The table of salaries to set scrolls by itself when there are many drivers. */
export const SetRows = styled(Box)`
  border: 1px solid ${desktop.lineSoft};
  border-radius: ${desktop.radiusBox};
  overflow: hidden;
`;

export const SetRow = styled(Box)<{ $head?: boolean }>`
  display: grid;
  grid-template-columns: minmax(0, 1fr) 7rem 11rem;
  align-items: center;
  gap: 0.75rem;
  padding: 0.625rem 1rem;
  & + & {
    border-top: 1px solid ${desktop.lineSoft};
  }
  ${(p) => p.$head && `background: ${desktop.tableHead}; color: ${color.mutedForeground}; font-size: 0.8125rem; font-weight: 600;`}
`;
