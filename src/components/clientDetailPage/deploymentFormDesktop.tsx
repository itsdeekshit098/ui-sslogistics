"use client";

import { useState } from "react";
import { FieldRow, FieldStack } from "@/components/desktopParts";
import { AXLE_TYPES, CONTAINER_BODY_TYPES, CONTAINER_LENGTHS, TRUCK_TYPES, VEHICLE_TYPES } from "@/components/vehiclesPage/vehiclesPage.types";
import { vehicleKeywords } from "@/lib/vehicleLabel";
import { Combobox } from "@ui/components/combobox";
import { DatePicker } from "@ui/components/datePicker";
import { FormField } from "@ui/components/formField";
import { Modal } from "@ui/components/modal";
import { MoneyInput } from "@ui/components/moneyInput";
import { NumberInput } from "@ui/components/numberInput";
import { SegmentedControl } from "@ui/components/segmentedControl";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@ui/components/select";
import { FormNotice } from "@ui/patterns/formNotice";
import { useDeploymentForm } from "./deploymentModal.hooks";
import type { DeploymentModalProps } from "./deploymentModal";

type Choices = readonly { value: string; label: string }[];

/** A vehicle that runs for a client, from 768px: one of ours, or a number of a type. */
export function DeploymentFormDesktop({ clientId, clientName, deploymentToEdit, onClose, onSuccess }: Omit<DeploymentModalProps, "isOpen">) {
  const f = useDeploymentForm({ clientId, deploymentToEdit, onClose, onSuccess });
  const { loading, isEdit } = f;
  const ours = f.mode === "linked";
  const [tried, setTried] = useState(false);
  const all = {
    vehicle: ours && !f.vehicleId ? "Choose a vehicle" : undefined,
    type: !ours && !f.vehicleType ? "Choose a vehicle type" : undefined,
    many: !ours && (f.quantity == null || f.quantity < 1) ? "Enter how many" : undefined,
    truck: !ours && f.isTruck && !f.truckType ? "Choose a truck type" : undefined,
    length: !ours && f.isContainer && !f.containerLength ? "Choose the length" : undefined,
    body: !ours && f.isContainer && !f.containerBodyType ? "Choose the body" : undefined,
    axle: !ours && f.isContainer && !f.axleType ? "Choose the axles" : undefined,
  };
  const problems: Partial<typeof all> = tried ? all : {};
  const count = Object.values(all).filter(Boolean).length;
  const save = () => {
    setTried(true);
    if (count === 0) void f.handleSubmit();
  };

  const pick = (id: string, label: string, choices: Choices, value: string, onChange: (value: string) => void, error?: string) => (
    <FormField label={label} required htmlFor={id} error={error}>
      <Select disabled={loading} value={value} onValueChange={onChange}>
        <SelectTrigger id={id} aria-invalid={!!error || undefined}>
          <SelectValue placeholder="Choose" />
        </SelectTrigger>
        <SelectContent>
          {choices.map((choice) => (
            <SelectItem key={choice.value} value={choice.value}>
              {choice.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FormField>
  );

  return (
    <Modal
      open
      onOpenChange={(open) => !open && onClose()}
      busy={loading}
      width={560}
      title={isEdit ? "Edit this vehicle" : "Add a vehicle"}
      description={clientName}
      secondaryAction={{ label: "Cancel" }}
      primaryAction={{ label: loading ? "Saving…" : isEdit ? "Save changes" : "Save vehicle", onClick: save, loading, "data-testid": "deployment-form-save" }}
    >
      <FieldStack data-testid="deployment-form">
        <FormField label="Which vehicle?">
          <SegmentedControl
            fullWidth
            aria-label="Which vehicle?"
            idPrefix="deployment-mode"
            disabled={loading}
            items={[
              { key: "linked", label: "One of ours" },
              { key: "declared", label: "Any of a type" },
            ]}
            value={f.mode}
            onValueChange={(mode) => {
              f.setMode(mode as "linked" | "declared");
              setTried(false);
            }}
          />
        </FormField>
        {ours ? (
          <FormField label="Vehicle" required htmlFor="deployment-vehicle" error={problems.vehicle}>
            <Combobox
              id="deployment-vehicle"
              options={f.vehicles}
              value={f.vehicleId}
              onValueChange={f.setVehicleId}
              getOptionLabel={f.labelVehicle}
              getOptionKeywords={vehicleKeywords}
              getOptionValue={(v) => String(v.id)}
              getOptionDescription={(v) => [v.company, v.model].filter(Boolean).join(" ")}
              placeholder={f.vehiclesLoading ? "Loading…" : "Choose a vehicle"}
              emptyMessage={f.vehicleEmptyMessage}
              disabled={loading || f.vehiclesLoading}
              invalid={!!problems.vehicle}
              clearable
            />
          </FormField>
        ) : (
          <>
            <FieldRow>
              {pick("deployment-type", "Vehicle type", VEHICLE_TYPES, f.vehicleType, f.setVehicleType, problems.type)}
              <FormField label="How many" required error={problems.many}>
                {(control) => <NumberInput {...control} disabled={loading} value={f.quantity} onValueChange={f.setQuantity} />}
              </FormField>
            </FieldRow>
            {f.needsSeating && (
              <FormField label="Seats" optional>
                {(control) => <NumberInput {...control} disabled={loading} placeholder="43" value={f.seatingCapacity} onValueChange={f.setSeatingCapacity} />}
              </FormField>
            )}
            {f.isTruck && pick("deployment-truck-type", "Truck type", TRUCK_TYPES, f.truckType, f.setTruckType, problems.truck)}
            {f.isContainer && (
              <FieldRow $columns={3}>
                {pick("deployment-length", "Length", CONTAINER_LENGTHS, f.containerLength, f.setContainerLength, problems.length)}
                {pick("deployment-body", "Body", CONTAINER_BODY_TYPES, f.containerBodyType, f.setContainerBodyType, problems.body)}
                {pick("deployment-axle", "Axles", AXLE_TYPES, f.axleType, f.setAxleType, problems.axle)}
              </FieldRow>
            )}
          </>
        )}
        <FormField label="Amount for a month" optional hint="For each vehicle">
          {(control) => <MoneyInput {...control} min={0} placeholder="0" disabled={loading} value={f.monthlyRate} onValueChange={f.setMonthlyRate} />}
        </FormField>
        <FieldRow>
          <FormField label="From" optional>
            {(control) => <DatePicker {...control} today={f.today} clearable disabled={loading} value={f.startDate} onValueChange={f.setStartDate} />}
          </FormField>
          <FormField label="Until" optional hint="Leave empty if it goes on">
            {(control) => <DatePicker {...control} today={f.today} clearable disabled={loading} value={f.endDate} onValueChange={f.setEndDate} />}
          </FormField>
        </FieldRow>
        <FormNotice problems={tried ? count : 0} error={count === 0 ? f.error : null} onRetry={save} retrying={loading} />
      </FieldStack>
    </Modal>
  );
}
