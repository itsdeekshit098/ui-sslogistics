"use client";

import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import { Text, Paragraph } from "@ui/components/text";
import { SelectTrigger } from "@ui/components/select";
import { Button } from "@ui/components/button";
import { Input } from "@ui/components/input";

export const Box2 = styled(Box)`
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(1rem * var(--tw-space-y-reverse));
    margin-block-end: calc(1rem * calc(1 - var(--tw-space-y-reverse)));
  }
`;

export const Grid = styled(Box)`
  display: grid;
  grid-template-columns: repeat(1, minmax(0, 1fr));
  gap: 1rem;
  @media (width >= 40rem) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

export const Box3 = styled(Box)`
  :where(& > :not(:last-child)) {
    --tw-space-y-reverse: 0;
    margin-block-start: calc(0.5rem * var(--tw-space-y-reverse));
    margin-block-end: calc(0.5rem * calc(1 - var(--tw-space-y-reverse)));
  }
`;

export const Text2 = styled(Text)`
  color: var(--destructive);
`;

export const StyledSelectTrigger = styled(SelectTrigger)<{ $errorsOwnerType?: boolean }>`
  ${(p) => (p.$errorsOwnerType) && css`
    border-color: var(--destructive);
    &:focus {
      --tw-ring-color: var(--destructive);
    }
  `}
`;

export const Paragraph2 = styled(Paragraph)`
  margin-top: 0.25rem;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
  color: var(--destructive);
`;

export const StyledSelectTrigger2 = styled(SelectTrigger)<{ $errorsOwnerName?: boolean }>`
  ${(p) => (p.$errorsOwnerName) && css`
    border-color: var(--destructive);
    &:focus {
      --tw-ring-color: var(--destructive);
    }
  `}
`;

export const StyledButton = styled(Button)`
  height: auto;
  width: fit-content;
  justify-content: flex-start;
  padding: 0rem;
  font-size: 0.75rem;
  line-height: var(--tw-leading, calc(1 / 0.75));
`;

export const StyledInput = styled(Input)<{ $errorsVehicleNumber?: boolean }>`
  ${(p) => (p.$errorsVehicleNumber) && css`
    border-color: var(--destructive);
    &:focus-visible {
      --tw-ring-color: var(--destructive);
    }
  `}
`;

export const StyledSelectTrigger3 = styled(SelectTrigger)<{ $errorsVehicleType?: boolean }>`
  ${(p) => (p.$errorsVehicleType) && css`
    border-color: var(--destructive);
    &:focus {
      --tw-ring-color: var(--destructive);
    }
  `}
`;

export const StyledSelectTrigger4 = styled(SelectTrigger)<{ $errorsTruckType?: boolean }>`
  ${(p) => (p.$errorsTruckType) && css`
    border-color: var(--destructive);
    &:focus {
      --tw-ring-color: var(--destructive);
    }
  `}
`;

export const StyledSelectTrigger5 = styled(SelectTrigger)<{ $errorsContainerLength?: boolean }>`
  ${(p) => (p.$errorsContainerLength) && css`
    border-color: var(--destructive);
    &:focus {
      --tw-ring-color: var(--destructive);
    }
  `}
`;

export const StyledSelectTrigger6 = styled(SelectTrigger)<{ $errorsAxleType?: boolean }>`
  ${(p) => (p.$errorsAxleType) && css`
    border-color: var(--destructive);
    &:focus {
      --tw-ring-color: var(--destructive);
    }
  `}
`;

export const StyledSelectTrigger7 = styled(SelectTrigger)<{ $errorsContainerBodyType?: boolean }>`
  ${(p) => (p.$errorsContainerBodyType) && css`
    border-color: var(--destructive);
    &:focus {
      --tw-ring-color: var(--destructive);
    }
  `}
`;

export const StyledInput2 = styled(Input)<{ $errorsSeatingCapacity?: boolean }>`
  ${(p) => (p.$errorsSeatingCapacity) && css`
    border-color: var(--destructive);
    &:focus-visible {
      --tw-ring-color: var(--destructive);
    }
  `}
`;
