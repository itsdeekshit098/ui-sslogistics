"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { RepairRecordWithVehicle } from "@/components/repairRecordsPage";
import { repairTitle } from "@/components/repairRecordsPage/repairPhoneRow";
import type { Vehicle } from "@/components/vehiclesPage";
import { useLoadData } from "@/hooks/useLoadData";
import { callApi } from "@/lib/callApi";
import { formatCurrency, formatDate } from "@/lib/format";
import { Alert } from "@ui/components/alert";
import { Button } from "@ui/components/button";
import { FormField } from "@ui/components/formField";
import { Modal } from "@ui/components/modal";
import { SegmentedControl } from "@ui/components/segmentedControl";
import { Skeleton } from "@ui/components/skeleton";
import { useOptionalToast } from "@ui/components/toast";
import { ErrorState } from "@ui/patterns/errorState";
import { RecordBox } from "@ui/patterns/recordParts";
import { plateText } from "@ui/utils/spacedPlate";
import { endedPapersText, otherRepairsText, startingPlace, type Place } from "./markFixedModal.utils";

export interface MarkFixedModalProps {
  /** The repair being marked fixed; null keeps the dialog closed. */
  repair: RepairRecordWithVehicle | null;
  /** Its form has already saved it as fixed, so only the vehicle is asked about, and only when it is in maintenance. */
  saved?: boolean;
  onClose: () => void;
  /** The repair or its vehicle changed: read the lists again. */
  onChanged: () => void;
}

/** Marks a repair fixed and, for a vehicle in maintenance, asks where it is now. Admins only (decision 0045). */
export function MarkFixedModal(p: MarkFixedModalProps) {
  return p.repair ? <Dialog key={`${p.repair.id}-${p.saved ? "saved" : "ask"}`} {...p} repair={p.repair} /> : null;
}

function Dialog({ repair, saved = false, onClose, onChanged }: MarkFixedModalProps & { repair: RepairRecordWithVehicle }) {
  const router = useRouter();
  const { toast } = useOptionalToast();
  const vehicleList = useLoadData<{ data: Vehicle[] }>(`/api/vehicles?id=${repair.vehicle_id}`);
  const openList = useLoadData<{ data: RepairRecordWithVehicle[] }>(
    `/api/repair-records?vehicle_id=${repair.vehicle_id}&status=Open&pageSize=20&include_summary=false`,
  );
  const vehicle = vehicleList.data?.data?.[0];
  const others = (openList.data?.data ?? []).filter((r) => r.id !== repair.id);
  const ready = Boolean(vehicle) && Boolean(openList.data);
  const failed = !ready && !vehicleList.loading && !openList.loading;
  const asks = ready && vehicle?.status === "Maintenance";

  const [picked, setPicked] = useState<Place | null>(null);
  const place = picked ?? startingPlace(others.length);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // The repair went through but the vehicle's status did not: only that is tried again.
  const [halfSaved, setHalfSaved] = useState(false);
  const sending = useRef(false);

  const plate = plateText(repair.vehicles?.vehicle_number ?? vehicle?.vehicle_number ?? "");
  const papers = asks && vehicle ? endedPapersText(vehicle) : null;
  const otherText = asks ? otherRepairsText(others, plate) : null;

  // Saved from its form and not in maintenance: there is nothing to ask.
  const nothingToAsk = saved && ((ready && !asks) || failed);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });
  useEffect(() => {
    if (nothingToAsk) close.current();
  }, [nothingToAsk]);

  const save = async () => {
    if (sending.current) return;
    sending.current = true;
    setSaving(true);
    setError(null);
    try {
      if (!saved && !halfSaved) {
        const fixed = await callApi("/api/repair-records", { method: "PUT", body: { id: repair.id, status: "Closed" } });
        if (!fixed.ok) {
          setError(fixed.error);
          return;
        }
      }
      if (asks && place === "road") {
        const moved = await callApi(`/api/vehicles/${repair.vehicle_id}/back-on-road`, { method: "POST", body: { repair_id: repair.id } });
        if (!moved.ok) {
          setHalfSaved(true);
          onChanged();
          return;
        }
      }
      toast({ title: asks && place === "road" ? `Fixed. ${plate} is active again` : saved ? `${plate} stays in maintenance` : "Marked fixed", tone: "success" });
      onChanged();
      onClose();
    } finally {
      sending.current = false;
      setSaving(false);
    }
  };

  if (saved && !asks) return null;

  return (
    <Modal
      open
      onOpenChange={(open) => !open && onClose()}
      title={saved ? "Where is the vehicle now?" : "Is this repair fixed?"}
      width={560}
      busy={saving}
      secondaryAction={{ label: halfSaved ? "Close" : saved ? "Leave it" : "Not yet" }}
      primaryAction={{
        label: saving ? "Saving…" : halfSaved ? "Try again" : saved ? "Save" : "Mark fixed",
        onClick: save,
        loading: saving,
        disabled: !ready,
        "data-testid": "mark-fixed-confirm",
      }}
    >
      <RecordBox
        title={`${repairTitle(repair)} · ${plate}`}
        sub={[formatDate(repair.repair_date), repair.technicians?.name, formatCurrency(repair.cost)].filter(Boolean).join(" · ")}
      />
      {halfSaved ? (
        <Alert tone="danger">The repair is marked fixed, but the vehicle is still marked Maintenance. Its status did not save.</Alert>
      ) : failed ? (
        <ErrorState
          title="The vehicle did not load"
          onRetry={() => {
            vehicleList.reload();
            openList.reload();
          }}
        />
      ) : !ready ? (
        <Skeleton height="4rem" />
      ) : (
        asks && (
          <>
            {otherText && <Alert tone="warning">{otherText}</Alert>}
            <FormField label="It is marked Maintenance. Where is it now?">
              <SegmentedControl
                fullWidth
                aria-label="It is marked Maintenance. Where is it now?"
                idPrefix="mark-fixed-place"
                disabled={saving}
                items={[
                  { key: "road", label: "Back on the road" },
                  { key: "maintenance", label: "Still in maintenance" },
                ]}
                value={place}
                onValueChange={(v) => setPicked(v as Place)}
              />
            </FormField>
            {papers && (
              <Alert
                tone="warning"
                verticalAlign="middle"
                action={
                  <Button variant="outline" disabled={saving} onClick={() => router.push(`/admin/vehicles/${repair.vehicle_id}`)}>
                    Papers
                  </Button>
                }
              >
                {papers}
              </Alert>
            )}
          </>
        )
      )}
      {error && (
        <Alert tone="danger" scrollIntoView>
          {error}
        </Alert>
      )}
    </Modal>
  );
}
