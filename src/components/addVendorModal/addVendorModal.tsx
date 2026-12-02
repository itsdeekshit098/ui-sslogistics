"use client";

import { vendorsList } from "@/store/lists";
import { phoneDigits } from "@/lib/phone";
import { useAppDispatch } from "@/store/hooks";
import { useOptionalToast } from "@ui/components/toast";
import { FormField } from "@ui/components/formField";
import { SaveIcon } from "@ui/icons";
import React, { useState } from "react";
import { callApi } from "@/lib/callApi";
import type { AddVendorModalProps } from "./addVendorModal.types";
import { Input } from "@ui/components/input";
import { Modal, ModalBody, ModalHeader, ModalTitle, ModalDescription, ModalFooter } from "@ui/components/modal";
import { Stack, StyledModalContent, StyledError } from "./addVendorModal.styled";

const PHONE_REGEX = /^[6-9]\d{9}$/;

const AddVendorForm: React.FC<{
  onClose: () => void;
  onSuccess: AddVendorModalProps["onSuccess"];
}> = ({ onClose, onSuccess }) => {
  const { toast } = useOptionalToast();
  const dispatch = useAppDispatch();
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    location: "",
  });

  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id } = e.target;
    const value = id === "phone" ? phoneDigits(e.target.value) : e.target.value;
    setFormData((prev) => ({ ...prev, [id]: value }));
    setFieldErrors((prev) => ({ ...prev, [id]: "" }));
    setSubmitError(null);
  };

  const handleSubmit = async () => {
    const errors: Record<string, string> = {};

    if (!formData.name.trim()) {
      errors.name = "Vendor name is required";
    }

    if (formData.phone.trim() && !PHONE_REGEX.test(formData.phone.trim())) {
      errors.phone = "Invalid phone (10 digits starting with 6-9)";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setLoading(true);
    setSubmitError(null);

    const result = await callApi<{ vendor: Parameters<AddVendorModalProps["onSuccess"]>[0] }>("/api/vendors", {
      method: "POST",
      body: {
        name: formData.name.trim(),
        phone: formData.phone.trim() || undefined,
        location: formData.location.trim() || undefined,
      },
      fallbackError: "Failed to create vendor",
    });
    if (result.ok) {
      toast({ title: "Vendor added", tone: "success" });
      // Every vendor dropdown shows the new vendor at once.
      dispatch(vendorsList.add(result.data.vendor));
      onSuccess(result.data.vendor);
      onClose();
    } else {
      setSubmitError(result.error);
    }
    setLoading(false);
  };

  return (
    <>
      <ModalHeader>
        <ModalTitle>Add New Vendor</ModalTitle>
        <ModalDescription>
          Add a vendor/supplier for spare parts.
        </ModalDescription>
      </ModalHeader>

      <ModalBody>
        <Stack>
          <FormField label="Vendor Name" required htmlFor="name" error={fieldErrors.name}>
            {(control) => (
              <Input {...control} disabled={loading}
                placeholder="e.g. AutoParts India"
                value={formData.name}
                onChange={handleChange}
              />
            )}
          </FormField>

          <FormField label="Phone" htmlFor="phone" error={fieldErrors.phone}>
            {(control) => (
              <Input {...control} disabled={loading}
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                placeholder="e.g. 9876543210"
                value={formData.phone}
                onChange={handleChange}
                maxLength={10}
              />
            )}
          </FormField>

          <FormField label="Location" htmlFor="location">
            {(control) => (
              <Input {...control} disabled={loading}
                placeholder="e.g. Chennai"
                value={formData.location}
                onChange={handleChange}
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
        primaryAction={{ label: loading ? "Adding..." : "Add Vendor", onClick: handleSubmit, icon: <SaveIcon size={16} />, loading: loading }}
      />
    </>
  );
};

const AddVendorModal: React.FC<AddVendorModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  return (
    <Modal open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <StyledModalContent>
        {isOpen && <AddVendorForm onClose={onClose} onSuccess={onSuccess} />}
      </StyledModalContent>
    </Modal>
  );
};

export { AddVendorModal };
