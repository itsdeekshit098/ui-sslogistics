"use client";

import { NumberPlate } from "@ui/components/numberPlate";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import type { PhoneVehicleProps } from "./phoneVehicle.types";
import { Make, Row } from "./phoneVehicle.styled";

/**
 * A table cell's vehicle: on a phone its plate with the make beside it (how
 * every phone list shows a vehicle); elsewhere the cell's own content as before.
 */
export function PhoneVehicle({ number, makeModel, children }: PhoneVehicleProps) {
  const isMobile = useIsMobile();
  if (!isMobile) return <>{children}</>;
  return (
    <Row>
      <NumberPlate>{number}</NumberPlate>
      {makeModel && <Make>{makeModel}</Make>}
    </Row>
  );
}
