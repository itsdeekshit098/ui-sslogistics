"use client";

import { Alert } from "@ui/components/alert";
import styled, { css } from "styled-components";
import { ButtonBase } from "@ui/components/buttonBase";
import { Button } from "@ui/components/button";
import { Box } from "@ui/components/box";
import { Label } from "@ui/components/label";
import { Text } from "@ui/components/text";
import { ModalContent } from "@ui/components/modal";
import { Input } from "@ui/components/input";
import { Textarea } from "@ui/components/textarea";

export const StyledButton = styled(Button)`
  margin-top: 0.25rem;
  width: 100%;
  justify-content: flex-start;
  color: var(--muted-foreground);
`;

export const StyledButton2 = styled(Button)`
  height: 2rem;
  width: 2rem;
  flex-shrink: 0;
  color: var(--muted-foreground);
  &:hover {
    @media (hover: hover) {
      color: var(--destructive);
    }
  }
`;

export const StyledButton3 = styled(Button)`
  margin-top: 0.5rem;
  width: 100%;
  justify-content: center;
  --tw-border-style: dashed;
  border-style: dashed;
  color: var(--muted-foreground);
  &:hover {
    @media (hover: hover) {
      border-color: var(--primary);
    }
  }
  &:hover {
    @media (hover: hover) {
      color: var(--foreground);
    }
  }
`;

export const Row = styled(Box)`
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.5rem 0.75rem;
  border-radius: var(--input-radius, 0.5rem);
  background-color: var(--muted);
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--foreground);
`;

export const Stack = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-top: 1.5rem;
`;

export const Stack2 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

export const StyledLabel = styled(Label)`
  font-size: 0.875rem;
  font-weight: 500;
`;

export const StyledText = styled(Text)`
  color: var(--destructive);
  margin-left: 0.125rem;
`;

export const StyledText2 = styled(Text)`
  font-size: 0.75rem;
  color: var(--destructive);
  margin-top: 0.125rem;
`;

export const Grid = styled(Box)`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 0.75rem;
`;

export const Row2 = styled(Box)<{ $selected?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  border: 2px solid var(--border);
  border-radius: var(--card-radius, 0.625rem);
  cursor: pointer;
  transition: color var(--motion-fast) var(--motion-ease), background-color var(--motion-fast) var(--motion-ease), border-color var(--motion-fast) var(--motion-ease), box-shadow var(--motion-fast) var(--motion-ease);
  background-color: var(--card);
  text-align: center;
  ${(p) => (p.$selected) && css`
    border-color: var(--primary);
    box-shadow: 0 0 0 1px var(--primary);
  `}
`;

export const StyledText3 = styled(Text)`
  font-weight: 600;
  font-size: 0.9375rem;
`;

export const Grid2 = styled(Box)`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
`;

export const Stack3 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
`;

export const Row3 = styled(Box)`
  display: flex;
  justify-content: flex-end;
  align-items: center;
  margin: 0;
  /* Phones: Swap sits at the end of the "To Location" label line rather than
     on a row of its own between the two fields. */
  @media (width < 48rem) {
    position: relative;
    z-index: 1;
    height: 0;
    align-items: flex-start;
  }
`;

export const Row4 = styled(ButtonBase)`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.375rem;
  height: 2rem;
  padding: 0 0.75rem;
  font-size: 0.8125rem;
  font-weight: 500;
  flex-shrink: 0;
  line-height: 1;
  /* Same corners as the inputs and buttons around it. */
  border-radius: var(--input-radius, 0.5rem);
  border: 1px solid var(--border);
  background-color: var(--card);
  color: var(--foreground);
  cursor: pointer;
  transition: color var(--motion-fast) var(--motion-ease), background-color var(--motion-fast) var(--motion-ease), border-color var(--motion-fast) var(--motion-ease), box-shadow var(--motion-fast) var(--motion-ease);
  @media (width < 48rem) {
    height: 1.75rem;
  }
`;

export const Row5 = styled(Box)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.125rem;
`;

export const Grid3 = styled(Box)`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 0.75rem;
  padding: 0.75rem;
  border: 1px solid var(--border);
  border-radius: var(--input-radius, 0.5rem);
  background-color: var(--background);
  font-size: 0.875rem;

  /* Label on the left, figure on the right, never touching. */
  & > * {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.75rem;
  }
`;

export const StyledBox = styled(Box)<{ $plain?: boolean }>`
  border: 1px solid var(--border);
  border-radius: var(--card-radius, 0.625rem);
  padding: 1rem;
  background-color: var(--background);
  ${(p) =>
    p.$plain &&
    css`
      border: 0;
      padding: 0;
      background-color: transparent;
    `}
`;

