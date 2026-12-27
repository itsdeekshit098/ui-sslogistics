"use client";

import { useIsMobile } from "@ui/hooks/useIsMobile";
import { plateText } from "@ui/utils/spacedPlate";
import { useOptionalToast } from "@ui/components/toast";
import { SaveIcon } from "@ui/icons";
import React, { useCallback, useState } from "react";
import { EditVehicleModalProps } from "./editVehicleModal.types";
import { Vehicle, VehicleOwner } from "@/components/vehiclesPage/vehiclesPage.types";
import { Modal, ModalHeader, ModalTitle, ModalBody, ModalFooter } from "@ui/components/modal";
import { VehicleFormFields } from "@/components/vehicleFormFields";
import { AddVehicleOwnerModal } from "@/components/addVehicleOwnerModal";
import { useVehicleForm } from "@/hooks/useVehicleForm";
import { useVehicleOwners } from "@/hooks/useVehicleOwners";
import { updateVehicle } from "@/services/vehiclesService";
import { Box2, StyledModalContent, StyledModalDescription, StyledError } from "./editVehicleModal.styled";

/**
 * Inner form — mounts/unmounts with modal visibility so form state resets
 * naturally on each open (same pattern as CreateVehicleModal).
 */
const EditVehicleForm: React.FC<{
  vehicle: Vehicle;
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
}> = ({ vehicle, onClose, onSuccess }) => {
  const isMobile = useIsMobile();
  const { toast } = useOptionalToast();
  const { formData, errors, submitError, loading, handleChange, handleSelectChange, handleVehicleTypeChange, handleOwnerTypeChange, handleNumberChange, handleSubmit } =
    useVehicleForm({
      initialVehicle: vehicle,
      onSubmit: (payload) => updateVehicle(vehicle.id, payload),
      onSuccess: async () => {
        toast({ title: "Vehicle updated", tone: "success" });
        await onSuccess();
        onClose();
      },
    });

  const { owners, loading: ownersLoading, failed: ownersFailed, addOwner } = useVehicleOwners();
  const [showAddOwner, setShowAddOwner] = useState(false);

  const handleOwnerAdded = useCallback((newOwner: VehicleOwner) => {
    addOwner(newOwner);
    // Adopt the new owner's type too — it can be changed inside the add-owner
    // modal, and syncing only the name would persist a mismatched pair.
    handleSelectChange("owner_type", newOwner.owner_type);
    handleSelectChange("owner_name", newOwner.name);
    setShowAddOwner(false);
  }, [addOwner, handleSelectChange]);

  return (
    <>
      <ModalHeader>
        <ModalTitle>{isMobile ? "Edit Vehicle" : "Edit vehicle"}</ModalTitle>
        <StyledModalDescription>
          {isMobile ? "Make changes to the vehicle details here." : plateText(vehicle.vehicle_number)}
        </StyledModalDescription>
      </ModalHeader>
      <ModalBody>
        <Box2>
        {submitError && (
          <StyledError tone="danger" scrollIntoView>
            {submitError}
          </StyledError>
        )}

        <VehicleFormFields
          formData={formData}
          errors={errors}
          disabled={loading}
          owners={owners}
          ownersLoading={ownersLoading}
          ownersFailed={ownersFailed}
          onChange={handleChange}
          onSelectChange={handleSelectChange}
          onVehicleTypeChange={handleVehicleTypeChange}
          onOwnerTypeChange={handleOwnerTypeChange}
          onNumberChange={handleNumberChange}
          onAddOwnerClick={() => setShowAddOwner(true)}
          testIdPrefix="components-editVehicleModal-editVehicleModal"
        />

        <AddVehicleOwnerModal
          isOpen={showAddOwner}
          defaultOwnerType={formData.owner_type}
          onClose={() => setShowAddOwner(false)}
          onSuccess={handleOwnerAdded}
        />

        </Box2>
      </ModalBody>
      {/* Pinned below the scrolling fields, like every other form — on a
          phone the buttons were at the very bottom of a long scroll. */}
      <ModalFooter
        secondaryAction={{ label: "Cancel", "data-testid": "components-editVehicleModal-editVehicleModal-button-1" }}
        primaryAction={{ label: loading ? isMobile ? "Saving..." : "Saving…" : "Save changes", onClick: handleSubmit, icon: <SaveIcon size={16} />, loading: loading, "data-testid": "components-editVehicleModal-editVehicleModal-button-2" }}
      />
    </>
  );
};

/**
 * Wrapper — conditionally mounts/unmounts the form. Mirrors CreateVehicleModal
 * so the two flows share the same chrome instead of drifting (the previous
 * inline edit modal used a different Modal/ModalHeader/ModalFooter layout and
 * had no Cancel button).
 */
const EditVehicleModal: React.FC<EditVehicleModalProps> = ({
  isOpen,
  vehicle,
  onClose,
  onSuccess,
}) => {
  return (
    <Modal open={isOpen && !!vehicle} onOpenChange={(open) => !open && onClose()}>
      <StyledModalContent className="scrollbar-custom">
        {vehicle && (
          <EditVehicleForm
            vehicle={vehicle}
            onClose={onClose}
            onSuccess={onSuccess}
          />
        )}
      </StyledModalContent>
    </Modal>
  );
};

export default EditVehicleModal;
