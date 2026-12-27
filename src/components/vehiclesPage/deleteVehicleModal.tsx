"use client";

import { useState } from "react";
import { callApi } from "@/lib/callApi";
import { deleteVehicle } from "@/services/vehiclesService";
import { FormNotice } from "@ui/patterns/formNotice";
import { RecordBox } from "@ui/patterns/recordParts";
import { Modal } from "@ui/components/modal";
import { Paragraph } from "@ui/components/text";
import { plateText } from "@ui/utils/spacedPlate";
import type { Vehicle } from "./vehiclesPage.types";
import { vehicleTypeCell } from "./vehiclePapersDesktop.utils";

/**
 * Deleting a vehicle on a desktop. The server decides: a vehicle with history,
 * or one that is locked, is refused, and then this offers to mark it Idle.
 */
export function DeleteVehicleModal({ vehicle, onClose, onDone }: { vehicle: Vehicle; onClose: () => void; /** The vehicle was deleted or marked Idle. */ onDone: (what: "deleted" | "idle") => void }) {
  const [busy, setBusy] = useState(false);
  const [refused, setRefused] = useState<string | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const plate = plateText(vehicle.vehicle_number);
  const { top, sub } = vehicleTypeCell(vehicle);

  const remove = async () => {
    setBusy(true);
    const result = await deleteVehicle(vehicle.id);
    setBusy(false);
    if (result.success) onDone("deleted");
    else setRefused(result.error ?? "The vehicle was not deleted.");
  };

  const markIdle = async () => {
    setBusy(true);
    setFailed(null);
    const result = await callApi("/api/vehicles", { method: "PUT", body: { id: vehicle.id, status: "Idle" }, fallbackError: "The vehicle was not changed" });
    setBusy(false);
    if (result.ok) onDone("idle");
    else setFailed(result.error);
  };

  const idle = vehicle.status === "Idle";
  return (
    <Modal
      open
      onOpenChange={(open) => !open && !busy && onClose()}
      width={480}
      busy={busy}
      title={refused ? `${plate} cannot be deleted` : "Delete this vehicle?"}
      secondaryAction={{ label: refused ? "Close" : "Keep it", onClick: onClose }}
      primaryAction={
        refused
          ? idle
            ? undefined
            : { label: "Mark idle", onClick: () => void markIdle(), loading: busy, "data-testid": "vehicles-mark-idle-btn" }
          : { label: "Delete vehicle", variant: "destructive", onClick: () => void remove(), loading: busy, "data-testid": "vehicles-delete-confirm-btn" }
      }
    >
      {refused ? (
        <>
          <Paragraph>{refused}</Paragraph>
          <Paragraph>{idle ? "It is already marked Idle." : "If you no longer run it, mark it Idle. Its history stays."}</Paragraph>
          <FormNotice error={failed} onRetry={() => void markIdle()} retrying={busy} />
        </>
      ) : (
        <>
          <RecordBox title={plate} sub={[top, sub].filter(Boolean).join(" · ")} />
          <Paragraph>A vehicle with papers, trips, diesel, repairs or a loan cannot be deleted. You can’t undo this.</Paragraph>
        </>
      )}
    </Modal>
  );
}
