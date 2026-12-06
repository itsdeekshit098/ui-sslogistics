"use client";

import type { ReactNode } from "react";
import { AlertCircleIcon, PencilIcon, RadarIcon, SettingsIcon, WrenchIcon, ZapIcon } from "@ui/icons";
import { partKind, type PartKind } from "./partIcon.utils";

const ICONS: Record<PartKind, (size: number) => ReactNode> = {
  electrical: (size) => <ZapIcon size={size} />,
  engine: (size) => <SettingsIcon size={size} />,
  brakes: (size) => <AlertCircleIcon size={size} />,
  tyres: (size) => <RadarIcon size={size} />,
  body: (size) => <PencilIcon size={size} />,
  other: (size) => <WrenchIcon size={size} />,
};

/** The icon for a part, a repair or a technician's trade, picked from its words (a brake warning light for brakes, a bolt for electrical work). */
export function PartIcon({ text, size = 20 }: { text: string | null | undefined; size?: number }) {
  return <>{ICONS[partKind(text)](size)}</>;
}
