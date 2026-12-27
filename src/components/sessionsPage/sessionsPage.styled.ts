"use client";

import { FormField } from "@ui/components/formField";
import styled from "styled-components";
import { ShieldIcon, ShieldCheckIcon, LogOutIcon, KeyRoundIcon } from "@ui/icons";
import { Box } from "@ui/components/box";
import { Text } from "@ui/components/text";

export const StyledShieldIcon = styled(ShieldIcon)`
  color: var(--destructive);
`;

export const StyledShieldCheckIcon = styled(ShieldCheckIcon)`
  color: var(--success);
`;

export const StyledLogOutIcon = styled(LogOutIcon)`
  color: var(--warning-subtle-foreground);
`;

export const StyledKeyRoundIcon = styled(KeyRoundIcon)`
  color: var(--primary);
`;

export const Stack3 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  @media (width >= 48rem) {
    gap: 2rem;
  }
`;

export const Text9 = styled(Text)`
  font-size: 0.875rem;
  line-height: var(--tw-leading, calc(1.25 / 0.875));
  color: var(--muted-foreground);
`;

export const Row6 = styled(Box)`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
`;

export const Stack7 = styled(FormField)`
  width: 100%;
  gap: 0.375rem;
  text-align: left;
`;


// ── Loading skeleton ──
