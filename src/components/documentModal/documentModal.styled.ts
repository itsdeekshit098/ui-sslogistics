"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { ModalContent } from "@ui/components/modal";
import { Button } from "@ui/components/button";
import { Heading, Text, Paragraph } from "@ui/components/text";
import { FileInput } from "@ui/components/fileInput";
import { UploadCloudIcon, EyeIcon } from "@ui/icons";

export const StyledModalContent = styled(ModalContent)`
  width: 95vw;
  max-width: 44rem;
  overflow: hidden;
  border-radius: var(--radius);
  padding: 0rem;
  @media (width >= 40rem) {
    border-radius: var(--radius);
  }
`;

export const Box2 = styled(Box)`
  max-height: 85vh;
  overflow-y: auto;
  padding: 1rem;
  @media (width >= 48rem) {
    padding: 1.5rem;
  }
`;

export const Row2 = styled(Box)`
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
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
  padding-inline: 1rem;
  padding-block: 0.75rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--destructive);
`;

export const StyledButton = styled(Button)`
  cursor: pointer;
  font-size: 1.125rem;
  line-height: var(--tw-leading, calc(1.75 / 1.125));
  --tw-leading: 1;
  line-height: 1;
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--destructive);
  @supports (color: color-mix(in lab, red, red)) {
    color: color-mix(in oklab, var(--destructive) 70%, transparent);
  }
  &:hover {
    @media (hover: hover) {
      color: var(--destructive);
    }
  }
`;

export const Grid = styled(Box)`
  display: grid;
  grid-template-columns: repeat(1, minmax(0, 1fr));
  align-items: flex-start;
  gap: 0.75rem;
  padding-block: 1rem;
  @media (width >= 40rem) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  @media (width >= 48rem) {
    gap: 1rem;
  }
`;

export const Stack = styled(Box)`
  display: flex;
  flex-direction: column;
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(0.75rem * var(--tw-space-y-reverse));
    margin-block-end: calc(0.75rem * calc(1 - var(--tw-space-y-reverse)));
  }
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  background-color: var(--card);
  padding: 0.75rem;
  --tw-shadow: var(--shadow-sm);
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  @media (width >= 48rem) {
    padding: 1rem;
  }
`;

export const Row3 = styled(Heading)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 500;
  font-weight: 500;
  @media (width >= 48rem) {
    font-size: 1rem;
    line-height: var(--tw-leading, calc(1.5 / 1));
  }
`;

export const Box3 = styled(Box)`
  margin-top: auto;
  height: 88px;
  width: 100%;
`;

export const Row4 = styled(Box)`
  display: flex;
  height: 88px;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: oklch(92.5% 0.084 155.995);
  background-color: oklch(98.2% 0.018 155.826);
  padding-inline: 0.75rem;
  &:is(.dark *) {
    border-color: color-mix(in srgb, oklch(39.3% 0.095 152.535) 50%, transparent);
    @supports (color: color-mix(in lab, red, red)) {
      border-color: color-mix(in oklab, oklch(39.3% 0.095 152.535) 50%, transparent);
    }
  }
  &:is(.dark *) {
    background-color: color-mix(in srgb, oklch(26.6% 0.065 152.934) 30%, transparent);
    @supports (color: color-mix(in lab, red, red)) {
      background-color: color-mix(in oklab, oklch(26.6% 0.065 152.934) 30%, transparent);
    }
  }
`;

export const ComponentsDocumentModalDocumentModalButton1 = styled(Button)`
  border-color: oklch(92.5% 0.084 155.995);
  background-color: #fff;
  color: oklch(52.7% 0.154 150.069);
  &:hover {
    @media (hover: hover) {
      background-color: oklch(96.2% 0.044 156.743);
    }
  }
  &:is(.dark *) {
    border-color: color-mix(in srgb, oklch(39.3% 0.095 152.535) 50%, transparent);
    @supports (color: color-mix(in lab, red, red)) {
      border-color: color-mix(in oklab, oklch(39.3% 0.095 152.535) 50%, transparent);
    }
  }
  &:is(.dark *) {
    background-color: #000;
  }
  &:is(.dark *) {
    color: oklch(79.2% 0.209 151.711);
  }
  &:is(.dark *) {
    &:hover {
      @media (hover: hover) {
        background-color: color-mix(in srgb, oklch(39.3% 0.095 152.535) 40%, transparent);
        @supports (color: color-mix(in lab, red, red)) {
          background-color: color-mix(in oklab, oklch(39.3% 0.095 152.535) 40%, transparent);
        }
      }
    }
  }
