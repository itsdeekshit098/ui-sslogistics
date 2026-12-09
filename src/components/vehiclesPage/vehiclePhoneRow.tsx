"use client";

import { createElement } from "react";
import { Badge } from "@ui/components/badge";
import { Highlight } from "@ui/components/highlight";
import { ListRow } from "@ui/mobile/listRow";
import { todayInIndia } from "@/lib/dateOnly";
import { vehicleTypeIcon } from "@/components/vehicleTypeIcon";
import { spacedPlate } from "@/components/tripBookingsPage/tripBookingsPhone.utils";
import type { Vehicle } from "./vehiclesPage.types";
import { vehiclePapersLine, vehicleRowStatus, vehicleSpecLine } from "./vehiclePhoneRow.utils";
import { Plate, TitleLine } from "./vehiclePhoneRow.styled";

/**
 * One vehicle in the phone list: the number, what it is, and only what needs
 * a look. A running vehicle with its papers in order is two quiet lines; a
 * vehicle in repair or standing says so beside its number, and a paper that has
 * ended or ends soon gets a red or amber line. The status filter lives in
 * Filters, so the row does not repeat "Active" on every vehicle.
 */
export function VehiclePhoneRow({ vehicle: v, query }: { vehicle: Vehicle; query: string }) {
  const status = vehicleRowStatus(v);
  return (
    <ListRow
      variant="bare"
      testId={`vehicle-row-${v.id}`}
      icon={createElement(vehicleTypeIcon(v.vehicle_type, v.truck_type), { size: 20 })}
      tone={v.status === "Maintenance" ? "warning" : v.status === "Active" ? "primary" : "neutral"}
      title={
        <TitleLine>
          <Plate>{query ? <Highlight text={v.vehicle_number} query={query} /> : spacedPlate(v.vehicle_number)}</Plate>
          {status && (
            <Badge variant={status.variant}>
              {status.label}
            </Badge>
          )}
        </TitleLine>
      }
      lines={[vehicleSpecLine(v), vehiclePapersLine(v, todayInIndia())]}
    />
  );
}
