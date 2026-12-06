"use client";

import { Badge } from "@ui/components/badge";
import { Highlight } from "@ui/components/highlight";
import { NumberPlate } from "@ui/components/numberPlate";
import type { Vehicle } from "./vehiclesPage.types";
import { vehicleBadge, vehicleMakeLine, vehicleStateLine } from "./vehiclePhoneRow.utils";
import { Line, Main, Top } from "./vehiclePhoneRow.styled";

/** One vehicle in the phone list: its plate, make and type, what needs doing, and one status badge. */
export function VehiclePhoneRow({ vehicle: v, query }: { vehicle: Vehicle; query: string }) {
  const badge = vehicleBadge(v);
  return (
    <Main>
      <Top>
        <NumberPlate>
          <Highlight text={v.vehicle_number} query={query} />
        </NumberPlate>
        {badge && <Badge variant={badge.variant}>{badge.label}</Badge>}
      </Top>
      <Line>{vehicleMakeLine(v)}</Line>
      <Line>{vehicleStateLine(v)}</Line>
    </Main>
  );
}
