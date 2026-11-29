"use client";

import styled from "styled-components";
import { Text, Heading, Paragraph } from "@ui/components/text";
import { Box } from "@ui/components/box";
import { Button } from "@ui/components/button";
import { CardHeader, CardTitle, CardContent } from "@ui/components/card";
import { SearchIcon, Trash2Icon, ArrowLeftIcon, XIcon, FolderOpenIcon } from "@ui/icons";
import { Input } from "@ui/components/input";
import { ModalContent } from "@ui/components/modal";
import { Spinner } from "@ui/components/spinner";
import { SelectTrigger } from "@ui/components/select";
import { Label } from "@ui/components/label";

export const Text2 = styled(Text)`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const Row = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.375rem;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Text3 = styled(Text)`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  white-space: nowrap;
  color: var(--muted-foreground);
`;

export const Box2 = styled(Box)`
  width: 100%;
  @media (width >= 40rem) {
    max-width: 40rem;
  }
  @media (width >= 48rem) {
    max-width: 48rem;
  }
  @media (width >= 64rem) {
    max-width: 64rem;
  }
  @media (width >= 80rem) {
    max-width: 80rem;
  }
  @media (width >= 96rem) {
    max-width: 96rem;
  }
  margin-inline: auto;
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(1.5rem * var(--tw-space-y-reverse));
    margin-block-end: calc(1.5rem * calc(1 - var(--tw-space-y-reverse)));
  }
  @media (width >= 48rem) {
    :where(& > :not(:last-child)) {
      --tw-space-y-reverse: 0;
      margin-block-start: calc(2rem * var(--tw-space-y-reverse));
      margin-block-end: calc(2rem * calc(1 - var(--tw-space-y-reverse)));
    }
  }
  [data-ui="card-cell"] & {
    max-width: none !important;
    overflow: visible !important;
    text-overflow: clip !important;
  }
`;

export const VehiclesBackBtn = styled(Button)`
  margin-bottom: 0.5rem;
  margin-left: -0.5rem;
  width: fit-content;
  color: var(--muted-foreground);
  &:hover {
    @media (hover: hover) {
      color: var(--foreground);
    }
  }
  @media (width < 48rem) {
    display: none;
  }
`;

export const StyledCardHeader = styled(CardHeader)`
  padding: 1rem;
  @media (width >= 40rem) {
    padding: 1.5rem;
  }
  @media (width >= 48rem) {
    padding: 1.5rem;
  }
`;

export const Stack = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  @media (width >= 40rem) {
    flex-direction: row;
  }
  @media (width >= 40rem) {
    align-items: center;
  }
  @media (width >= 40rem) {
    justify-content: space-between;
  }
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const StyledCardTitle = styled(CardTitle)`
  font-size: 1.125rem;
  line-height: var(--tw-leading, calc(1.75 / 1.125));
  @media (width >= 48rem) {
    font-size: 1.25rem;
    line-height: var(--tw-leading, calc(1.75 / 1.25));
  }
`;

export const Text4 = styled(Text)`
  margin-left: 0.5rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 400;
  font-weight: 400;
  color: var(--muted-foreground);
`;

export const Row2 = styled(Box)`
  display: flex;
  width: 100%;
  flex-direction: row;
  gap: 0.5rem;
  @media (width >= 40rem) {
    width: auto;
  }
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Box3 = styled(Box)`
  position: relative;
  min-width: 0rem;
  flex: 1;
  @media (width >= 40rem) {
    width: 16rem;
  }
  @media (width >= 40rem) {
    flex: none;
  }
`;

export const StyledSearchIcon = styled(SearchIcon)`
  position: absolute;
  top: calc(1/2 * 100%);
  left: 0.75rem;
  --tw-translate-y: calc(calc(1/2 * 100%) * -1);
  translate: var(--tw-translate-x) var(--tw-translate-y);
  color: var(--muted-foreground);
`;

export const VehiclesSearchInput = styled(Input)`
  padding-right: 2rem;
  padding-left: 2.25rem;
`;

export const VehiclesSearchClearBtn = styled(Button)`
  position: absolute;
  top: calc(1/2 * 100%);
  right: 0.5rem;
  height: auto;
  width: auto;
  --tw-translate-y: calc(calc(1/2 * 100%) * -1);
  translate: var(--tw-translate-x) var(--tw-translate-y);
  padding: 0.25rem;
  color: var(--muted-foreground);
  &:hover {
    @media (hover: hover) {
      color: var(--foreground);
    }
  }
`;

export const StyledButton = styled(Button)`
  flex-shrink: 0;
  gap: 0.5rem;
  @media (width < 40rem) {
    height: 2.75rem;
  }
  @media (width < 40rem) {
    gap: 0.375rem;
  }
  @media (width < 40rem) {
    padding-inline: 0.75rem;
  }
`;

export const Text5 = styled(Text)`
  @media (width < 40rem) {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
    border-width: 0;
  }
`;