export const StyledBox2 = styled(Box)`
  font-size: 0.875rem;
  font-weight: 600;
  margin-bottom: 0.75rem;
  color: var(--foreground);
`;

export const Grid4 = styled(Box)`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 0.5rem;
  align-items: center;
  margin-bottom: 0.5rem;
`;

export const Row6 = styled(Box)`
  font-size: 0.875rem;
  font-weight: 500;
  padding: 0.5rem 0;
  color: var(--foreground);
  display: flex;
  align-items: center;
  height: 2.25rem;
`;

export const StyledBox3 = styled(Box)`
  width: 2rem;
`;

export const StyledBox4 = styled(Box)`
  font-size: 0.75rem;
  color: var(--destructive);
  margin-top: 0.125rem;
  grid-column: 1 / -1;
  margin-top: -0.25rem;
`;

export const Row7 = styled(Box)`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 0.75rem;
  margin-top: 0.75rem;
  border-top: 1px solid var(--border);
  font-weight: 600;
  font-size: 0.9375rem;
`;

export const StyledModalContent = styled(ModalContent)`
  max-width: 48rem;
  padding: 0;

  /* The header stays put while the form scrolls, so give it an edge. */
  & > div:has(> [data-ui="modal-title"]) {
    padding-bottom: 0.75rem;
    border-bottom: 1px solid var(--border);
  }
`;

export const StyledHint = styled(Text)`
  font-size: 0.75rem;
  color: var(--muted-foreground);
`;

export const StyledText4 = styled(Text)<{ $notesNOTESMAXLENGTH?: boolean }>`
  margin-left: auto;
  font-size: 0.75rem;
  ${(p) => (p.$notesNOTESMAXLENGTH) && css`
    color: var(--destructive);
  `}
  ${(p) => (!p.$notesNOTESMAXLENGTH) && css`
    color: var(--muted-foreground);
  `}
`;

export const StyledText5 = styled(Text)<{ $profit?: boolean }>`
  ${(p) => (p.$profit) && css`
    color: var(--success);
  `}
  ${(p) => (!p.$profit) && css`
    color: var(--destructive);
  `}
`;

export const StyledInput = styled(Input)`
  /* An error turns the border red (aria-invalid, set by FormField). */
  &:not([aria-invalid="true"]) {
    border-color: var(--border);
  }
`;

export const StyledTextarea = styled(Textarea)`
  /* An error turns the border red (aria-invalid, set by FormField). */
  &:not([aria-invalid="true"]) {
    border-color: var(--border);
  }
`;

export const StyledInput2 = styled(Input)<{ $costItemIndex?: boolean }>`
  ${(p) => (p.$costItemIndex) && css`
    border: 1px solid var(--destructive);
  `}
  ${(p) => (!p.$costItemIndex) && css`
    border: 1px solid var(--border);
  `}
`;

export const TripTypeIcon = styled.svg`
  margin: 0 auto 0.25rem;
`;

export const StyledError = styled(Alert)`
  margin-top: 1rem;
`;

export const Summary = styled(Box)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.5rem 0.5rem 0.5rem 0.75rem;
  border: 1px solid var(--border);
  border-radius: var(--input-radius, 0.5rem);
  background-color: var(--muted);
  font-size: 0.875rem;
`;

export const SummaryText = styled(Text)`
  min-width: 0;
  overflow-wrap: anywhere;
  color: var(--foreground);
`;

/** On a phone: a heading over each part of the form, with a rule above it. */
export const PhoneSection = styled(Text)`
  display: block;
  margin-top: 0.25rem;
  padding-top: 1rem;
  border-top: 1px solid var(--border);
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--foreground);
`;

/** A figure already known (the advance), as a label and amount on one line. */
export const PhoneLine = styled(Box)`
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
  font-size: 0.875rem;
  color: var(--muted-foreground);
`;

export const PhoneTotals = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 0.875rem 1rem;
  border-radius: var(--m-radius-control);
  background-color: var(--muted);
  font-size: 0.875rem;
`;

export const PhoneTotalRow = styled(Box)<{ $strong?: boolean }>`
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 0.75rem;
  color: var(--muted-foreground);
  font-variant-numeric: tabular-nums;
  ${(p) =>
    p.$strong &&
    css`
      margin-top: 0.25rem;
      padding-top: 0.625rem;
      border-top: 1px solid var(--border);
      font-weight: 600;
      color: var(--foreground);
    `}
`;

export const PhoneProfit = styled(Text)<{ $loss?: boolean }>`
  font-size: 1.25rem;
  font-weight: 700;
  color: ${(p) => (p.$loss ? "var(--destructive)" : "var(--success)")};
`;
