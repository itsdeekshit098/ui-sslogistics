"use client";

import styled, { css } from "styled-components";
import { List, ListItem } from "@ui/components/list";
import { Text } from "@ui/components/text";
import { Box } from "@ui/components/box";
import { ButtonBase } from "@ui/components/buttonBase";

export const StyledList = styled(List)`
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
`;

export const Row = styled(Text)`
  display: inline-flex;
  height: 2.25rem;
  width: 2.25rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius);
  background-color: var(--muted);
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--muted-foreground);
`;

export const Box2 = styled(Box)`
  min-width: 10rem;
  flex: 1;
`;

export const Box3 = styled(Box)`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--foreground);
`;

export const Row2 = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--muted-foreground);
`;

export const Row3 = styled(Box)`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 0.75rem;
`;

export const Row4 = styled(ButtonBase)<{ $present?: boolean }>`
  display: inline-flex;
  height: 2.25rem;
  width: 6rem;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
  ${(p) => (!p.$present) && css`
    background-color: var(--card);
  `}
  ${(p) => (p.$present) && css`
    background-color: var(--success);
  `}
  padding-inline: 0.75rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 600;
  font-weight: 600;
  ${(p) => (!p.$present) && css`
    color: var(--muted-foreground);
  `}
  ${(p) => (p.$present) && css`
    color: var(--success-foreground);
  `}
  transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  &:first-child {
    border-left-style: var(--tw-border-style);
    border-left-width: 0px;
  }
  &:focus-visible {
    position: relative;
  }
  &:focus-visible {
    z-index: 10;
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
  ${(p) => (!p.$present) && css`
    &:enabled {
      &:hover {
        @media (hover: hover) {
          background-color: var(--muted);
        }
      }
    }
    &:enabled {
      &:hover {
        @media (hover: hover) {
          color: var(--foreground);
        }
      }
    }
  `}
  &:disabled {
    cursor: not-allowed;
  }
  &:disabled {
    opacity: 60%;
  }
`;

export const Row5 = styled(Box)`
  display: inline-flex;
  overflow: hidden;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
  background-color: var(--card);
`;

export const Row6 = styled(ButtonBase)<{ $full?: boolean }>`
  display: inline-flex;
  height: 2.25rem;
  width: 6rem;
  align-items: center;
  justify-content: center;
  border-left-style: var(--tw-border-style);
  border-left-width: 1px;
  border-color: var(--border);
  ${(p) => (p.$full) && css`
    background-color: var(--success);
  `}
  padding-inline: 0.75rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 600;
  font-weight: 600;
  ${(p) => (!p.$full) && css`
    color: var(--muted-foreground);
  `}
  ${(p) => (p.$full) && css`
    color: var(--success-foreground);
  `}
  transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  &:first-child {
    border-left-style: var(--tw-border-style);
    border-left-width: 0px;
  }
  &:focus-visible {
    position: relative;
  }
  &:focus-visible {
    z-index: 10;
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
  ${(p) => (!p.$full) && css`
    &:enabled {
      &:hover {
        @media (hover: hover) {
          background-color: var(--muted);
        }
      }
    }
    &:enabled {
      &:hover {
        @media (hover: hover) {
          color: var(--foreground);
        }
      }
    }
  `}
  &:disabled {
    cursor: not-allowed;
  }
  &:disabled {
    opacity: 60%;
  }
`;

export const Row7 = styled(ButtonBase)<{ $on?: boolean }>`
  display: inline-flex;
  height: 2.25rem;
  width: 2.75rem;
  align-items: center;
  justify-content: center;
  border-left-style: var(--tw-border-style);
  border-left-width: 1px;
  border-color: var(--border);
  ${(p) => (p.$on) && css`
    background-color: var(--success-subtle);
  `}
  padding-inline: 0rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 600;
  font-weight: 600;
  ${(p) => (!p.$on) && css`
    color: var(--muted-foreground);
  `}
  ${(p) => (p.$on) && css`
    color: var(--success-subtle-foreground);
  `}
  transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  &:first-child {
    border-left-style: var(--tw-border-style);
    border-left-width: 0px;
  }
  &:focus-visible {
    position: relative;
  }
  &:focus-visible {
    z-index: 10;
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
  ${(p) => (!p.$on) && css`
    &:enabled {
      &:hover {
        @media (hover: hover) {
          background-color: var(--muted);
        }
      }
    }
    &:enabled {
      &:hover {
        @media (hover: hover) {
          color: var(--foreground);
        }
      }
    }
  `}
  &:disabled {
    cursor: not-allowed;
  }
  &:disabled {
    opacity: 60%;
  }
`;

export const Row8 = styled(ButtonBase)`
  display: inline-flex;
  height: 2.25rem;
  width: 2.25rem;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius);
  color: var(--muted-foreground);
  transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  &:hover {
    @media (hover: hover) {
      background-color: var(--muted);
    }
  }
  &:hover {
    @media (hover: hover) {
      color: var(--foreground);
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
  &:disabled {
    pointer-events: none;
  }
  &:disabled {
    opacity: 40%;
  }
`;

export const Row9 = styled(ButtonBase)<{ $statusHOLIDAY?: boolean; $statusStatus?: boolean; $statusABSENT?: boolean }>`
  display: inline-flex;
  height: 2.25rem;
  ${(p) => (!p.$statusHOLIDAY) && css`
    width: 4.5rem;
  `}
  ${(p) => (p.$statusHOLIDAY) && css`
    width: 5.5rem;
  `}
  align-items: center;
  justify-content: center;
  border-left-style: var(--tw-border-style);
  border-left-width: 1px;
  border-color: var(--border);
  ${(p) => (p.$statusStatus && p.$statusABSENT) && css`
    background-color: var(--destructive-subtle);
  `}
  ${(p) => (p.$statusStatus && !p.$statusABSENT) && css`
    background-color: var(--warning-subtle);
  `}
  padding-inline: 0.75rem;
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 600;
  font-weight: 600;
  ${(p) => (p.$statusStatus && p.$statusABSENT) && css`
    color: var(--destructive-subtle-foreground);
  `}
  ${(p) => (!p.$statusStatus) && css`
    color: var(--muted-foreground);
  `}
  ${(p) => (p.$statusStatus && !p.$statusABSENT) && css`
    color: var(--warning-subtle-foreground);
  `}
  transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
  &:first-child {
    border-left-style: var(--tw-border-style);
    border-left-width: 0px;
  }
  &:focus-visible {
    position: relative;
  }
  &:focus-visible {
    z-index: 10;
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
  ${(p) => (!p.$statusStatus) && css`
    &:enabled {
      &:hover {
        @media (hover: hover) {
          background-color: var(--muted);
        }
      }
    }
    &:enabled {
      &:hover {
        @media (hover: hover) {
          color: var(--foreground);
        }
      }
    }
  `}
  &:disabled {
    cursor: not-allowed;
  }
  &:disabled {
    opacity: 60%;
  }
`;

export const Stack = styled(List)`
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
`;

export const Row10 = styled(ListItem)<{ $isMarkedMark?: boolean }>`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem;
  border-radius: var(--m-radius-card);
  border-style: var(--tw-border-style);
  border-width: 1px;
  ${(p) => (p.$isMarkedMark) && css`
    border-color: var(--border);
  `}
  ${(p) => (!p.$isMarkedMark) && css`
    border-color: var(--warning);
    @supports (color: color-mix(in lab, red, red)) {
      border-color: color-mix(in oklab, var(--warning) 55%, transparent);
    }
  `}
  background-color: var(--card);
  padding-block: 0.25rem;
  padding-right: 0.25rem;
  padding-left: 0.125rem;
`;

export const Row11 = styled(ButtonBase)`
  display: flex;
  height: 46px;
  width: 46px;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  &:disabled {
    opacity: 60%;
  }
`;

export const Row12 = styled(Text)<{ $statusPRESENT?: boolean; $notPresentPartial?: boolean; $present?: boolean; $partial?: boolean }>`
  display: flex;
  height: 26px;
  width: 26px;
  align-items: center;
  justify-content: center;
  border-radius: calc(infinity * 1px);
  border-style: var(--tw-border-style);
  border-width: 2px;
  ${(p) => (p.$statusPRESENT) && css`
    --tw-border-style: dashed;
    border-style: dashed;
  `}
  ${(p) => (p.$notPresentPartial) && css`
    border-color: var(--muted-foreground);
    @supports (color: color-mix(in lab, red, red)) {
      border-color: color-mix(in oklab, var(--muted-foreground) 45%, transparent);
    }
  `}
  ${(p) => ((p.$present && !p.$notPresentPartial) || (p.$partial && !p.$notPresentPartial)) && css`
    border-color: var(--success);
  `}
  ${(p) => (p.$present) && css`
    background-color: var(--success);
  `}
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-leading: 1;
  line-height: 1;
  --tw-font-weight: 600;
  font-weight: 600;
  ${(p) => (p.$present && !p.$partial && !p.$notPresentPartial) && css`
    color: var(--success-foreground);
  `}
  ${(p) => (p.$partial && !p.$notPresentPartial) && css`
    color: var(--success-subtle-foreground);
  `}
  ${(p) => (p.$notPresentPartial) && css`
    color: transparent;
  `}
  transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to;
  transition-timing-function: var(--tw-ease, cubic-bezier(0.4, 0, 0.2, 1));
  transition-duration: var(--tw-duration, 150ms);
`;

export const Box4 = styled(Box)`
  min-width: 0rem;
  flex: 1;
`;

export const Box5 = styled(Box)`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 15px;
  --tw-font-weight: 600;
  font-weight: 600;
  color: var(--foreground);
`;

export const Box6 = styled(Box)<{ $isMarkedMark?: boolean }>`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12.5px;
  ${(p) => (!p.$isMarkedMark) && css`
    --tw-font-weight: 600;
    font-weight: 600;
  `}
  ${(p) => (p.$isMarkedMark) && css`
    color: var(--muted-foreground);
  `}
  ${(p) => (!p.$isMarkedMark) && css`
    color: var(--warning-subtle-foreground);
  `}
`;

export const Row13 = styled(ButtonBase)<{ $statusABSENT?: boolean }>`
  display: inline-flex;
  height: 2.5rem;
  width: 7.125rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  border-radius: 10px;
  border-style: var(--tw-border-style);
  border-width: 1px;
  ${(p) => (p.$statusABSENT) && css`
    border-color: var(--destructive);
    @supports (color: color-mix(in lab, red, red)) {
      border-color: color-mix(in oklab, var(--destructive) 35%, transparent);
    }
  `}
  ${(p) => (!p.$statusABSENT) && css`
    border-color: var(--warning);
    @supports (color: color-mix(in lab, red, red)) {
      border-color: color-mix(in oklab, var(--warning) 45%, transparent);
    }
  `}
  ${(p) => (p.$statusABSENT) && css`
    background-color: var(--destructive-subtle);
  `}
  ${(p) => (!p.$statusABSENT) && css`
    background-color: var(--warning-subtle);
  `}
  font-size: 13.5px;
  --tw-font-weight: 600;
  font-weight: 600;
  ${(p) => (p.$statusABSENT) && css`
    color: var(--destructive-subtle-foreground);
  `}
  ${(p) => (!p.$statusABSENT) && css`
    color: var(--warning-subtle-foreground);
  `}
  &:disabled {
    opacity: 60%;
  }
`;

export const Box7 = styled(Box)`
  width: 0rem;
  flex-shrink: 0;
`;

export const Row14 = styled(Box)<{ $markShifts?: boolean }>`
  display: flex;
  flex-shrink: 0;
  overflow: hidden;
  border-radius: 10px;
  border-style: var(--tw-border-style);
  border-width: 1px;
  ${(p) => (!p.$markShifts) && css`
    border-color: var(--border);
  `}
  ${(p) => (p.$markShifts) && css`
    border-color: var(--success);
    @supports (color: color-mix(in lab, red, red)) {
      border-color: color-mix(in oklab, var(--success) 30%, transparent);
    }
  `}
`;

export const Pressable = styled(ButtonBase)<{ $on?: boolean }>`
  height: 2.5rem;
  width: 38px;
  border-left-style: var(--tw-border-style);
  border-left-width: 1px;
  border-color: var(--border);
  ${(p) => (p.$on) && css`
    border-left-color: var(--success);
    @supports (color: color-mix(in lab, red, red)) {
      border-left-color: color-mix(in oklab, var(--success) 30%, transparent);
    }
  `}
  ${(p) => (!p.$on) && css`
    background-color: var(--card);
  `}
  ${(p) => (p.$on) && css`
    background-color: var(--success-subtle);
  `}
  font-size: 13.5px;
  --tw-font-weight: 600;
  font-weight: 600;
  ${(p) => (!p.$on) && css`
    color: var(--muted-foreground);
  `}
  ${(p) => (p.$on) && css`
    color: var(--success);
  `}
  &:first-child {
    border-left-style: var(--tw-border-style);
    border-left-width: 0px;
  }
  &:disabled {
    opacity: 60%;
  }
`;

export const Row15 = styled(ButtonBase)<{ $menuOpen?: boolean }>`
  display: flex;
  height: 2.75rem;
  width: 2.25rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius);
  ${(p) => (p.$menuOpen) && css`
    background-color: var(--muted);
    color: var(--foreground);
  `}
  ${(p) => (!p.$menuOpen) && css`
    color: var(--muted-foreground);
  `}
  &:disabled {
    opacity: 40%;
  }
`;

export const Row16 = styled(Box)`
  display: flex;
  width: 100%;
  flex-wrap: wrap;
  gap: 0.375rem;
  padding-right: 0.25rem;
  padding-bottom: 0.375rem;
  padding-left: 2.75rem;
`;

export const Pressable2 = styled(ButtonBase)`
  height: 2.25rem;
  flex: 1;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
  background-color: var(--card);
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--foreground);
  &:active {
    background-color: var(--muted);
  }
`;

export const Pressable3 = styled(ButtonBase)`
  height: 2.25rem;
  flex: 1;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
  background-color: var(--card);
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  --tw-font-weight: 500;
  font-weight: 500;
  color: var(--foreground);
  &:active {
    background-color: var(--muted);
  }
  &:disabled {
    opacity: 50%;
  }
`;

export const Row17 = styled(ButtonBase)`
  display: flex;
  height: 2.25rem;
  width: 2.25rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius);
  border-style: var(--tw-border-style);
  border-width: 1px;
  border-color: var(--border);
  background-color: var(--card);
  color: var(--muted-foreground);
  &:active {
    background-color: var(--muted);
  }
  &:disabled {
    opacity: 50%;
  }
`;

export const Row18 = styled(ListItem)<{ $statusABSENT?: boolean; $statusHOLIDAY?: boolean; $statusPRESENT?: boolean; $notIsMarkedMark?: boolean }>`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  column-gap: 0.75rem;
  row-gap: 0.5rem;
  border-left-style: var(--tw-border-style);
  border-left-width: 4px;
  ${(p) => (p.$statusABSENT) && css`
    border-left-color: var(--destructive);
  `}
  ${(p) => (!p.$statusABSENT && !p.$statusHOLIDAY && p.$statusPRESENT) && css`
    border-left-color: var(--success-subtle-foreground);
    @supports (color: color-mix(in lab, red, red)) {
      border-left-color: color-mix(in oklab, var(--success-subtle-foreground) 70%, transparent);
    }
  `}
  ${(p) => (!p.$statusABSENT && p.$statusHOLIDAY) && css`
    border-left-color: var(--warning);
  `}
  ${(p) => (!p.$statusABSENT && !p.$statusHOLIDAY && !p.$statusPRESENT) && css`
    border-left-color: var(--warning);
    @supports (color: color-mix(in lab, red, red)) {
      border-left-color: color-mix(in oklab, var(--warning) 70%, transparent);
    }
  `}
  ${(p) => (p.$notIsMarkedMark) && css`
    background-color: var(--warning-subtle);
    @supports (color: color-mix(in lab, red, red)) {
      background-color: color-mix(in oklab, var(--warning-subtle) 30%, transparent);
    }
  `}
  padding-block: 0.625rem;
  padding-right: 1rem;
  padding-left: 0.75rem;
  @media (width >= 40rem) {
    padding-right: 1.5rem;
  }
  @media (width >= 40rem) {
    padding-left: 1.25rem;
  }
`;
