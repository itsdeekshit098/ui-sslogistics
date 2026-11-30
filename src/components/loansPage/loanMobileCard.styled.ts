"use client";

import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import { Text } from "@ui/components/text";

export const Row = styled(Box)`
  margin-top: 0.125rem;
  display: flex;
  align-items: center;
  gap: 0.375rem;
  font-size: 12.5px;
  color: var(--muted-foreground);
`;

export const Text2 = styled(Text)`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const Row2 = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

export const Text3 = styled(Text)`
  min-width: 0rem;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 15px;
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--foreground);
`;

export const Row3 = styled(Box)`
  margin-top: 0.5rem;
  display: flex;
  align-items: flex-end;
  gap: 0.75rem;
`;

export const Box2 = styled(Box)`
  min-width: 0rem;
  flex: 1;
`;

export const Box3 = styled(Box)`
  font-size: 10.5px;
  color: var(--muted-foreground);
`;

export const Box4 = styled(Box)<{ $overdue?: boolean }>`
  font-size: 15px;
  --tw-font-weight: 600;
  font-weight: 600;
  ${(p) => (p.$overdue) && css`
    color: var(--destructive);
  `}
  ${(p) => (!p.$overdue) && css`
    color: var(--foreground);
  `}
`;

export const Box5 = styled(Box)`
  text-align: right;
`;

export const Box6 = styled(Box)<{ $overdue?: boolean }>`
  font-size: 10.5px;
  ${(p) => (p.$overdue) && css`
    color: var(--destructive);
  `}
  ${(p) => (!p.$overdue) && css`
    color: var(--muted-foreground);
  `}
`;

export const Box7 = styled(Box)<{ $overdue?: boolean }>`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  --tw-font-weight: 600;
  font-weight: 600;
  ${(p) => (p.$overdue) && css`
    color: var(--destructive);
  `}
  ${(p) => (!p.$overdue) && css`
    color: var(--muted-foreground);
  `}
`;

export const Box8 = styled(Box)`
  margin-top: 0.5rem;
  height: 5px;
  overflow: hidden;
  border-radius: 0.25rem;
  background-color: var(--border);
`;

export const Box9 = styled(Box)<{ $overdue?: boolean }>`
  height: 100%;
  border-radius: 0.25rem;
  ${(p) => (p.$overdue) && css`
    background-color: var(--destructive);
  `}
  ${(p) => (!p.$overdue) && css`
    background-color: var(--primary);
  `}
`;

export const Row4 = styled(Box)`
  margin-top: 3px;
  display: flex;
  justify-content: space-between;
  gap: 0.5rem;
  font-size: 10.5px;
  color: var(--muted-foreground);
`;

export const InfoIcon = styled.svg`
  flex-shrink: 0;
`;

export const StyledBox9 = styled(Box9).attrs<{ $width: string | number }>((p) => ({ style: { "--width": p.$width } }))<{ $width: string | number }>`
  width: var(--width);
`;
