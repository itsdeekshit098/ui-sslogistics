"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { List, ListItem } from "@ui/components/list";
import { FileInput } from "@ui/components/fileInput";
import { Text } from "@ui/components/text";

export const PaperList = styled(List)`
  margin: 0;
  padding: 0;
  list-style: none;
`;

export const PaperRow = styled(ListItem)`
  display: grid;
  grid-template-columns: 1.25rem minmax(0, 1fr) auto 6rem;
  align-items: center;
  gap: 1rem;
  padding-block: 0.75rem;
  border-top: 1px solid var(--d-line-soft);
  &:first-child {
    border-top: 0;
  }
  & > svg {
    color: var(--muted-foreground);
  }
`;

export const PaperState = styled(Text)`
  display: inline-flex;
`;

export const Drop = styled(Box)<{ $busy: boolean }>`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.375rem;
  min-height: 7.5rem;
  padding: 1rem;
  text-align: center;
  border: 1.5px dashed var(--input);
  border-radius: var(--d-radius-box);
  background-color: var(--d-foot);
  opacity: ${(p) => (p.$busy ? 0.6 : 1)};
  &:hover {
    border-color: var(--primary);
  }
  &:focus-within {
    outline: 2px solid var(--ring);
    outline-offset: 2px;
  }
`;

export const DropInput = styled(FileInput)`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
`;

export const DropTitle = styled(Text)`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  color: var(--d-selected-foreground);
`;

export const Small = styled(Text)`
  font-size: 0.8125rem;
  line-height: 1.125rem;
  color: var(--muted-foreground);
`;

export const Dates = styled(Box)`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
`;

export const BoxButtons = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.25rem;
`;
