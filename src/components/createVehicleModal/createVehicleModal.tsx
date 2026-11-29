"use client";

import { useOptionalToast } from "@ui/components/toast";
import { SaveIcon } from "@ui/icons";
import React, { useCallback, useState } from "react";
import { CreateVehicleModalProps } from "./createVehicleModal.types";
import { Modal, ModalHeader, ModalTitle, ModalBody, ModalFooter } from "@ui/components/modal";
import { VehicleFormFields } from "@/components/vehicleFormFields";
import { AddVehicleOwnerModal } from "@/components/addVehicleOwnerModal";
import { useVehicleForm } from "@/hooks/useVehicleForm";
import { useVehicleOwners } from "@/hooks/useVehicleOwners";
import { createVehicle } from "@/services/vehiclesService";
import { VehicleOwner } from "@/components/vehiclesPage/vehiclesPage.types";
import { Text } from "@ui/components/text";
import { Box2, Box4, StyledModalContent, StyledModalDescription, StyledError } from "./createVehicleModal.styled";

/**
 * Inner form component that mounts/unmounts with modal visibility.
 * This ensures form state is naturally reset on each open — no useEffect needed.
 */
const CreateVehicleForm: React.FC<{
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
}> = ({ onClose, onSuccess }) => {
  const { toast } = useOptionalToast();
  const { formData, errors, submitError, loading, handleChange, handleSelectChange, handleVehicleTypeChange, handleOwnerTypeChange, handleNumberChange, handleSubmit } =
    useVehicleForm({
      onSubmit: createVehicle,
      onSuccess: async () => {
        toast({ title: "Vehicle added", tone: "success" });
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
        <ModalTitle>Add New Vehicle</ModalTitle>
        <StyledModalDescription>
          Register a new vehicle to the fleet.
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
          testIdPrefix="components-createVehicleModal-createVehicleModal"
        />

        <AddVehicleOwnerModal
          isOpen={showAddOwner}
          defaultOwnerType={formData.owner_type}
          onClose={() => setShowAddOwner(false)}
          onSuccess={handleOwnerAdded}
        />

        <Box4>
          <Text as="strong">Note:</Text> You will be able to securely upload PDF and
          Image documents (RC, FC, Insurance, etc.) to Supabase Storage by
          clicking &quot;Manage Docs&quot; on the main vehicle table after
          successfully creating this vehicle entry.
        </Box4>
      </Box2>
      </ModalBody>
      {/* Pinned below the scrolling fields, like every other form — on a
          phone the buttons were at the very bottom of a long scroll. */}
      <ModalFooter
        secondaryAction={{ label: "Cancel", "data-testid": "components-createVehicleModal-createVehicleModal-button-1" }}
        primaryAction={{ label: loading ? "Saving..." : "Save Vehicle", onClick: handleSubmit, icon: <SaveIcon size={16} />, loading: loading, "data-testid": "components-createVehicleModal-createVehicleModal-button-2" }}
      />
    </>
  );
};

/**
 * Wrapper that conditionally mounts/unmounts the form.
 * This pattern avoids useEffect-based state resets entirely.
 */
const CreateVehicleModal: React.FC<CreateVehicleModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  return (
    <Modal open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <StyledModalContent className="scrollbar-custom">
        <CreateVehicleForm onClose={onClose} onSuccess={onSuccess} />
      </StyledModalContent>
    </Modal>
  );
};

export default CreateVehicleModal;
