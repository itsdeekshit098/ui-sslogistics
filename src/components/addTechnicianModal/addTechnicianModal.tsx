"use client";

import React, { useState, useEffect, useCallback } from "react";
import { XIcon } from "@ui/icons";
import type { AddTechnicianModalProps } from "./addTechnicianModal.types";
import { Button } from "@ui/components/button";
import { Input } from "@ui/components/input";
import { Label } from "@ui/components/label";
import { Modal, ModalBody, ModalHeader, ModalTitle, ModalDescription, ModalFooter } from "@ui/components/modal";
import { StyledSpinner, Row, Row2, Row3, Row4, Row5, Stack, Stack2, StyledBox, StyledButton, StyledInput, StyledInput2, StyledInput3, StyledLabel, StyledModalContent, StyledPlusIcon, StyledSaveIcon, StyledText, StyledText2 } from "./addTechnicianModal.styled";

const PHONE_REGEX = /^[6-9]\d{9}$/;

const AddTechnicianForm: React.FC<{
  onClose: () => void;
  onSuccess: AddTechnicianModalProps["onSuccess"];
  specializations: AddTechnicianModalProps["specializations"];
  onSpecializationAdded?: AddTechnicianModalProps["onSpecializationAdded"];
  technicianToEdit?: AddTechnicianModalProps["technicianToEdit"];
}> = ({
  onClose,
  onSuccess,
  specializations: initialSpecializations,
  onSpecializationAdded,
  technicianToEdit,
}) => {
  const isEdit = !!technicianToEdit;
  const [localSpecializations, setLocalSpecializations] = useState(
    initialSpecializations,
  );

  useEffect(() => {
    setLocalSpecializations(initialSpecializations);
  }, [initialSpecializations]);

  const [formData, setFormData] = useState({
    name: technicianToEdit?.name || "",
    phone: technicianToEdit?.phone || "",
    location: technicianToEdit?.location || "",
    specializations: technicianToEdit
      ? [...technicianToEdit.specializations]
      : ([] as string[]),
  });

  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [customSpec, setCustomSpec] = useState("");

  const handleClose = useCallback(() => {
    if (!loading) onClose();
  }, [loading, onClose]);

  const toggleSpecialization = (specName: string) => {
    setFormData((prev) => ({
      ...prev,
      specializations: prev.specializations.includes(specName)
        ? prev.specializations.filter((s) => s !== specName)
        : [...prev.specializations, specName],
    }));
  };

  const addCustomSpecialization = async () => {
    const trimmed = customSpec.trim();
    if (!trimmed) return;

    if (formData.specializations.includes(trimmed)) {
      setCustomSpec("");
      return;
    }

    try {
      const res = await fetch("/api/specializations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed }),
      });

      if (res.ok) {
        const json = await res.json();
        const newSpec = json.data?.specialization;
        if (newSpec && !localSpecializations.find((s) => s.id === newSpec.id)) {
          setLocalSpecializations((prev) => [...prev, newSpec]);
          onSpecializationAdded?.(newSpec);
        }
      }
    } catch {
      // specialization save failed silently
    }

    setFormData((prev) => ({
      ...prev,
      specializations: [...prev.specializations, trimmed],
    }));
    setCustomSpec("");
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
    setFieldErrors((prev) => ({ ...prev, [id]: "" }));
    setSubmitError(null);
  };

  const handleSubmit = async () => {
    const errors: Record<string, string> = {};

    if (!formData.name.trim()) {
      errors.name = "Name is required";
    }

    if (formData.phone.trim() && !PHONE_REGEX.test(formData.phone.trim())) {
      errors.phone = "Invalid Indian mobile number (10 digits)";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setLoading(true);
    setSubmitError(null);

    try {
      let res;
      if (isEdit && technicianToEdit) {
        res = await fetch("/api/technicians", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: technicianToEdit.id,
            name: formData.name.trim(),
            phone: formData.phone.trim() || undefined,
            location: formData.location.trim() || undefined,
            specializations: formData.specializations,
          }),
        });
      } else {
        res = await fetch("/api/technicians", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: formData.name.trim(),
            phone: formData.phone.trim() || undefined,
            location: formData.location.trim() || undefined,
            specializations: formData.specializations,
          }),
        });
      }

      const data = await res.json();

      if (res.ok) {
        onSuccess(data.data.technician);
        setLoading(false);
        onClose();
      } else {
        setSubmitError(data.error || "Failed to save technician");
        setLoading(false);
      }
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Network error");
      setLoading(false);
    }
  };

  return (
    <>
      <ModalHeader>
        <ModalTitle>{isEdit ? "Edit Technician" : "Add New Technician"}</ModalTitle>
        <ModalDescription>
          {isEdit
            ? "Update technician details and specializations."
            : "Create a new technician profile."}
        </ModalDescription>
      </ModalHeader>

      <ModalBody>
        <Stack>
        <Stack2>
          <Label htmlFor="name">
            Name <StyledText>*</StyledText>
          </Label>
          <StyledInput disabled={loading}
            id="name"
            placeholder="Technician name"
            value={formData.name}
            onChange={handleChange}
            $fieldErrorsName={Boolean(fieldErrors.name)}
          />
          {fieldErrors.name && (
            <StyledText2>{fieldErrors.name}</StyledText2>
          )}
        </Stack2>

        <Stack2>
          <Label htmlFor="phone">Phone Number</Label>
          <StyledInput2 disabled={loading}
            id="phone"
            type="tel"
            autoComplete="tel"
            placeholder="10-digit mobile number"
            value={formData.phone}
            onChange={handleChange}
            $fieldErrorsPhone={Boolean(fieldErrors.phone)}
          />
          {fieldErrors.phone && (
            <StyledText2>{fieldErrors.phone}</StyledText2>
          )}
        </Stack2>

        <Stack2>
          <Label htmlFor="location">Location / Address</Label>
          <Input disabled={loading}
            id="location"
            placeholder="Workshop location"
            value={formData.location}
            onChange={handleChange}
          />
        </Stack2>

        <Stack2>
          <StyledLabel>Specializations</StyledLabel>
          <Row>
            {localSpecializations.map((spec) => {
              const selected = formData.specializations.includes(spec.name);
              return (
                <Row2
                  key={spec.id}
                  $selected={Boolean(selected)}
                  onClick={() => toggleSpecialization(spec.name)}
                >
                  {spec.name}
                </Row2>
              );
            })}
            {/* Custom specializations not in the db options yet */}
            {formData.specializations
              .filter(
                (s) => !localSpecializations.find((opt) => opt.name === s),
              )
              .map((custom) => (
                <Row3
                  key={custom}
                  onClick={() => toggleSpecialization(custom)}
                >
                  {custom}
                  <Row4>
                    <XIcon size={12} />
                  </Row4>
                </Row3>
              ))}
          </Row>
          <Row5>
            <StyledInput3 disabled={loading}
              placeholder="Custom specialization..."
              value={customSpec}
              onChange={(e) => setCustomSpec(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addCustomSpecialization();
                }
              }}
            />
            <StyledButton
              type="button"
              variant="outline"
              onClick={addCustomSpecialization}
              disabled={!customSpec.trim()}
            >
              <StyledPlusIcon
                size={16}
              />
              Add
            </StyledButton>
          </Row5>
        </Stack2>

        {submitError && (
          <StyledBox>
            {submitError}
          </StyledBox>
        )}
        </Stack>
      </ModalBody>

      <ModalFooter>
        <Button variant="outline" onClick={handleClose} disabled={loading}>
          Cancel
        </Button>
        <Button onClick={handleSubmit} disabled={loading}>
          {loading ? (
            <StyledSpinner size="sm" />
          ) : (
            <StyledSaveIcon
              size={16}
            />
          )}
          {isEdit ? "Update Technician" : "Save Technician"}
        </Button>
      </ModalFooter>
    </>
  );
};

const AddTechnicianModal: React.FC<AddTechnicianModalProps> = (props) => {
  const {
    isOpen,
    onClose,
    onSuccess,
    specializations,
    onSpecializationAdded,
    mode = "standalone",
    technicianToEdit,
  } = props;

  return (
    <Modal open={isOpen} onOpenChange={(open) => !open && onClose()} nested={mode === "nested"}>
      <StyledModalContent>
        {isOpen && (
          <AddTechnicianForm
            onClose={onClose}
            onSuccess={onSuccess}
            specializations={specializations}
            onSpecializationAdded={onSpecializationAdded}
            technicianToEdit={technicianToEdit}
          />
        )}
      </StyledModalContent>
    </Modal>
  );
};

export default AddTechnicianModal;
