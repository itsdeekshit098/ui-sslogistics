"use client";

import { vehicleKeywords } from "@/lib/vehicleLabel";
import { SaveIcon } from "@ui/icons";
import React from "react";
import { Button } from "@ui/components/button";
import { FormField } from "@ui/components/formField";
import { FormGrid } from "@ui/components/formGrid";
import { DatePicker } from "@ui/components/datePicker";
import { MoneyInput } from "@ui/components/moneyInput";
import { NumberInput } from "@ui/components/numberInput";
import { Combobox } from "@ui/components/combobox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@ui/components/select";
import { Modal, ModalBody, ModalHeader, ModalTitle, ModalDescription, ModalFooter } from "@ui/components/modal";
import { AXLE_TYPES, CONTAINER_BODY_TYPES, CONTAINER_LENGTHS, TRUCK_TYPES, VEHICLE_TYPES, type VehicleType } from "@/components/vehiclesPage/vehiclesPage.types";
import type { ClientDeployment } from "@/components/clientsPage/clientsPage.types";
import { Row, StyledAlert, StyledFormField, StyledModalContent } from "./deploymentModal.styled";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { DeploymentFormDesktop } from "./deploymentFormDesktop";
import { useDeploymentForm } from "./deploymentModal.hooks";

export interface DeploymentModalProps {
  isOpen: boolean;
  clientId: number;
  /** Shown under the title on a wide screen. */
  clientName?: string;
  deploymentToEdit?: ClientDeployment | null;
  onClose: () => void;
  onSuccess: () => void;
}

interface FleetVehicle {
  id: number;
  vehicle_number: string;
  vehicle_type: string;
  company: string | null;
  model: string | null;
}

