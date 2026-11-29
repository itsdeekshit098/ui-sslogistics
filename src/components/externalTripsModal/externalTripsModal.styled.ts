"use client";

import styled, { css } from "styled-components";
import { ButtonBase } from "@ui/components/buttonBase";
import { Button } from "@ui/components/button";
import { UserPlusIcon, PlusIcon, SaveIcon } from "@ui/icons";
import { Spinner } from "@ui/components/spinner";
import { Box } from "@ui/components/box";
import { Label } from "@ui/components/label";
import { Text } from "@ui/components/text";
import { ModalContent } from "@ui/components/modal";
import { Input } from "@ui/components/input";
import { Textarea } from "@ui/components/textarea";

export const Pressable = styled(ButtonBase)`
  @media (width < 48rem) {
    height: 2.25rem !important;
  }
  @media (width < 48rem) {
    width: 2.25rem !important;
  }
`;

export const StyledButton = styled(Button)`
  margin-top: 0.25rem;
  width: 100%;
  justify-content: flex-start;
  color: var(--muted-foreground);
`;

export const StyledUserPlusIcon = styled(UserPlusIcon)`
  margin-right: 0.5rem;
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

export const StyledPlusIcon = styled(PlusIcon)`
  margin-right: 0.5rem;
`;

export const StyledSpinner = styled(Spinner)`
  margin-right: 0.5rem;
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
  justify-content: center;
  align-items: center;
  margin: -0.25rem 0;
`;

export const Row4 = styled(Pressable)`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 1.75rem;
  height: 1.75rem;
  padding: 0;
  flex-shrink: 0;
  line-height: 1;
  border-radius: 50%;
  border: 1px solid var(--border);
  background-color: var(--card);
  color: var(--muted-foreground);
  cursor: pointer;
  transition: color var(--motion-fast) var(--motion-ease), background-color var(--motion-fast) var(--motion-ease), border-color var(--motion-fast) var(--motion-ease), box-shadow var(--motion-fast) var(--motion-ease);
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
`;

export const StyledBox = styled(Box)`
  border: 1px solid var(--border);
  border-radius: var(--card-radius, 0.625rem);
  padding: 1rem;
  background-color: var(--background);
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
  padding: 0.5rem 0.75rem;
  border-radius: var(--input-radius, 0.5rem);
  background-color: var(--muted);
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

export const StyledBox5 = styled(Box)`
  padding: 0.75rem;
  border-radius: var(--input-radius, 0.5rem);
  border: 1px solid rgba(239, 68, 68, 0.2);
  background-color: rgba(239, 68, 68, 0.05);
  font-size: 0.875rem;
  color: var(--destructive);
  margin-top: 1rem;
`;

export const StyledSaveIcon = styled(SaveIcon)`
  margin-right: 0.5rem;
`;

export const StyledModalContent = styled(ModalContent)`
  max-width: 48rem;
  padding: 0;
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

export const StyledInput = styled(Input)<{ $fieldErrorsCustomerPhone?: boolean }>`
  ${(p) => (p.$fieldErrorsCustomerPhone) && css`
    border: 1px solid var(--destructive);
  `}
  ${(p) => (!p.$fieldErrorsCustomerPhone) && css`
    border: 1px solid var(--border);
  `}
`;

export const StyledTextarea = styled(Textarea)<{ $fieldErrorsNotes?: boolean }>`
  ${(p) => (p.$fieldErrorsNotes) && css`
    border: 1px solid var(--destructive);
  `}
  ${(p) => (!p.$fieldErrorsNotes) && css`
    border: 1px solid var(--border);
  `}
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
