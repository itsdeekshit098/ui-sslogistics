"use client";

import React, { useState, useCallback } from "react";
import type { AddVehicleOwnerModalProps } from "./addVehicleOwnerModal.types";
import { Button } from "@ui/components/button";
import { Label } from "@ui/components/label";
import { Select, SelectContent, SelectItem, SelectValue } from "@ui/components/select";
import { Modal, ModalBody, ModalHeader, ModalTitle, ModalDescription, ModalFooter } from "@ui/components/modal";
import { OWNER_TYPES } from "@/components/vehiclesPage/vehiclesPage.types";
import { Box2, Stack, Stack2, StyledInput, StyledSelectTrigger, StyledSpinner, Text2, Text3, StyledModalContent, StyledSaveIcon } from "./addVehicleOwnerModal.styled";

const AddVehicleOwnerForm: React.FC<{
  defaultOwnerType?: AddVehicleOwnerModalProps["defaultOwnerType"];
  ownerToEdit?: AddVehicleOwnerModalProps["ownerToEdit"];
  onClose: () => void;
  onSuccess: AddVehicleOwnerModalProps["onSuccess"];
}> = ({ defaultOwnerType, ownerToEdit, onClose, onSuccess }) => {
  const isEdit = !!ownerToEdit;
  const [name, setName] = useState(ownerToEdit?.name ?? "");
  const [ownerType, setOwnerType] = useState(
    ownerToEdit?.owner_type ?? defaultOwnerType ?? "",
  );
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleClose = useCallback(() => {
    if (!loading) onClose();
  }, [loading, onClose]);

  const handleSubmit = async () => {
    const errors: Record<string, string> = {};

    if (!name.trim()) {
      errors.name = "Owner name is required";
    }
    if (!ownerType) {
      errors.owner_type = "Owner type is required";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setLoading(true);
    setSubmitError(null);

    try {
      const response = await fetch("/api/vehicle-owners", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          isEdit
            ? { id: ownerToEdit!.id, name: name.trim(), owner_type: ownerType }
            : { name: name.trim(), owner_type: ownerType },
        ),
      });

      const data = await response.json();

      if (response.ok) {
        onSuccess(data.data.owner);
        onClose();
      } else {
        setSubmitError(data.error || "Failed to save owner");
      }
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <ModalHeader>
        <ModalTitle>{isEdit ? "Edit Owner" : "Add New Owner"}</ModalTitle>
        <ModalDescription>
          {isEdit
            ? "Update this owner's name or type."
            : "Add an owner (proprietorship or external party) for vehicles."}
        </ModalDescription>
      </ModalHeader>

      <ModalBody>
        <Stack>
          <Stack2>
            <Label htmlFor="owner_type">
              Owner Type <Text2>*</Text2>
            </Label>
            <Select
              disabled={loading}
              value={ownerType}
              onValueChange={(val) => {
                setOwnerType(val as typeof ownerType);
                setFieldErrors((prev) => ({ ...prev, owner_type: "" }));
              }}
            >
              <StyledSelectTrigger
                $fieldErrorsOwnerType={Boolean(fieldErrors.owner_type)}
              >
                <SelectValue placeholder="Select Owner Type" />
              </StyledSelectTrigger>
              <SelectContent>
                {OWNER_TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {fieldErrors.owner_type && (
              <Text3>
                {fieldErrors.owner_type}
              </Text3>
            )}
          </Stack2>

          <Stack2>
            <Label htmlFor="name">
              Owner Name <Text2>*</Text2>
            </Label>
            <StyledInput
              disabled={loading}
              id="name"
              placeholder="e.g. My Proprietorship / Dad's Proprietorship / ABC Logistics"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setFieldErrors((prev) => ({ ...prev, name: "" }));
              }}
              $fieldErrorsName={Boolean(fieldErrors.name)}
            />
            {fieldErrors.name && (
              <Text3>{fieldErrors.name}</Text3>
            )}
          </Stack2>
        </Stack>

        {submitError && (
          <Box2>
            {submitError}
          </Box2>
        )}
      </ModalBody>

      <ModalFooter>
        <Button variant="outline" onClick={handleClose} disabled={loading}>
          Cancel
        </Button>
        <Button onClick={handleSubmit} disabled={loading}>
          {loading ? (
            <StyledSpinner size="sm" />
          ) : (
            <StyledSaveIcon size={16} />
          )}
          {loading ? "Saving..." : isEdit ? "Update Owner" : "Add Owner"}
        </Button>
      </ModalFooter>
    </>
  );
};

const AddVehicleOwnerModal: React.FC<AddVehicleOwnerModalProps> = ({
  isOpen,
  defaultOwnerType,
  ownerToEdit,
  onClose,
  onSuccess,
}) => {
  return (
    <Modal open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <StyledModalContent>
        {isOpen && (
          <AddVehicleOwnerForm
            defaultOwnerType={defaultOwnerType}
            ownerToEdit={ownerToEdit}
            onClose={onClose}
            onSuccess={onSuccess}
          />
        )}
      </StyledModalContent>
    </Modal>
  );
};

export { AddVehicleOwnerModal };
export default AddVehicleOwnerModal;
