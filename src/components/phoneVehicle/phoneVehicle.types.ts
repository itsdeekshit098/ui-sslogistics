import type { ReactNode } from "react";

export interface PhoneVehicleProps {
  /** The registration number. */
  number: string;
  /** "Tata Signa 4825"; left out when unknown. */
  makeModel?: string | null;
  /** What the cell shows on wider screens, unchanged. */
  children: ReactNode;
}
