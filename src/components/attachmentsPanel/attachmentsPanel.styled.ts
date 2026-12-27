"use client";

import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import { FileInput } from "@ui/components/fileInput";

import { Text, Paragraph } from "@ui/components/text";
import { EmptyState } from "@ui/patterns/emptyState";
import { Image } from "@ui/components/image";
import { ButtonBase } from "@ui/components/buttonBase";
import { Anchor } from "@ui/components/anchor";
import { FileTextIcon } from "@ui/icons";
import { Button } from "@ui/components/button";
import { Frame } from "@ui/components/frame";
import { ModalContent } from "@ui/components/modal";

export const Stack = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

export const Row = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
`;

export const Box3 = styled(Box)<{ $attachmentsLoading?: boolean }>`
  ${(p) => (p.$attachmentsLoading) && css`
    display: none;
  `}
`;

export const StyledFileInput = styled(FileInput)`
  display: none;
`;

export const Row2 = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
`;

export const Text2 = styled(Text)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--muted-foreground);
`;

export const Row3 = styled(Box)`
  display: flex;
  justify-content: center;
  padding-block: 2rem;
`;

export const StyledEmptyState = styled(EmptyState)<{ $layoutGrid?: boolean }>`
  ${(p) => (p.$layoutGrid) && css`
    min-height: 16rem;
    border-radius: var(--radius);
    border-style: var(--tw-border-style);
    border-width: 1px;
    --tw-border-style: dashed;
    border-style: dashed;
    border-color: var(--border);
    background-color: var(--muted);
    @supports (color: color-mix(in lab, red, red)) {
      background-color: color-mix(in oklab, var(--muted) 20%, transparent);
    }
    padding-inline: 1.5rem;
    padding-block: 2.5rem;
    @media (width < 48rem) {
      padding: 2rem;
    }
  `}
`;

export const Grid = styled(Box)`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
  @media (width >= 40rem) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
`;

export const Box4 = styled(Box)`
  position: relative;
  aspect-ratio: 1 / 1;
  overflow: hidden;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
  background-color: var(--muted);
`;

export const StyledImage = styled(Image)`
  height: 100%;
  width: 100%;
  cursor: pointer;
  object-fit: cover;
`;

export const Stack2 = styled(ButtonBase)`
  display: flex;
  height: 100%;
  width: 100%;
  min-width: 0rem;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding-inline: 0.75rem;
  color: var(--muted-foreground);
`;

export const Text3 = styled(Text)`
  display: block;
  width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-align: center;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  /* No "…" on a phone: a long file name wraps. */
  @media (width < 48rem) {
    white-space: normal;
    overflow-wrap: anywhere;
  }
`;

export const Pressable = styled(ButtonBase)<{ $isSelected?: boolean }>`
  position: absolute;
  inset: 0rem;
  ${(p) => (p.$isSelected) && css`
    background-color: var(--primary);
    @supports (color: color-mix(in lab, red, red)) {
      background-color: color-mix(in oklab, var(--primary) 20%, transparent);
    }
  `}
`;

export const Row4 = styled(Text)<{ $isSelected?: boolean }>`
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  display: flex;
  height: 1.5rem;
  width: 1.5rem;
  align-items: center;
  justify-content: center;
  border-radius: calc(var(--radius) - 2px);
  border-style: var(--tw-border-style);
  border-width: 2px;
  ${(p) => (p.$isSelected) && css`
    border-color: var(--primary);
  `}
  ${(p) => (!p.$isSelected) && css`
    border-color: #fff;
    background-color: color-mix(in srgb, #000 30%, transparent);
    @supports (color: color-mix(in lab, red, red)) {
      background-color: color-mix(in oklab, #000 30%, transparent);
    }
  `}
  ${(p) => (p.$isSelected) && css`
    background-color: var(--primary);
    color: var(--primary-foreground);
  `}
  --tw-shadow: var(--shadow-sm);
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
`;

export const Row5 = styled(Box)<{ $selectMode?: boolean }>`
  ${(p) => (p.$selectMode) && css`
    pointer-events: none;
  `}
  position: absolute;
  inset-inline: 0rem;
  bottom: 0rem;
  display: flex;
  justify-content: flex-end;
  gap: 0.375rem;
  --tw-gradient-position: to top in oklab;
  background-image: linear-gradient(var(--tw-gradient-stops));
  --tw-gradient-from: color-mix(in srgb, #000 65%, transparent);
  @supports (color: color-mix(in lab, red, red)) {
    --tw-gradient-from: color-mix(in oklab, #000 65%, transparent);
  }
  --tw-gradient-stops: var(--tw-gradient-via-stops, var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position));
  --tw-gradient-via: color-mix(in srgb, #000 20%, transparent);
  @supports (color: color-mix(in lab, red, red)) {
    --tw-gradient-via: color-mix(in oklab, #000 20%, transparent);
  }
  --tw-gradient-via-stops: var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-via) var(--tw-gradient-via-position), var(--tw-gradient-to) var(--tw-gradient-to-position);
  --tw-gradient-stops: var(--tw-gradient-via-stops);
  --tw-gradient-to: transparent;
  --tw-gradient-stops: var(--tw-gradient-via-stops, var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position));
  padding: 0.5rem;
  padding-top: 2rem;
  ${(p) => (p.$selectMode) && css`
    opacity: 0%;
  `}
  ${(p) => (!p.$selectMode) && css`
    opacity: 100%;
  `}
  transition-property: opacity;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  ${(p) => (!p.$selectMode) && css`
    @media (width >= 40rem) {
      opacity: 0%;
    }
    @media (width >= 40rem) {
      &:is(:where(.group):focus-within *) {
        opacity: 100%;
      }
    }
    @media (width >= 40rem) {
      &:is(:where(.group):hover *) {
        @media (hover: hover) {
          opacity: 100%;
        }
      }
    }
  `}
`;

export const Row6 = styled(Anchor)`
  display: inline-flex;
  height: 2rem;
  width: 2rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
  background-color: var(--background);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--background) 90%, transparent);
  }
  color: var(--foreground);
  --tw-shadow: var(--shadow-sm);
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  --tw-backdrop-blur: blur(8px);
  -webkit-backdrop-filter: var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,);
  backdrop-filter: var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,);
  transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  &:hover {
    @media (hover: hover) {
      background-color: var(--muted);
    }
  }
  &:focus-visible {
    --tw-ring-shadow: var(--tw-ring-inset,) 0 0 0 calc(2px + var(--tw-ring-offset-width)) var(--tw-ring-color, currentcolor);
    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  }
  &:focus-visible {
    --tw-ring-color: var(--ring);
  }
  &:focus-visible {
    --tw-outline-style: none;
    outline-style: none;
  }
