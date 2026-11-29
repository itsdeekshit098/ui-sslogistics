"use client";

import styled, { css } from "styled-components";
import { ShieldIcon, ShieldCheckIcon, LogOutIcon, KeyRoundIcon, MonitorIcon } from "@ui/icons";
import { Box } from "@ui/components/box";
import { Text, Heading, Paragraph } from "@ui/components/text";
import { Button } from "@ui/components/button";
import { PlainTable, PlainTableRow, PlainTableHeaderCell, PlainTableCell } from "@ui/components/plainTable";
import { Input } from "@ui/components/input";

export const StyledShieldIcon = styled(ShieldIcon)`
  color: var(--destructive);
`;

export const StyledShieldCheckIcon = styled(ShieldCheckIcon)`
  color: var(--success);
`;

export const StyledLogOutIcon = styled(LogOutIcon)`
  color: var(--warning-subtle-foreground);
`;

export const StyledKeyRoundIcon = styled(KeyRoundIcon)`
  color: var(--primary);
`;

export const Stack = styled(Box)<{ $full?: boolean }>`
  display: flex;
  ${(p) => (p.$full) && css`
    flex-direction: column;
  `}
  ${(p) => (!p.$full) && css`
    flex-wrap: wrap;
  `}
  gap: 0.5rem;
`;

export const Row = styled(Box)`
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
  background-color: var(--card);
  padding-inline: 0.75rem;
  padding-block: 0.5rem;
`;

export const StyledMonitorIcon = styled(MonitorIcon)`
  margin-top: 0.125rem;
  flex-shrink: 0;
  color: var(--muted-foreground);
`;

export const Stack2 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
`;

export const Text2 = styled(Text)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--foreground);
`;

export const Text3 = styled(Text)`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const StyledButton = styled(Button)<{ $stretch?: boolean }>`
  ${(p) => (p.$stretch) && css`
    flex: 1;
  `}
  gap: 0.375rem;
`;

export const StyledButton2 = styled(Button)<{ $stretch?: boolean }>`
  ${(p) => (p.$stretch) && css`
    flex: 1;
  `}
  gap: 0.375rem;
  color: var(--destructive);
`;

export const Stack3 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

export const Box2 = styled(Box)`
  @media (width < 48rem) {
    display: none !important;
  }
`;

export const Heading2 = styled(Heading)`
  font-size: 1.5rem;
  line-height: var(--tw-leading, calc(2 / 1.5));
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--foreground);
`;

export const Paragraph2 = styled(Paragraph)`
  margin-top: 0.25rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--muted-foreground);
`;

export const Box3 = styled(Box)`
  display: none;
  overflow-x: auto;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
  background-color: var(--card);
  @media (width >= 48rem) {
    display: block;
  }
`;

export const StyledPlainTable = styled(PlainTable)`
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
`;

export const StyledPlainTableRow = styled(PlainTableRow)`
  border-bottom-style: var(--tw-border-style);
  border-bottom-width: 1px;
  border-color: var(--border);
`;

export const StyledPlainTableHeaderCell = styled(PlainTableHeaderCell)`
  background-color: var(--muted);
  padding-inline: 1rem;
  padding-block: 0.75rem;
  text-align: left;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--muted-foreground);
`;

export const StyledPlainTableHeaderCell2 = styled(PlainTableHeaderCell)`
  background-color: var(--muted);
  padding-inline: 1rem;
  padding-block: 0.75rem;
  text-align: left;
  text-align: right;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--muted-foreground);
`;

export const StyledPlainTableRow2 = styled(PlainTableRow)`
  border-bottom-style: var(--tw-border-style);
  border-bottom-width: 1px;
  border-color: var(--border);
  &:last-child {
    border-style: var(--tw-border-style);
    border-width: 0px;
  }
`;

export const StyledPlainTableCell = styled(PlainTableCell)`
  padding-inline: 1rem;
  padding-block: 0.75rem;
  vertical-align: middle;
`;

export const Text4 = styled(Text)`
  display: block;
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--foreground);
`;

export const Text5 = styled(Text)`
  display: block;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const StyledButton3 = styled(Button)`
  gap: 0.25rem;
`;

export const Text6 = styled(Text)`
  color: var(--muted-foreground);
`;

export const StyledPlainTableCell2 = styled(PlainTableCell)`
  padding-inline: 1rem;
  padding-block: 0.75rem;
  vertical-align: middle;
  white-space: nowrap;
  color: var(--muted-foreground);
`;

export const Row2 = styled(Box)`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.5rem;
`;

export const StyledPlainTableRow3 = styled(PlainTableRow)`
  border-bottom-style: var(--tw-border-style);
  border-bottom-width: 1px;
  border-color: var(--border);
  background-color: var(--muted);
  &:last-child {
    border-style: var(--tw-border-style);
    border-width: 0px;
  }
`;

export const StyledPlainTableCell3 = styled(PlainTableCell)`
  padding-inline: 1rem;
  padding-block: 0.75rem;
`;

export const Stack4 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  @media (width >= 48rem) {
    display: none;
  }
`;

export const Stack5 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
  background-color: var(--card);
  padding: 1rem;
`;

export const Row3 = styled(Box)`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
`;

export const Stack6 = styled(Text)`
  display: flex;
  min-width: 0rem;
  flex-direction: column;
`;

export const Text7 = styled(Text)`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--foreground);
`;

export const Text8 = styled(Text)`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const Row4 = styled(Box)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
`;

export const Text9 = styled(Text)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--muted-foreground);
`;

export const Text10 = styled(Text)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--foreground);
`;

export const Row5 = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
`;

export const Row6 = styled(Box)`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
`;

export const Stack7 = styled(Box)`
  display: flex;
  width: 100%;
  flex-direction: column;
  gap: 0.375rem;
  text-align: left;
`;

export const Box4 = styled(Box)`
  position: relative;
`;

export const StyledInput = styled(Input)`
  padding-right: 2.5rem;
`;

export const StyledButton4 = styled(Button)`
  position: absolute;
  top: calc(1/2 * 100%);
  right: 0.25rem;
  height: 2rem;
  width: 2rem;
  --tw-translate-y: calc(calc(1/2 * 100%) * -1);
  translate: var(--tw-translate-x) var(--tw-translate-y);
  color: var(--muted-foreground);
`;
