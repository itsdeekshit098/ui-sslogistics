"use client";

import styled, { css } from "styled-components";
import { Spinner } from "@ui/components/spinner";
import { Box } from "@ui/components/box";
import { Label } from "@ui/components/label";
import { Text } from "@ui/components/text";
import { ZapIcon, SettingsIcon, PlusIcon, PackageIcon, SaveIcon } from "@ui/icons";
import { Input } from "@ui/components/input";
import { Button } from "@ui/components/button";
import { SelectTrigger } from "@ui/components/select";
import { Textarea } from "@ui/components/textarea";
import { ModalContent } from "@ui/components/modal";

export const StyledSpinner = styled(Spinner)`
  margin-right: 0.5rem;
`;

export const Stack = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-top: 1rem;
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

export const Grid = styled(Box)`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 0.75rem;
`;

export const Row2 = styled(Box)<{ $categoryElectrical?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem;
  border: 2px solid var(--border);
  border-radius: var(--card-radius, 0.625rem);
  cursor: pointer;
  transition: color var(--motion-fast) var(--motion-ease), background-color var(--motion-fast) var(--motion-ease), border-color var(--motion-fast) var(--motion-ease), box-shadow var(--motion-fast) var(--motion-ease);
  background-color: var(--card);
  ${(p) => (p.$categoryElectrical) && css`
    border-color: var(--primary);
    box-shadow: 0 0 0 1px var(--primary);
  `}
`;

export const StyledBox = styled(Box)`
  font-weight: 600;
  font-size: 0.9375rem;
`;

export const StyledBox2 = styled(Box)`
  font-size: 0.75rem;
  color: var(--muted-foreground);
  margin-top: 0.125rem;
`;

export const Row3 = styled(Box)<{ $categoryMechanical?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem;
  border: 2px solid var(--border);
  border-radius: var(--card-radius, 0.625rem);
  cursor: pointer;
  transition: color var(--motion-fast) var(--motion-ease), background-color var(--motion-fast) var(--motion-ease), border-color var(--motion-fast) var(--motion-ease), box-shadow var(--motion-fast) var(--motion-ease);
  background-color: var(--card);
  ${(p) => (p.$categoryMechanical) && css`
    border-color: var(--primary);
    box-shadow: 0 0 0 1px var(--primary);
  `}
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

export const StyledPlusIcon = styled(PlusIcon)`
  margin-right: 0.25rem;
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

export const Stack5 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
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

export const StyledBox6 = styled(Box)`
  padding: 0.75rem;
  border-radius: var(--input-radius, 0.5rem);
  border: 1px solid color-mix(in srgb, var(--destructive) 20%, transparent);
  background-color: color-mix(in srgb, var(--destructive) 8%, transparent);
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