`;

export const Row7 = styled(ButtonBase)`
  display: inline-flex;
  height: 2rem;
  width: 2rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
  background-color: var(--background);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--background) 90%, transparent);
  }
  color: var(--destructive);
  color: var(--foreground);
  --tw-shadow: var(--shadow-sm);
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  --tw-backdrop-blur: blur(8px);
  -webkit-backdrop-filter: var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,);
  backdrop-filter: var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,);
  transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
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
      background-color: var(--muted);
    }
  }
  &:focus-visible {
    --tw-ring-shadow: var(--tw-ring-inset,) 0 0 0 calc(2px + var(--tw-ring-offset-width)) var(--tw-ring-color, currentcolor);
    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  }
  &:focus-visible {
    --tw-ring-color: var(--ring);
  }
  &:focus-visible {
    --tw-outline-style: none;
    outline-style: none;
  }
`;

export const Stack3 = styled(Box)`
  display: flex;
  flex-direction: column;
  :where(& > :not(:last-child)) {
    --tw-divide-y-reverse: 0;
    border-bottom-style: var(--tw-border-style);
    border-top-style: var(--tw-border-style);
    border-top-width: calc(1px * var(--tw-divide-y-reverse));
    border-bottom-width: calc(1px * calc(1 - var(--tw-divide-y-reverse)));
  }
  :where(& > :not(:last-child)) {
    border-color: var(--border);
  }
  overflow: hidden;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
`;

export const Row8 = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
`;

export const StyledFileTextIcon = styled(FileTextIcon)`
  flex-shrink: 0;
  color: var(--muted-foreground);
`;

export const Box5 = styled(Box)`
  min-width: 0rem;
  flex: 1;
`;

export const Paragraph2 = styled(Paragraph)`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 500;
  font-weight: 500;
  /* No "…" on a phone: a long file name wraps. */
  @media (width < 48rem) {
    white-space: normal;
    overflow-wrap: anywhere;
  }
`;

export const Paragraph3 = styled(Paragraph)`
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const Row9 = styled(Box)`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 0.25rem;
`;

export const Row10 = styled(ButtonBase)`
  display: inline-flex;
  height: 2rem;
  width: 2rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
  background-color: var(--background);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--background) 90%, transparent);
  }
  color: var(--foreground);
  --tw-shadow: var(--shadow-sm);
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  --tw-backdrop-blur: blur(8px);
  -webkit-backdrop-filter: var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,);
  backdrop-filter: var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,);
  transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  &:hover {
    @media (hover: hover) {
      background-color: var(--muted);
    }
  }
  &:focus-visible {
    --tw-ring-shadow: var(--tw-ring-inset,) 0 0 0 calc(2px + var(--tw-ring-offset-width)) var(--tw-ring-color, currentcolor);
    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  }
  &:focus-visible {
    --tw-ring-color: var(--ring);
  }
  &:focus-visible {
    --tw-outline-style: none;
    outline-style: none;
  }
