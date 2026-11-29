"use client";

import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import { Heading, Text } from "@ui/components/text";
import { Button } from "@ui/components/button";
import { SelectTrigger } from "@ui/components/select";
import { PlusIcon, PackageIcon, SlidersHorizontalIcon, SearchIcon } from "@ui/icons";
import { Input } from "@ui/components/input";
import { Label } from "@ui/components/label";

export const Box2 = styled(Box)`
  @media (width >= 48rem) {
    padding: 1.5rem;
  }
`;

export const Box3 = styled(Box)`
  @media (width < 48rem) {
    display: none !important;
  }
`;

export const Heading2 = styled(Heading)`
  @media (width < 48rem) {
    display: none;
  }
`;

export const Text2 = styled(Text)`
  @media (width < 48rem) {
    display: none;
  }
`;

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

export const StyledButton = styled(Button)`
  height: 2.75rem;
  flex-shrink: 0;
  gap: 0.375rem;
  padding-inline: 0.75rem;
  @media (width >= 48rem) {
    display: none;
  }
`;

export const StyledSelectTrigger = styled(SelectTrigger)`
  background-color: var(--background);
`;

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

export const StyledText = styled(Text)`
  display: -webkit-box;
  -webkit-line-clamp: 2px;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: normal;
  max-width: 200px;
`;

export const StyledButton2 = styled(Button)<{ $refDataError?: boolean }>`
  ${(p) => (p.$refDataError) && css`
    pointer-events: none;
  `}
`;

export const StyledPlusIcon = styled(PlusIcon)`
  margin-right: 0.375rem;
`;

export const Stack = styled(Box2)`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

export const Row2 = styled(Box3)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
`;

export const StyledHeading2 = styled(Heading2)`
  font-size: 1.5rem;
  font-weight: 600;
`;

export const StyledPackageIcon = styled(PackageIcon)`
  margin-right: 0.5rem;
  vertical-align: middle;
`;

export const Row3 = styled(Box)`
  display: flex;
  gap: 0.5rem;
  align-items: center;
`;

export const StyledSlidersHorizontalIcon = styled(SlidersHorizontalIcon)`
  margin-right: 0.375rem;
`;

export const Row4 = styled(Text)`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 1.25rem;
  height: 1.25rem;
  border-radius: var(--badge-radius);
  font-size: 0.625rem;
  font-weight: 600;
  background-color: var(--primary);
  color: var(--primary-foreground);
  margin-left: 0.375rem;
  padding: 0.125rem 0.375rem;
`;

export const StyledText2 = styled(Text)`
  cursor: not-allowed;
  display: inline-block;
`;

export const StyledBox4 = styled(Box4)`
  position: relative;
  flex: 1;
  max-width: 320px;
`;

export const StyledSearchIcon = styled(SearchIcon)`
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--muted-foreground);
`;

export const StyledInput = styled(Input)`
  padding-left: 2.25rem;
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
