"use client";

import React, { useState, useCallback } from "react";
import type { AddVendorModalProps } from "./addVendorModal.types";
import { Button } from "@ui/components/button";
import { Input } from "@ui/components/input";
import { Label } from "@ui/components/label";
import { Modal, ModalBody, ModalHeader, ModalTitle, ModalDescription, ModalFooter } from "@ui/components/modal";
import { StyledSpinner, Stack, Stack2, StyledBox, StyledInput, StyledInput2, StyledModalContent, StyledSaveIcon, StyledText, StyledText2 } from "./addVendorModal.styled";

const PHONE_REGEX = /^[6-9]\d{9}$/;

const AddVendorForm: React.FC<{
  onClose: () => void;
  onSuccess: AddVendorModalProps["onSuccess"];
}> = ({ onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    location: "",
  });

  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleClose = useCallback(() => {
    if (!loading) onClose();
  }, [loading, onClose]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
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

    try {
      const response = await fetch("/api/vendors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name.trim(),
          phone: formData.phone.trim() || undefined,
          location: formData.location.trim() || undefined,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        onSuccess(data.data.vendor);
        onClose();
      } else {
        setSubmitError(data.error || "Failed to create vendor");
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
        <ModalTitle>Add New Vendor</ModalTitle>
        <ModalDescription>
          Add a vendor/supplier for spare parts.
        </ModalDescription>
      </ModalHeader>

      <ModalBody>
        <Stack>
          <Stack2>
            <Label htmlFor="name">
              Vendor Name <StyledText>*</StyledText>
            </Label>
            <StyledInput disabled={loading}
              id="name"
              placeholder="e.g. AutoParts India"
              value={formData.name}
              onChange={handleChange}
              $fieldErrorsName={Boolean(fieldErrors.name)}
            />
            {fieldErrors.name && (
              <StyledText2>{fieldErrors.name}</StyledText2>
            )}
          </Stack2>

          <Stack2>
            <Label htmlFor="phone">Phone</Label>
            <StyledInput2 disabled={loading}
              id="phone"
              type="tel"
              autoComplete="tel"
              placeholder="e.g. 9876543210"
              value={formData.phone}
              onChange={handleChange}
              maxLength={10}
              $fieldErrorsPhone={Boolean(fieldErrors.phone)}
            />
            {fieldErrors.phone && (
              <StyledText2>{fieldErrors.phone}</StyledText2>
            )}
          </Stack2>

          <Stack2>
            <Label htmlFor="location">Location</Label>
            <Input disabled={loading}
              id="location"
              placeholder="e.g. Chennai"
              value={formData.location}
              onChange={handleChange}
            />
          </Stack2>
        </Stack>

        {submitError && (
          <StyledBox>
            {submitError}
          </StyledBox>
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
          {loading ? "Adding..." : "Add Vendor"}
        </Button>
      </ModalFooter>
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