`;

export const ComponentsDocumentModalDocumentModalButton2 = styled(Button)`
  border-color: var(--destructive);
  @supports (color: color-mix(in lab, red, red)) {
    border-color: color-mix(in oklab, var(--destructive) 30%, transparent);
  }
  background-color: #fff;
  color: var(--destructive);
  &:hover {
    @media (hover: hover) {
      border-color: var(--destructive);
      @supports (color: color-mix(in lab, red, red)) {
        border-color: color-mix(in oklab, var(--destructive) 50%, transparent);
      }
    }
  }
  &:hover {
    @media (hover: hover) {
      background-color: var(--destructive);
      @supports (color: color-mix(in lab, red, red)) {
        background-color: color-mix(in oklab, var(--destructive) 10%, transparent);
      }
    }
  }
  &:hover {
    @media (hover: hover) {
      color: var(--destructive);
    }
  }
  &:is(.dark *) {
    background-color: #000;
  }
`;

export const Stack2 = styled(Box)`
  position: relative;
  display: flex;
  height: 88px;
  width: 100%;
  cursor: pointer;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 2px;
  --tw-border-style: dashed;
  border-style: dashed;
  border-color: var(--muted-foreground);
  @supports (color: color-mix(in lab, red, red)) {
    border-color: color-mix(in oklab, var(--muted-foreground) 25%, transparent);
  }
  transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  &:hover {
    @media (hover: hover) {
      background-color: var(--muted);
      @supports (color: color-mix(in lab, red, red)) {
        background-color: color-mix(in oklab, var(--muted) 50%, transparent);
      }
    }
  }
`;

export const StyledFileInput = styled(FileInput)`
  position: absolute;
  inset: 0rem;
  height: 100%;
  width: 100%;
  cursor: pointer;
  opacity: 0%;
`;

export const StyledUploadCloudIcon = styled(UploadCloudIcon)`
  margin-bottom: 0.25rem;
  height: 1.5rem;
  width: 1.5rem;
  color: var(--muted-foreground);
`;

export const Text2 = styled(Text)`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const Stack3 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  padding-top: 0.25rem;
`;

export const Row5 = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

export const Box4 = styled(Box)`
  width: 2.5rem;
  flex-shrink: 0;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const Paragraph2 = styled(Paragraph)`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const StyledEyeIcon = styled(EyeIcon)`
  margin-right: 0.5rem;
`;

/* One paper's sheet (a phone opens it from a vehicle's Papers tile). */
export const UploadChoices = styled(Box)`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.625rem;
`;

export const UploadChoice = styled(Box)<{ $busy: boolean }>`
  position: relative;
  display: flex;
  min-height: 5.5rem;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.375rem;
  border-radius: var(--m-radius-control, var(--radius));
  border: 1px dashed color-mix(in oklab, var(--primary) 45%, var(--border));
  color: var(--primary-text);
  font-weight: 600;
  opacity: ${({ $busy }) => ($busy ? 0.6 : 1)};
`;

export const DateGrid = styled(Box)`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.625rem;
`;

/** "Delete this paper": an outlined button in red, at the foot of one paper's sheet. */
export const DeleteButton = styled(Button)`
  width: 100%;
  gap: 0.375rem;
  color: var(--destructive);
  border-color: color-mix(in oklab, var(--destructive) 35%, var(--border));
`;

export const DeleteNote = styled(Paragraph)`
  margin-top: -0.375rem;
  text-align: center;
  font-size: var(--m-text-caption);
  line-height: var(--m-leading-caption);
  color: var(--muted-foreground);
`;

/** One paper on file: a tile saying what kind of file, its name and how long it is valid. */
export const FileHead = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

export const FileTile = styled(Box)<{ $pdf: boolean }>`
  display: flex;
  flex: none;
  width: 3.5rem;
  height: 4.25rem;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.125rem;
  border-radius: var(--m-radius-control);
  color: ${({ $pdf }) => ($pdf ? "var(--destructive)" : "var(--primary-text)")};
  background-color: ${({ $pdf }) =>
    $pdf ? "var(--destructive-subtle)" : "color-mix(in oklab, var(--primary) 12%, var(--card))"};
`;

export const FileKind = styled(Text)`
  font-size: 0.625rem;
  font-weight: 700;
  letter-spacing: 0.025rem;
`;

export const FileText = styled(Box)`
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 0.125rem;
`;

export const FileTitle = styled(Text)`
  font-size: var(--m-text-row);
  line-height: var(--m-leading-row);
  font-weight: 600;
  overflow-wrap: anywhere;
`;

export const FileLine = styled(Text)`
  font-size: var(--m-text-secondary);
  line-height: var(--m-leading-secondary);
  color: var(--muted-foreground);
`;

export const FileButtons = styled(Box)`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem;
  margin-top: 0.75rem;

  & > button {
    gap: 0.375rem;
  }
`;

export const CardHeading = styled(Heading)`
  margin-bottom: 0.75rem;
  font-size: var(--m-text-section);
  line-height: var(--m-leading-section);
  font-weight: 600;
`;
