"use client";

import { useOptionalToast } from "@ui/components/toast";
import { useAppDispatch } from "@/store/hooks";
import { bankAccountsList, entitiesList } from "@/store/lists";
import { SelectTrigger } from "@ui/components/select";
import { FormField } from "@ui/components/formField";
import { Input } from "@ui/components/input";
import { SaveIcon } from "@ui/icons";
import React, { useState } from "react";
import { callApi } from "@/lib/callApi";
import type { AddVehicleOwnerModalProps } from "./addVehicleOwnerModal.types";
import { Select, SelectContent, SelectItem, SelectValue } from "@ui/components/select";
import { Modal, ModalBody, ModalHeader, ModalTitle, ModalDescription, ModalFooter } from "@ui/components/modal";
import { OWNER_TYPES } from "@/components/vehiclesPage/vehiclesPage.types";
import { Stack, StyledModalContent, StyledError } from "./addVehicleOwnerModal.styled";

const AddVehicleOwnerForm: React.FC<{
  defaultOwnerType?: AddVehicleOwnerModalProps["defaultOwnerType"];
  ownerToEdit?: AddVehicleOwnerModalProps["ownerToEdit"];
  onClose: () => void;
  onSuccess: AddVehicleOwnerModalProps["onSuccess"];
}> = ({ defaultOwnerType, ownerToEdit, onClose, onSuccess }) => {
  const { toast } = useOptionalToast();
  const dispatch = useAppDispatch();
  const isEdit = !!ownerToEdit;
  const [name, setName] = useState(ownerToEdit?.name ?? "");
  const [ownerType, setOwnerType] = useState(
    ownerToEdit?.owner_type ?? defaultOwnerType ?? "",
  );
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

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

    const result = await callApi<{ owner: Parameters<AddVehicleOwnerModalProps["onSuccess"]>[0] }>("/api/vehicle-owners", {
      method: isEdit ? "PUT" : "POST",
      body: isEdit
        ? { id: ownerToEdit!.id, name: name.trim(), owner_type: ownerType }
        : { name: name.trim(), owner_type: ownerType },
      fallbackError: "Failed to save owner",
    });
    if (result.ok) {
      toast({ title: "Owner saved", tone: "success" });
      // An owner is a firm or person: every dropdown of those loads again, and
      // so do bank accounts, which show their holder's name.
      dispatch(entitiesList.clear());
      if (isEdit) dispatch(bankAccountsList.clear());
      onSuccess(result.data.owner);
      onClose();
    } else {
      setSubmitError(result.error);
    }
    setLoading(false);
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
          <FormField label="Owner Type" required htmlFor="new-owner-type" error={fieldErrors.owner_type}>
            {(control) => (
              <Select
                disabled={loading}
                value={ownerType}
                onValueChange={(val) => {
                  setOwnerType(val as typeof ownerType);
                  setFieldErrors((prev) => ({ ...prev, owner_type: "" }));
                }}
              >
                <SelectTrigger {...control}
                >
                  <SelectValue placeholder="Select Owner Type" />
                </SelectTrigger>
                <SelectContent>
                  {OWNER_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </FormField>

          <FormField label="Owner Name" required htmlFor="new-owner-name" error={fieldErrors.name}>
            {(control) => (
              <Input {...control}
                disabled={loading}
                placeholder="e.g. My Proprietorship / Dad's Proprietorship / ABC Logistics"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setFieldErrors((prev) => ({ ...prev, name: "" }));
                }}
              />
            )}
          </FormField>
        </Stack>

        {submitError && (
          <StyledError tone="danger" scrollIntoView>
            {submitError}
          </StyledError>
        )}
      </ModalBody>

      <ModalFooter
        secondaryAction={{ label: "Cancel" }}
        primaryAction={{ label: loading ? "Saving..." : isEdit ? "Update Owner" : "Add Owner", onClick: handleSubmit, icon: <SaveIcon size={16} />, loading: loading }}
      />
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
