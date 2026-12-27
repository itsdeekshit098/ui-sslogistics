"use client";

import { specializationsList } from "@/store/lists";
import { phoneDigits } from "@/lib/phone";
import { techniciansList } from "@/store/lists";
import { useAppDispatch } from "@/store/hooks";
import { useOptionalToast } from "@ui/components/toast";
import { FormField, WideSlot } from "@ui/components/formField";
import { CheckboxGroup } from "@ui/components/checkbox";
import { FormNotice } from "@ui/patterns/formNotice";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import React, { useState } from "react";
import { callApi } from "@/lib/callApi";
import { XIcon, SaveIcon, PlusIcon } from "@ui/icons";
import type { AddTechnicianModalProps } from "./addTechnicianModal.types";
import { Input } from "@ui/components/input";
import { Modal, ModalBody, ModalHeader, ModalTitle, ModalDescription, ModalFooter } from "@ui/components/modal";
import { Row, Row2, Row3, Row4, Row5, Stack, Stack2, StyledButton, StyledInput3, StyledLabel, StyledModalContent, StyledError } from "./addTechnicianModal.styled";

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
  const isMobile = useIsMobile();
  const { toast } = useOptionalToast();
  const dispatch = useAppDispatch();
  const isEdit = !!technicianToEdit;
  const [localSpecializations, setLocalSpecializations] = useState(
    initialSpecializations,
  );

  const [seenSpecializations, setSeenSpecializations] = useState(initialSpecializations);
  if (seenSpecializations !== initialSpecializations) {
    setSeenSpecializations(initialSpecializations);
    setLocalSpecializations(initialSpecializations);
  }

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

    // If saving the new name fails, it is still added to this technician;
    // it just won't be offered as a choice next time.
    const result = await callApi<{ specialization?: AddTechnicianModalProps["specializations"][number] }>("/api/specializations", {
      method: "POST",
      body: { name: trimmed },
    });
    const newSpec = result.ok ? result.data?.specialization : undefined;
    if (newSpec && !localSpecializations.find((s) => s.id === newSpec.id)) {
      setLocalSpecializations((prev) => [...prev, newSpec]);
      onSpecializationAdded?.(newSpec);
      dispatch(specializationsList.add(newSpec));
    }

    setFormData((prev) => ({
      ...prev,
      specializations: [...prev.specializations, trimmed],
    }));
    setCustomSpec("");
  };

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
      errors.name = isMobile ? "Name is required" : "Enter the name";
    }

    if (formData.phone.trim() && !PHONE_REGEX.test(formData.phone.trim())) {
      errors.phone = isMobile ? "Invalid Indian mobile number (10 digits)" : "Enter a 10-digit mobile number";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setLoading(true);
    setSubmitError(null);

    const fields = {
      name: formData.name.trim(),
      phone: formData.phone.trim() || undefined,
      location: formData.location.trim() || undefined,
      specializations: formData.specializations,
    };
    const editing = isEdit && technicianToEdit;
    const result = await callApi<{ technician: Parameters<AddTechnicianModalProps["onSuccess"]>[0] }>("/api/technicians", {
      method: editing ? "PUT" : "POST",
      body: editing ? { id: technicianToEdit.id, ...fields } : fields,
      fallbackError: "Failed to save technician",
    });
    setLoading(false);

    if (result.ok) {
      toast({ title: isMobile ? "Technician saved" : "Mechanic saved", tone: "success" });
      // Every dropdown that offers this list shows the change: a new record is
      // added to the stored list; an edit clears it so it loads again.
      dispatch(isEdit ? techniciansList.clear() : techniciansList.add(result.data.technician));
      onSuccess(result.data.technician);
      onClose();
    } else {
      setSubmitError(result.error);
    }
  };

  // The app's own list, then any skill only this mechanic has.
  const skillNames = localSpecializations.map((s) => s.name);
  const skillChoices = [...skillNames, ...formData.specializations.filter((s) => !skillNames.includes(s))];

  return (
    <>
      <ModalHeader>
        <ModalTitle>{isMobile ? (isEdit ? "Edit Technician" : "Add New Technician") : isEdit ? "Edit mechanic" : "Add a mechanic"}</ModalTitle>
        {isMobile && <ModalDescription>
          {isEdit
            ? "Update technician details and specializations."
            : "Create a new technician profile."}
        </ModalDescription>}
      </ModalHeader>

      <ModalBody>
        <Stack>
        <FormField wideAt={1} wideSpan={6} wideLabel="Name or workshop" label="Name" required htmlFor="name" error={fieldErrors.name}>
          {(control) => (
            <Input {...control} disabled={loading}
              placeholder={isMobile ? "Technician name" : "Workshop name"}
              value={formData.name}
              onChange={handleChange}
            />
          )}
        </FormField>

        <FormField wideAt={2} wideSpan={3} wideLabel="Phone" label="Phone Number" htmlFor="phone" error={fieldErrors.phone}>
          {(control) => (
            <Input {...control} disabled={loading}
              type="tel"
              inputMode="numeric"
              maxLength={10}
              autoComplete="tel"
              placeholder={isMobile ? "10-digit mobile number" : "10-digit mobile"}
              value={formData.phone}
              onChange={handleChange}
            />
          )}
        </FormField>

        <FormField wideAt={3} wideSpan={3} wideLabel="Place" label="Location / Address" htmlFor="location">
          {(control) => (
            <Input {...control} disabled={loading}
              placeholder={isMobile ? "Workshop location" : "Workshop place"}
              value={formData.location}
              onChange={handleChange}
            />
          )}
        </FormField>

        {!isMobile && (
          <>
            <WideSlot at={4}>
              <CheckboxGroup
                variant="boxes"
                label="What do they work on?"
                showLabel
                disabled={loading}
                items={skillChoices.map((name) => ({ value: name, label: name }))}
                value={formData.specializations}
                onValueChange={(next) => setFormData((prev) => ({ ...prev, specializations: next }))}
              />
            </WideSlot>
            <FormField label="Something else" optional wideAt={5} wideSpan={6} hint="It joins the list for next time.">
              {(control) => (
                <Row5>
                  <StyledInput3
                    {...control}
                    disabled={loading}
                    maxLength={100}
                    placeholder="Painting, glass work"
                    value={customSpec}
                    onChange={(e) => setCustomSpec(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addCustomSpecialization();
                      }
                    }}
                  />
                  <StyledButton type="button" variant="outline" onClick={addCustomSpecialization} disabled={!customSpec.trim() || loading}>
                    Add
                  </StyledButton>
                </Row5>
              )}
            </FormField>
          </>
        )}
        {isMobile && (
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
              aria-label="Custom specialization"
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
              icon={<PlusIcon size={16} />}
            >
              Add
            </StyledButton>
          </Row5>
        </Stack2>
        )}

        {!isMobile && (
          <WideSlot at={6}>
            <FormNotice problems={Object.values(fieldErrors).filter(Boolean).length} error={submitError} onRetry={handleSubmit} retrying={loading} />
          </WideSlot>
        )}
        {isMobile && submitError && (
          <StyledError tone="danger" scrollIntoView>
            {submitError}
          </StyledError>
        )}
        </Stack>
      </ModalBody>

      <ModalFooter
        secondaryAction={{ label: "Cancel" }}
        primaryAction={{ label: isMobile ? (isEdit ? "Update Technician" : "Save Technician") : loading ? "Saving…" : isEdit ? "Save changes" : "Save mechanic", onClick: handleSubmit, icon: <SaveIcon size={16} />, loading: loading }}
      />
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