`;

export const Row11 = styled(Box)`
  display: flex;
  min-width: 0rem;
  align-items: center;
  gap: 0.75rem;
  border-bottom-style: var(--tw-border-style);
  border-bottom-width: 1px;
  border-color: var(--border);
  padding: 0.75rem;
  padding-right: 3.5rem;
  /* As a sheet: the standard sheet header (title 1.25rem from the edge, centred
     on the ×), with room on the right for Download and the ×. */
  @media (width < 40rem) {
    padding: 0.5rem 6.5rem 0.75rem 1.25rem;
  }
`;

export const Text4 = styled(Text)`
  min-width: 0rem;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 500;
  font-weight: 500;
  /* The sheet title used by every other phone sheet. */
  @media (width < 40rem) {
    font-size: 1.0625rem;
    line-height: 1.3;
    font-weight: 600;
  }
  /* No "…" on a phone: a long file name wraps. */
  @media (width < 48rem) {
    white-space: normal;
    overflow-wrap: anywhere;
  }
`;

export const StyledAnchor = styled(Anchor)`
  flex-shrink: 0;
  /* As a sheet: beside the ×, in the same band (the × is at 0.75rem, 2.5rem tall). */
  @media (width < 40rem) {
    position: absolute;
    top: 0.75rem;
    right: 3rem;
  }
`;

export const StyledButton = styled(Button)`
  height: 2rem;
  /* As a sheet: a plain 2.5rem icon button, the same as the × beside it. */
  @media (width < 40rem) {
    width: 2.5rem;
    height: 2.5rem;
    padding: 0;
    border-width: 0;
    background-color: transparent;
    box-shadow: none;
    opacity: 0.7;
  }
`;

export const Text5 = styled(Text)`
  display: none;
  @media (width >= 40rem) {
    display: inline;
  }
`;

export const Row12 = styled(Box)`
  position: relative;
  display: flex;
  height: min(70vh, 36rem);
  min-height: 18rem;
  align-items: center;
  justify-content: center;
  overflow: auto;
  background-color: var(--muted);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--muted) 60%, transparent);
  }
  padding: 1rem;
  /* On a phone the preview fills the sheet (see StyledModalContent). */
  @media (width < 48rem) {
    flex: 1;
    height: auto;
    min-height: 0;
    padding: 0;
  }
`;

export const Row13 = styled(Box)`
  position: absolute;
  inset: 0rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--muted);
  @supports (color: color-mix(in lab, red, red)) {
    background-color: color-mix(in oklab, var(--muted) 60%, transparent);
  }
`;

export const Row14 = styled(Box)`
  position: absolute;
  inset: 0rem;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
  text-align: center;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--muted-foreground);
`;

export const StyledImage2 = styled(Image)`
  max-height: 100%;
  max-width: 100%;
  object-fit: contain;
`;

export const StyledFrame = styled(Frame)`
  height: 70vh;
  width: 100%;
`;

export const StyledModalContent = styled(ModalContent)`
  max-width: 48rem;
  padding: 0;
  /* On a phone the modal is a sheet sized by --modal-height; a file needs
     the sheet's full height, not 70% of the screen under a header. */
  @media (width < 48rem) {
    --modal-height: 92dvh;
  }
`;

export const StyledImage22 = styled(StyledImage2)<{ $previewLoadingInline?: boolean }>`
  ${(p) => (p.$previewLoadingInline) && css`
    display: none;
  `}
  ${(p) => (!p.$previewLoadingInline) && css`
    display: block;
  `}
`;

export const StyledFrame2 = styled(StyledFrame)<{ $previewLoadingInline?: boolean }>`
  ${(p) => (p.$previewLoadingInline) && css`
    display: none;
  `}
  ${(p) => (!p.$previewLoadingInline) && css`
    display: block;
  `}
`;

export const Hint = styled(Paragraph)`
  text-align: center;
  font-size: 0.75rem;
  color: var(--muted-foreground);
`;

/* A named place for a photo, on a desktop. */
export const PlaceTile = styled(Box)<{ $busy: boolean }>`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  min-height: 8rem;
  border: 1.5px dashed var(--input);
  border-radius: var(--d-radius-box);
  background-color: var(--d-foot);
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--d-selected-foreground);
  opacity: ${(p) => (p.$busy ? 0.6 : 1)};
  &:hover {
    border-color: var(--primary);
  }
  &:focus-within {
    outline: 2px solid var(--ring);
    outline-offset: 2px;
  }
`;

/** Adds a paper to a list, from 768px: a wide box to click. */
export const AddPaper = styled(PlaceTile)`
  flex-direction: column;
  gap: 0.25rem;
  min-height: 0;
  padding: 1.25rem 1rem;
  text-align: center;
`;

export const AddPaperText = styled(Text)`
  font-size: 0.8125rem;
  font-weight: 400;
  color: var(--muted-foreground);
`;

export const PlaceInput = styled(FileInput)`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
`;

export const PlaceName = styled(Text)`
  position: absolute;
  left: 0.5rem;
  bottom: 0.5rem;
  padding: 0.125rem 0.5rem;
  border-radius: var(--radius);
  background-color: var(--card);
  font-size: 0.8125rem;
  font-weight: 600;
`;
