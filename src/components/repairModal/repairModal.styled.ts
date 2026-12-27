"use client";

import { Alert } from "@ui/components/alert";
import { FormField } from "@ui/components/formField";
import styled, { css } from "styled-components";
import { wideForm, wideRow } from "@ui/styles/mixins";
import { Box } from "@ui/components/box";
import { Label } from "@ui/components/label";
import { Text } from "@ui/components/text";
import { ZapIcon, SettingsIcon, PackageIcon } from "@ui/icons";
import { Input } from "@ui/components/input";
import { Button } from "@ui/components/button";
import { SelectTrigger } from "@ui/components/select";
import { Textarea } from "@ui/components/textarea";
import { ModalContent } from "@ui/components/modal";

export const Stack = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-top: 1rem;
  @media (width >= 48rem) {
    margin-top: 0;
  }
  ${wideForm}
`;

/** One part's fields: two to a row as they always were, three from 768px. */
export const PartGrid = styled(Box)`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 0.75rem;
  @media (width >= 48rem) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    align-items: start;
    gap: 1rem;
  }
`;

export const PartsHead = styled(Box)`
  display: flex;
  min-height: 2.5rem;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  & > h3 {
    font-size: 1rem;
    font-weight: 600;
  }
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
  opacity: 0.6;
  cursor: not-allowed;
  opacity: 0.6;
  cursor: not-allowed;
  background-color: var(--muted);
`;

export const StyledText2 = styled(Text)`
  font-size: 0.75rem;
  color: var(--destructive);
  margin-top: 0.125rem;
`;

export const StyledZapIcon = styled(ZapIcon)`
  color: var(--info);
  fill: var(--info);
`;

export const StyledSettingsIcon = styled(SettingsIcon)`
  color: var(--warning-subtle-foreground);
  fill: var(--warning-subtle-foreground);
`;

export const StyledText3 = styled(Text)`
  text-transform: capitalize;
`;

export const StyledBox2 = styled(Box)`
  font-size: 0.75rem;
  color: var(--muted-foreground);
  margin-top: 0.125rem;
`;

export const StyledBox3 = styled(Box<"div">)`
  padding: 0.25rem;
`;

export const Row4 = styled(Box)`
  display: flex;
  gap: 0.5rem;
  margin-top: 0.5rem;
`;

export const StyledInput = styled(Input)`
  flex: 1;
`;

export const StyledButton = styled(Button)`
  flex-shrink: 0;
`;

export const Grid2 = styled(Box)`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 0.5rem;
  margin-top: 0.5rem;
`;

export const Row5 = styled(Box)`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.625rem 0.75rem;
  border-radius: var(--input-radius, 0.5rem);
  border: 1px solid var(--border);
  font-size: 0.8125rem;
  font-weight: 500;
  cursor: pointer;
  transition: color var(--motion-fast) var(--motion-ease), background-color var(--motion-fast) var(--motion-ease), border-color var(--motion-fast) var(--motion-ease), box-shadow var(--motion-fast) var(--motion-ease);
  background-color: var(--card);
  color: var(--foreground);
  user-select: none;
  background-color: var(--primary);
  color: var(--primary-foreground);
  border-color: var(--primary);
`;

export const Row6 = styled(Text)`
  margin-left: 0.375rem;
  cursor: pointer;
  opacity: 0.7;
  display: inline-flex;
  align-items: center;
`;

export const Grid3 = styled(Box)`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  ${wideRow}
`;

export const Row7 = styled(Button)`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.5rem;
  border-top: 1px solid var(--border);
  background-color: var(--background);
  color: var(--primary);
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
  border: none;
  text-align: center;
`;

export const Row8 = styled(Box)<{ $showParts?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 1rem;
  border-radius: var(--input-radius, 0.5rem);
  border: 1px solid var(--border);
  background-color: var(--muted);
  cursor: pointer;
  user-select: none;
  transition: color var(--motion-fast) var(--motion-ease), background-color var(--motion-fast) var(--motion-ease), border-color var(--motion-fast) var(--motion-ease), box-shadow var(--motion-fast) var(--motion-ease);
  ${(p) => (p.$showParts) && css`
    border-color: var(--primary);
    border-bottom-left-radius: 0;
    border-bottom-right-radius: 0;
    border-bottom: none;
  `}
`;

export const StyledBox4 = styled(Box)`
  font-size: 0.875rem;
  font-weight: 500;
`;

export const StyledPackageIcon = styled(PackageIcon)`
  margin-right: 0.375rem;
  vertical-align: middle;
`;

export const StyledBox5 = styled(Box)`
  font-size: 0.75rem;
  color: var(--muted-foreground);
`;

export const Stack3 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-top: 0;
  padding: 1rem;
  border: 1px solid var(--primary);
  border-top: none;
  border-bottom-left-radius: var(--input-radius, 0.5rem);
  border-bottom-right-radius: var(--input-radius, 0.5rem);
  background-color: var(--card);
  @media (width >= 48rem) {
    padding: 0;
    border: 0;
    background: none;
  }
`;

export const Stack4 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 0.75rem;
  border: 1px solid var(--border);
  border-radius: var(--input-radius, 0.5rem);
  background-color: var(--background);
  position: relative;
  @media (width >= 48rem) {
    gap: 1rem;
    padding: 1rem;
    border-radius: var(--d-radius-box);
    background: none;
  }
`;

export const Row9 = styled(Box)`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

export const StyledText4 = styled(Text)`
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--muted-foreground);
  @media (width >= 48rem) {
    font-size: 0.875rem;
    color: var(--foreground);
  }
`;

export const Row10 = styled(Button)`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.5rem;
  height: 1.5rem;
  border-radius: 50%;
  border: none;
  background-color: transparent;
  color: var(--muted-foreground);
  cursor: pointer;
  transition: color var(--motion-fast) var(--motion-ease), background-color var(--motion-fast) var(--motion-ease), border-color var(--motion-fast) var(--motion-ease), box-shadow var(--motion-fast) var(--motion-ease);
`;

export const Row11 = styled(Box)`
  padding: 0.25rem;
  display: flex;
  gap: 0.5rem;
`;

export const Row12 = styled(Box)`
  display: flex;
  gap: 0.5rem;
`;

export const StyledSelectTrigger = styled(SelectTrigger)`
  flex: 1;
  min-width: 120px;
`;

export const StyledInput2 = styled(Input)`
  opacity: 0.7;
  cursor: default;
`;

export const Stack5 = styled(FormField)`
  margin-top: 1rem;
`;

export const StyledTextarea = styled(Textarea)`
  min-height: 80px;
  resize: vertical;
`;

export const Row13 = styled(Button)`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.375rem;
  padding: 0.5rem;
  border: 1px dashed var(--border);
  border-radius: var(--input-radius, 0.5rem);
  background-color: transparent;
  color: var(--primary);
  font-size: 0.8125rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
`;

export const Row14 = styled(Box)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 1rem;
  border-radius: var(--input-radius, 0.5rem);
  border: 1px solid var(--border);
  background-color: var(--muted);
`;

export const StyledButton2 = styled(Button)`
  min-width: 6rem;
`;

export const StyledModalContent = styled(ModalContent)`
  max-width: 48rem;
  @media (width >= 48rem) {
    max-width: 47.5rem;
  }
  padding: 0;
`;

export const StyledError = styled(Alert)`
  margin-top: 1rem;
`;
