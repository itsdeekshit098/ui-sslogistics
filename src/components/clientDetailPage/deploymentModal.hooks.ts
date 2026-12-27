"use client";

import { useVehicleLabel } from "@/hooks/useVehicleLabel";
import { useOptionalToast } from "@ui/components/toast";
import { useState } from "react";
import type { DeploymentModalProps } from "./deploymentModal";
import { callApi } from "@/lib/callApi";
import { SEATING_CAPACITY_TYPES } from "@/components/vehiclesPage/vehiclesPage.types";
import { todayInIndia } from "@/lib/dateOnly";
import { useVehicleEmptyMessage, useVehicles } from "@/hooks/useVehicles";

type Mode = "linked" | "declared";

export function useDeploymentForm({
  clientId,
  deploymentToEdit,
  onClose,
  onSuccess,
}: Omit<DeploymentModalProps, "isOpen">) {
  const labelVehicle = useVehicleLabel();
  const vehicleEmptyMessage = useVehicleEmptyMessage();
  const { toast } = useOptionalToast();
  const isEdit = !!deploymentToEdit;

  // Two ways to describe what runs for a client: pick one of our vehicles, or
  // declare a count of a spec we don't track individually.
  const [mode, setMode] = useState<Mode>(
    deploymentToEdit?.vehicle_id ? "linked" : "declared",
  );
  const [vehicleId, setVehicleId] = useState(
    deploymentToEdit?.vehicle_id ? String(deploymentToEdit.vehicle_id) : "",
  );
  const [quantity, setQuantity] = useState<number | null>(deploymentToEdit?.quantity ?? 1);
  const [vehicleType, setVehicleType] = useState<string>(
    deploymentToEdit?.vehicle_type ?? "",
  );
  const [seatingCapacity, setSeatingCapacity] = useState<number | null>(
    deploymentToEdit?.seating_capacity || null,
  );
  const [truckType, setTruckType] = useState(deploymentToEdit?.truck_type ?? "");
  const [containerLength, setContainerLength] = useState(
    deploymentToEdit?.container_length ?? "",
  );
  const [axleType, setAxleType] = useState(deploymentToEdit?.axle_type ?? "");
  const [containerBodyType, setContainerBodyType] = useState(
    deploymentToEdit?.container_body_type ?? "",
  );
  const [monthlyRate, setMonthlyRate] = useState<number | null>(
    deploymentToEdit?.monthly_rate ?? null,
  );
  const [startDate, setStartDate] = useState<string | null>(deploymentToEdit?.start_date ?? null);
  const [endDate, setEndDate] = useState<string | null>(deploymentToEdit?.end_date ?? null);
  // The business day in India, for the calendar's "Today" and highlight.
  const today = todayInIndia();

  // The fleet comes from the shared store. Until it arrives the picker says
  // so — an empty list otherwise reads as "we have no vehicles".
  const { vehicles, loading: vehiclesLoading, error: vehiclesFailed } = useVehicles();
  const [loading, setLoading] = useState(false);
  const [saveError, setError] = useState<string | null>(null);
  const error =
    saveError ?? (mode === "linked" && vehiclesFailed ? "Couldn't load the vehicle list" : null);

  const needsSeating = (SEATING_CAPACITY_TYPES as string[]).includes(vehicleType);
  const isTruck = vehicleType === "TRUCK";
  const isContainer = vehicleType === "CONTAINER";

  const handleSubmit = async () => {
    if (mode === "linked" && !vehicleId) {
      setError("Choose a vehicle");
      return;
    }
    if (mode === "declared") {
      if (!vehicleType) {
        setError("Choose a vehicle type");
        return;
      }
      if (isTruck && !truckType) {
        setError("Choose a truck type");
        return;
      }
      if (isContainer && (!containerLength || !axleType || !containerBodyType)) {
        setError("Container length, axle type and body type are all required");
        return;
      }
      if (quantity == null || quantity < 1) {
        setError("Quantity must be at least 1");
        return;
      }
    }

    setLoading(true);
    setError(null);

    const payload: Record<string, unknown> =
      mode === "linked"
        ? // The spec is copied from the vehicle server-side, so it can't
          // describe something the vehicle isn't.
          { vehicle_id: Number(vehicleId) }
        : {
            vehicle_id: null,
            quantity,
            vehicle_type: vehicleType,
            seating_capacity: needsSeating ? seatingCapacity : null,
            truck_type: isTruck ? truckType : null,
            container_length: isContainer ? containerLength : null,
            axle_type: isContainer ? axleType : null,
            container_body_type: isContainer ? containerBodyType : null,
          };

    payload.monthly_rate = monthlyRate;
    payload.start_date = startDate;
    payload.end_date = endDate;

    if (isEdit) payload.id = deploymentToEdit!.id;

    const result = await callApi(`/api/clients/${clientId}/deployments`, {
      method: isEdit ? "PUT" : "POST",
      body: payload,
      fallbackError: "Failed to save",
    });
    if (result.ok) {
      toast({ title: isEdit ? "Deployment updated" : "Deployment added", tone: "success" });
      onSuccess();
      onClose();
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  return {
    labelVehicle,
    vehicleEmptyMessage,
    toast,
    isEdit,
    mode,
    setMode,
    vehicleId,
    setVehicleId,
    quantity,
    setQuantity,
    vehicleType,
    setVehicleType,
    seatingCapacity,
    setSeatingCapacity,
    truckType,
    setTruckType,
    containerLength,
    setContainerLength,
    axleType,
    setAxleType,
    containerBodyType,
    setContainerBodyType,
    monthlyRate,
    setMonthlyRate,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    today,
    vehicles,
    vehiclesLoading,
    vehiclesFailed,
    loading,
    setLoading,
    saveError,
    setError,
    error,
    needsSeating,
    isTruck,
    isContainer,
    handleSubmit,
  };
}