export const VehiclesFilterClearBtn = styled(Button)`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
`;

export const StyledCardContent = styled(CardContent)`
  padding: 1rem;
  padding-top: 0rem;
  @media (width >= 40rem) {
    padding: 1.5rem;
  }
  @media (width >= 40rem) {
    padding-top: 0rem;
  }
  @media (width >= 48rem) {
    padding: 1.5rem;
  }
  @media (width >= 48rem) {
    padding-top: 0rem;
  }
`;

export const Text6 = styled(Text)`
  --tw-font-weight: 500;
  font-weight: 500;
`;

export const Row3 = styled(Box)`
  display: flex;
  gap: 0.5rem;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Box4 = styled(Box)`
  padding-inline: 1rem;
  padding-bottom: 1rem;
  @media (width < 48rem) {
    padding: 0rem;
  }
  @media (width >= 48rem) {
    padding-inline: 1.5rem;
  }
`;

export const StyledModalContent = styled(ModalContent)`
  max-width: 28rem;
  border-radius: var(--radius);
  padding: 1.5rem;
  @media (width >= 40rem) {
    border-radius: var(--radius);
  }
  [data-ui="card-cell"] & {
    max-width: none !important;
    overflow: visible !important;
    text-overflow: clip !important;
  }
`;

export const Stack2 = styled(Box)`
  display: flex;
  flex-direction: column;
  align-items: center;
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(1rem * var(--tw-space-y-reverse));
    margin-block-end: calc(1rem * calc(1 - var(--tw-space-y-reverse)));
  }
  text-align: center;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Box5 = styled(Box)`
  border-radius: var(--radius);
  background-color: var(--destructive);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--destructive) 10%, transparent);
  }
  padding: 0.75rem;
`;

export const StyledTrash2Icon = styled(Trash2Icon)`
  color: var(--destructive);
`;

export const Heading2 = styled(Heading)`
  font-size: 1.125rem;
  line-height: var(--tw-leading, calc(1.75 / 1.125));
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

export const Box6 = styled(Box)`
  width: 100%;
  border-radius: var(--radius);
  background-color: var(--muted);
  padding: 0.75rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--foreground);
`;

export const Paragraph3 = styled(Paragraph)`
  --tw-font-weight: 500;
  font-weight: 500;
`;

export const Paragraph4 = styled(Paragraph)`
  color: var(--muted-foreground);
`;

export const Row4 = styled(Box)`
  display: flex;
  width: 100%;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.5rem;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--destructive);
  @supports (color: color-mix(in lab, red, red)) {
    border-color: color-mix(in oklab, var(--destructive) 20%, transparent);
  }
  background-color: var(--destructive);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--destructive) 10%, transparent);
  }
  padding: 0.5rem;
  text-align: left;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--destructive);
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const Text7 = styled(Text)`
  flex: 1;
`;

export const StyledButton2 = styled(Button)`
  height: auto;
  width: auto;
  flex-shrink: 0;
  cursor: pointer;
  align-self: center;
  padding: 0.25rem;
  color: var(--destructive);
  &:hover {
    @media (hover: hover) {
      background-color: var(--destructive);
      @supports (color: color-mix(in lab, red, red)) {
        background-color: color-mix(in oklab, var(--destructive) 20%, transparent);
      }
    }
  }
  &:hover {
    @media (hover: hover) {
      color: var(--destructive);
    }
  }
  &:focus {
    --tw-outline-style: none;
    outline-style: none;
  }
`;

export const Row5 = styled(Box)`
  display: flex;
  width: 100%;
  gap: 0.75rem;
  [data-ui="card-cell"] &:not(:has(> svg)) {
    flex-wrap: wrap;
  }
  [data-ui="card-cell"] &:has(> svg) > :not(svg) {
    min-width: 0;
  }
`;

export const StyledButton3 = styled(Button)`
  flex: 1;
`;

export const StyledSpinner = styled(Spinner)`
  margin-right: 0.5rem;
`;

export const StyledSelectTrigger = styled(SelectTrigger)`
  background-color: var(--background);
`;

export const StyledArrowLeftIcon = styled(ArrowLeftIcon)`
  margin-right: 0.5rem;
`;

export const Row6 = styled(Text)`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.25rem;
  height: 1.25rem;
  border-radius: var(--badge-radius);
  background-color: var(--primary);
  color: var(--primary-foreground);
  font-size: 0.6875rem;
  font-weight: 600;
  margin-left: 0.375rem;
`;

export const StyledXIcon = styled(XIcon)`
  margin-right: 0.25rem;
`;

export const Row7 = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.625rem;
`;

export const StyledText = styled(Text)`
  font-weight: 500;
  min-width: 0;
`;

export const StyledFolderOpenIcon = styled(FolderOpenIcon)`
  margin-right: 0.5rem;
`;

export const Stack3 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

export const StyledLabel = styled(Label)`
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--foreground);
`;
