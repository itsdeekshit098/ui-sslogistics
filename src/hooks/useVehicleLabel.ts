import { vehicleLabel } from "@/lib/vehicleLabel";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { plateText } from "@ui/utils/spacedPlate";

type Named = Parameters<typeof vehicleLabel>[0];

/** "TS 09 UB 4521 · Tata Starbus", the plate spaced as it is on the vehicle. */
export function plateLabel(v: Named): string {
  return [plateText(v.vehicle_number), [v.company, v.model].filter(Boolean).join(" ")].filter(Boolean).join(" · ");
}

/** How a vehicle reads in a picker: with its plate spaced on a desktop, as it always has on a phone. */
export function useVehicleLabel(): (v: Named) => string {
  return useIsMobile() ? vehicleLabel : plateLabel;
}
