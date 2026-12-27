"use client";

import { FormField } from "@ui/components/formField";
import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import { Text } from "@ui/components/text";
import { SelectTrigger } from "@ui/components/select";
import { Input } from "@ui/components/input";
import { Label } from "@ui/components/label";

export const Box4 = styled(Box)`
  @media (width < 48rem) {
    max-width: none !important;
  }
  [data-ui="card-cell"] & {
    max-width: none !important;
    overflow: visible !important;
    text-overflow: clip !important;
  }
`;

export const StyledSelectTrigger = styled(SelectTrigger)``;

export const Row = styled(Text)<{ $statusActive?: boolean; $statusExpiringSoon?: boolean }>`
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.625rem;
  border-radius: var(--badge-radius);
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: capitalize;
  ${(p) => (p.$statusActive) && css`
    background-color: rgba(34, 197, 94, 0.1);
    color: var(--success);
  `}
  ${(p) => (!p.$statusActive && p.$statusExpiringSoon) && css`
    background-color: rgba(245, 158, 11, 0.1);
    color: var(--warning-subtle-foreground);
  `}
  ${(p) => (!p.$statusActive && !p.$statusExpiringSoon) && css`
    background-color: rgba(239, 68, 68, 0.1);
    color: var(--destructive);
  `}
`;


export const Stack = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  @media (width >= 48rem) {
    gap: 2rem;
  }
`;

export const Row3 = styled(Box)`
  display: flex;
  gap: 0.5rem;
  align-items: center;
`;

/** Filters and Add Part, at the right end of the search row. Hidden on phones. */
export const StyledBox4 = styled(Box4)`
  position: relative;
  flex: 1;
  max-width: 320px;
`;

export const StyledInput = styled(Input)`
  width: 100%;
`;

export const StyledBox = styled(Box)`
  overflow-x: auto;
`;

export const Stack2 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

export const StyledLabel = styled(Label)`
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--foreground);
`;

/** Four words side by side need the whole width of the filter pop-up. */
export const WideField = styled(FormField)`
  grid-column: 1 / -1;
`;
