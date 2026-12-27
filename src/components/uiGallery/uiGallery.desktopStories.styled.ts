"use client";

import styled from "styled-components";
import { Box } from "@ui/components/box";
import { Text } from "@ui/components/text";
import { desktop, desktopType, space, type DesktopTypeStep } from "@ui/tokens/tokens";
import { desktopText } from "@ui/styles/mixins";

export const Column = styled(Box)`
  display: flex;
  width: 100%;
  flex-direction: column;
  gap: ${space[5]};
`;

export const Tiles = styled(Box)`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(9.5rem, 1fr));
  gap: ${space[3]};
`;

export const Swatch = styled(Box)<{ $background: string; $color?: string }>`
  display: flex;
  min-height: 4.5rem;
  flex-direction: column;
  justify-content: flex-end;
  padding: ${space[3]};
  border: 1px solid var(--border);
  border-radius: ${desktop.radiusBox};
  background-color: ${(p) => p.$background};
  color: ${(p) => p.$color ?? "var(--foreground)"};
  ${desktopText(desktopType.smallStrong)}
`;

export const Corner = styled(Box)<{ $radius: string }>`
  display: flex;
  min-height: 4.5rem;
  align-items: center;
  justify-content: center;
  border: 1px solid ${desktop.lineStrong};
  border-radius: ${(p) => p.$radius};
  background-color: ${desktop.raised};
  ${desktopText(desktopType.small)}
`;

export const Step = styled(Text)<{ $step: DesktopTypeStep }>`
  ${(p) => desktopText(p.$step)}
`;

export const Name = styled(Text)`
  ${desktopText(desktopType.small)}
  color: var(--muted-foreground);
`;

export const IconBox = styled(Box)`
  display: flex;
  align-items: center;
  gap: ${space[2.5]};
  padding: ${space[3]};
  border: 1px solid var(--border);
  border-radius: ${desktop.radiusBox};
  background-color: ${desktop.raised};
  ${desktopText(desktopType.body)}
`;

export const LabelRow = styled(Box)`
  display: grid;
  grid-template-columns: 8rem minmax(0, 1fr) minmax(0, 1fr);
  align-items: center;
  gap: ${space[4]};
`;

export const Labels = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  gap: ${space[2]};
`;

export const FieldColumn = styled(Box)`
  width: 100%;
  max-width: 34rem;
`;