const DeploymentForm: React.FC<Omit<DeploymentModalProps, "isOpen">> = ({
  clientId,
  deploymentToEdit,
  onClose,
  onSuccess,
}) => {
  const {
    labelVehicle,
    vehicleEmptyMessage,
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
    loading,
    setError,
    error,
    needsSeating,
    isTruck,
    isContainer,
    handleSubmit,
  } = useDeploymentForm({ clientId, deploymentToEdit, onClose, onSuccess });

  return (
    <>
      <ModalHeader>
        <ModalTitle>{isEdit ? "Edit Vehicle" : "Add Vehicle"}</ModalTitle>
        <ModalDescription>
          Record what runs for this client — either one of our own vehicles, or
          a count of a type we don&rsquo;t track individually.
        </ModalDescription>
      </ModalHeader>

      <ModalBody>
        <Row>
          <Button
            type="button"
            variant={mode === "linked" ? "default" : "outline"}
            size="sm"
            disabled={loading}
            onClick={() => setMode("linked")}
          >
            Pick from our fleet
          </Button>
          <Button
            type="button"
            variant={mode === "declared" ? "default" : "outline"}
            size="sm"
            disabled={loading}
            onClick={() => setMode("declared")}
          >
            Describe by type
          </Button>
        </Row>

        <FormGrid>
          {mode === "linked" ? (
            <StyledFormField
              label="Vehicle"
              required
              htmlFor="deployment-vehicle"
              hint="Its type, seating and body details come across automatically."
            >
              <Combobox<FleetVehicle>
                id="deployment-vehicle"
                options={vehicles}
                value={vehicleId}
                onValueChange={(val) => {
                  setVehicleId(val);
                  setError(null);
                }}
                getOptionLabel={labelVehicle}
                getOptionKeywords={vehicleKeywords}
                getOptionValue={(v) => String(v.id)}
                getOptionDescription={(v) =>
                  [v.company, v.model].filter(Boolean).join(" ")
                }
                placeholder={vehiclesLoading ? "Loading…" : "Search vehicles..."}
                emptyMessage={vehicleEmptyMessage}
                disabled={loading || vehiclesLoading}
                clearable
              />
            </StyledFormField>
          ) : (
            <>
              <FormField label="Vehicle Type" required htmlFor="deployment-type">
                <Select
                  disabled={loading}
                  value={vehicleType}
                  onValueChange={(val) => {
                    setVehicleType(val as VehicleType);
                    setError(null);
                  }}
                >
                  <SelectTrigger id="deployment-type">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {VEHICLE_TYPES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormField>

              <FormField label="How Many" required>
                {(control) => (
                  <NumberInput
                    {...control}
                    disabled={loading}
                    value={quantity}
                    onValueChange={setQuantity}
                  />
                )}
              </FormField>

              {needsSeating && (
                <FormField label="Seating Capacity">
                  {(control) => (
                    <NumberInput
                      {...control}
                      disabled={loading}
                      placeholder="e.g. 43"
                      value={seatingCapacity}
                      onValueChange={setSeatingCapacity}
                    />
                  )}
                </FormField>
              )}

              {isTruck && (
                <FormField label="Truck Type" required htmlFor="deployment-truck-type">
                  <Select disabled={loading} value={truckType} onValueChange={setTruckType}>
                    <SelectTrigger id="deployment-truck-type">
                      <SelectValue placeholder="Select truck type" />
                    </SelectTrigger>
                    <SelectContent>
                      {TRUCK_TYPES.map((t) => (
                        <SelectItem key={t.value} value={t.value}>
                          {t.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormField>
              )}

              {isContainer && (
                <>
                  <FormField label="Length" required htmlFor="deployment-length">
                    <Select
                      disabled={loading}
                      value={containerLength}
                      onValueChange={setContainerLength}
                    >
                      <SelectTrigger id="deployment-length">
                        <SelectValue placeholder="Select length" />
                      </SelectTrigger>
                      <SelectContent>
                        {CONTAINER_LENGTHS.map((l) => (
                          <SelectItem key={l.value} value={l.value}>
                            {l.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormField>

                  <FormField label="Body Type" required htmlFor="deployment-body">
                    <Select
                      disabled={loading}
                      value={containerBodyType}
                      onValueChange={setContainerBodyType}
                    >
                      <SelectTrigger id="deployment-body">
                        <SelectValue placeholder="Select body type" />
                      </SelectTrigger>
                      <SelectContent>
                        {CONTAINER_BODY_TYPES.map((b) => (
                          <SelectItem key={b.value} value={b.value}>
                            {b.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormField>

                  <FormField label="Axle Type" required htmlFor="deployment-axle">
                    <Select disabled={loading} value={axleType} onValueChange={setAxleType}>
                      <SelectTrigger id="deployment-axle">
                        <SelectValue placeholder="Select axle type" />
                      </SelectTrigger>
                      <SelectContent>
                        {AXLE_TYPES.map((a) => (
                          <SelectItem key={a.value} value={a.value}>
                            {a.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormField>
                </>
              )}
            </>
          )}

          <FormField label="Monthly Rate (₹)">
            {(control) => (
              <MoneyInput
                {...control}
                disabled={loading}
                min={0}
                placeholder="Per vehicle"
                value={monthlyRate}
                onValueChange={setMonthlyRate}
              />
            )}
          </FormField>

          <FormField label="Deployed From">
            {(control) => (
              <DatePicker
                {...control}
                today={today}
                clearable
                disabled={loading}
                value={startDate}
                onValueChange={setStartDate}
              />
            )}
          </FormField>

          <FormField label="Until">
            {(control) => (
              <DatePicker
                {...control}
                today={today}
                clearable
                disabled={loading}
                value={endDate}
                onValueChange={setEndDate}
              />
            )}
          </FormField>
        </FormGrid>

        {error && (
          <StyledAlert tone="danger" scrollIntoView>
            {error}
          </StyledAlert>
        )}
      </ModalBody>

      <ModalFooter
        secondaryAction={{ label: "Cancel" }}
        primaryAction={{ label: loading ? "Saving..." : isEdit ? "Update" : "Add", onClick: handleSubmit, icon: <SaveIcon size={16} />, loading: loading }}
      />
    </>
  );
};

export const DeploymentModal: React.FC<DeploymentModalProps> = ({ isOpen, ...rest }) => {
  const isMobile = useIsMobile();
  if (!isMobile) return isOpen ? <DeploymentFormDesktop {...rest} /> : null;
  return (
  <Modal open={isOpen} onOpenChange={(open) => !open && rest.onClose()}>
    <StyledModalContent>
      {isOpen && <DeploymentForm {...rest} />}
    </StyledModalContent>
  </Modal>
  );
};

export default DeploymentModal;
