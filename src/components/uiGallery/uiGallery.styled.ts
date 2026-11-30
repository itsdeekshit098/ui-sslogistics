"use client";

import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import { Heading, Preformatted, Paragraph } from "@ui/components/text";
import { SearchIcon } from "@ui/icons";
import { Input } from "@ui/components/input";
import { ButtonBase } from "@ui/components/buttonBase";

export const Stack = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

export const UiGalleryStage = styled(Box)<{ $storyWide?: boolean }>`
  display: flex;
  min-height: 12rem;
  ${(p) => (!p.$storyWide) && css`
    align-items: center;
  `}
  ${(p) => (p.$storyWide) && css`
    align-items: flex-start;
  `}
  ${(p) => (!p.$storyWide) && css`
    justify-content: center;
  `}
  ${(p) => (p.$storyWide) && css`
    justify-content: flex-start;
  `}
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
  background-color: var(--card);
  padding: 2rem;
`;

export const Stack2 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

export const Heading2 = styled(Heading)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--muted-foreground);
`;

export const Box2 = styled(Box)`
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
  background-color: var(--card);
  padding: 1.5rem;
`;

export const UiGalleryCode = styled(Preformatted)`
  overflow-x: auto;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
  background-color: var(--muted);
  padding: 1rem;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono",
      "Courier New", monospace;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-leading: 1.5rem;
  line-height: 1.5rem;
  color: var(--foreground);
`;

export const Grid = styled(Box)`
  display: grid;
  min-height: calc(100vh - 8rem);
  grid-template-columns: repeat(1, minmax(0, 1fr));
  gap: 1.5rem;
  @media (width >= 48rem) {
    grid-template-columns: 14rem minmax(0,1fr);
  }
  @media (width >= 80rem) {
    grid-template-columns: 14rem minmax(0,1fr) 20rem;
  }
`;

export const Stack3 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  @media (width >= 48rem) {
    position: sticky;
  }
  @media (width >= 48rem) {
    top: 1rem;
  }
  @media (width >= 48rem) {
    max-height: calc(100vh - 6rem);
  }
  @media (width >= 48rem) {
    align-self: flex-start;
  }
  @media (width >= 48rem) {
    overflow-y: auto;
  }
`;

export const Box3 = styled(Box)`
  position: relative;
`;

export const StyledSearchIcon = styled(SearchIcon)`
  pointer-events: none;
  position: absolute;
  top: calc(1/2 * 100%);
  left: 0.75rem;
  --tw-translate-y: calc(calc(1/2 * 100%) * -1);
  translate: var(--tw-translate-x) var(--tw-translate-y);
  color: var(--muted-foreground);
`;

export const StyledInput = styled(Input)`
  padding-left: 2.25rem;
`;

export const Paragraph2 = styled(Paragraph)`
  padding-inline: 0.25rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--muted-foreground);
`;

export const Stack4 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`;

export const Heading3 = styled(Heading)`
  padding-inline: 0.75rem;
  padding-bottom: 0.25rem;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--muted-foreground);
`;

export const Pressable = styled(ButtonBase)<{ $storyId?: boolean }>`
  border-radius: var(--radius);
  ${(p) => (p.$storyId) && css`
    background-color: var(--accent);
  `}
  padding-inline: 0.75rem;
  padding-block: 0.5rem;
  text-align: left;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  ${(p) => (p.$storyId) && css`
    --tw-font-weight: 500;
    font-weight: 500;
    color: var(--accent-foreground);
  `}
  ${(p) => (!p.$storyId) && css`
    color: var(--muted-foreground);
  `}
  transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  ${(p) => (!p.$storyId) && css`
    &:hover {
      @media (hover: hover) {
        background-color: var(--accent);
      }
    }
    &:hover {
      @media (hover: hover) {
        color: var(--accent-foreground);
      }
    }
  `}
`;

export const UiGalleryMain = styled(Box)`
  display: flex;
  min-width: 0rem;
  flex-direction: column;
  gap: 1.5rem;
`;

export const Heading4 = styled(Heading)`
  font-size: 1.5rem;
  line-height: var(--tw-leading, calc(2 / 1.5));
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--foreground);
`;

export const Paragraph3 = styled(Paragraph)`
  max-width: 65ch;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--muted-foreground);
`;

export const Stack5 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  @media (width >= 48rem) {
    grid-column: span 2 / span 2;
  }
  @media (width >= 80rem) {
    position: sticky;
  }
  @media (width >= 80rem) {
    top: 1rem;
  }
  @media (width >= 80rem) {
    grid-column: span 1 / span 1;
  }
  @media (width >= 80rem) {
    max-height: calc(100vh - 6rem);
  }
  @media (width >= 80rem) {
    align-self: flex-start;
  }
  @media (width >= 80rem) {
    overflow-y: auto;
  }
`;

export const Row = styled(Box)`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

export const Heading5 = styled(Heading)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--foreground);
`;

export const Paragraph4 = styled(Paragraph)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--muted-foreground);
`;

export const Stack6 = styled(Box)`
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
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
  background-color: var(--card);
`;

export const Stack7 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 0.75rem;
`;

export const Box4 = styled(Box)`
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono",
      "Courier New", monospace;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;
