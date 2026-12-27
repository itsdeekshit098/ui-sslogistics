"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { ButtonBase } from "@ui/components/buttonBase";
import { Text } from "@ui/components/text";
import { color, desktop } from "@ui/tokens/tokens";

export const Split = styled(Box)`
  display: grid;
  grid-template-columns: 300px minmax(0, 1fr);
  @media (width < 72rem) {
    grid-template-columns: 240px minmax(0, 1fr);
  }
`;

export const Names = styled(Box)`
  border-right: 1px solid ${color.border};
`;

export const ListName = styled(ButtonBase)`
  display: flex;
  width: 100%;
  height: 3rem;
  align-items: center;
  padding: 0 1.25rem;
  &:not(:first-child) {
    border-top: 1px solid ${desktop.lineSoft};
  }
  font-weight: 600;
  text-align: left;
  &[aria-pressed="true"] {
    background-color: ${desktop.selected};
    color: ${desktop.selectedForeground};
  }
  &:hover:not([aria-pressed="true"]) {
    background-color: ${desktop.raised};
  }
`;

export const Grow = styled(Text)`
  flex: 1;
`;

export const Panel = styled(Box)`
  display: flex;
  min-width: 0;
  min-height: 15.625rem;
  flex-direction: column;
  gap: 1rem;
  padding: 1.25rem;
`;

export const Options = styled(Box)`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(13rem, 1fr));
  gap: 0.5rem;
`;

export const AddRow = styled(Box)`
  display: flex;
  max-width: 26.25rem;
  align-items: flex-end;
  gap: 0.5rem;
  & > :first-child {
    flex: 1;
  }
`;
