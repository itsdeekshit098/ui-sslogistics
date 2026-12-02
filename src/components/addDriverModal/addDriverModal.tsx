"use client";

import { driversList } from "@/store/lists";
import { phoneDigits } from "@/lib/phone";
import { useAppDispatch } from "@/store/hooks";
import { useOptionalToast } from "@ui/components/toast";
import { FormField } from "@ui/components/formField";
import { SaveIcon } from "@ui/icons";
import React, { useState } from "react";
import { callApi } from "@/lib/callApi";
import type { AddDriverModalProps } from "./addDriverModal.types";
import { Input } from "@ui/components/input";
import { Modal, ModalBody, ModalHeader, ModalTitle, ModalDescription, ModalFooter } from "@ui/components/modal";
import { Box2, Item, Paragraph2, Paragraph3, Stack, Text2, Text3, Stack2, StyledModalContent, StyledError } from "./addDriverModal.styled";

const PHONE_REGEX = /^[6-9]\d{9}$/;

/** A driver the server thinks might be the person being added. */
interface SimilarDriver {
  id: number;
  name: string;
  place: string | null;
  phone: string | null;
  is_active: boolean;
}

const AddDriverForm: React.FC<{
  onClose: () => void;
  onSuccess: AddDriverModalProps["onSuccess"];
  driverToEdit?: AddDriverModalProps["driverToEdit"];
}> = ({ onClose, onSuccess, driverToEdit }) => {
  const { toast } = useOptionalToast();
  const dispatch = useAppDispatch();
  const isEdit = !!driverToEdit;

  const [formData, setFormData] = useState({
    name: driverToEdit?.name || "",
    phone: driverToEdit?.phone || "",
    place: driverToEdit?.place || "",
    dl_number: driverToEdit?.dl_number || "",
    photo_url: driverToEdit?.photo_url || "",
  });

  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  // Drivers with a similar name, from the server. Shown so the person adding
  // can see who they might be duplicating and decide; an exact name or a
  // repeated DL is refused outright and never lands here.
  const [similar, setSimilar] = useState<SimilarDriver[] | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id } = e.target;
    const value = id === "phone" ? phoneDigits(e.target.value) : e.target.value;
    setFormData((prev) => ({ ...prev, [id]: value }));
    setFieldErrors((prev) => ({ ...prev, [id]: "" }));
    setSubmitError(null);
    // Editing the name makes the previous warning stale.
    if (id === "name") setSimilar(null);
  };

  const handleSubmit = async (confirmSimilar = false) => {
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

    const fields = {
      name: formData.name.trim(),
      phone: formData.phone.trim() || undefined,
      place: formData.place.trim() || undefined,
      dl_number: formData.dl_number.trim() || undefined,
      photo_url: formData.photo_url.trim() || undefined,
    };
    const result = await callApi<{ driver: Parameters<AddDriverModalProps["onSuccess"]>[0] }>("/api/drivers", {
      method: isEdit && driverToEdit ? "PUT" : "POST",
      body:
        isEdit && driverToEdit
          ? { id: driverToEdit.id, ...fields }
          : { ...fields, ...(confirmSimilar ? { confirm_similar: true } : {}) },
      fallbackError: "Failed to save driver",
    });
    setLoading(false);

    if (result.ok) {
      toast({ title: isEdit ? "Driver updated" : "Driver added", tone: "success" });
      // Every dropdown that offers this list shows the change: a new record is
      // added to the stored list; an edit clears it so it loads again.
      dispatch(isEdit ? driversList.clear() : driversList.add(result.data.driver));
      onSuccess(result.data.driver);
      onClose();
    } else if (result.code === "SIMILAR_DRIVER_EXISTS") {
      // Not a failure: the server is asking whether this is the same person.
      setSimilar((result.details?.similar as SimilarDriver[] | undefined) ?? []);
      setSubmitError(null);
    } else {
      setSubmitError(result.error);
      setSimilar(null);
    }
  };

  return (
    <>
      <ModalHeader>
        <ModalTitle>{isEdit ? "Edit Driver" : "Add New Driver"}</ModalTitle>
        <ModalDescription>
          {isEdit ? "Update driver details." : "Create a new driver profile."}
        </ModalDescription>
      </ModalHeader>

      <ModalBody>
        <Stack2>
        {/* Name */}
        <FormField label="Name" required htmlFor="name" error={fieldErrors.name}>
          {(control) => (
            <Input {...control} disabled={loading}
              placeholder="Driver name"
              value={formData.name}
              onChange={handleChange}
            />
          )}
        </FormField>

        {/* Phone */}
        <FormField label="Phone Number" htmlFor="phone" error={fieldErrors.phone}>
          {(control) => (
            <Input {...control} disabled={loading}
              type="tel"
              inputMode="numeric"
              maxLength={10}
              autoComplete="tel"
              placeholder="10-digit mobile number"
              value={formData.phone}
              onChange={handleChange}
            />
          )}
        </FormField>

        {/* Place */}
        <FormField label="Place / Address" htmlFor="place">
          {(control) => (
            <Input {...control} disabled={loading}
              placeholder="City or area"
              value={formData.place}
              onChange={handleChange}
            />
          )}
        </FormField>

        {/* DL Number */}
        <FormField label="DL Number" htmlFor="dl_number">
          {(control) => (
            <Input {...control} disabled={loading}
              placeholder="Driving licence number"
              value={formData.dl_number}
              onChange={handleChange}
            />
          )}
        </FormField>

        {/* Photo URL */}
        <FormField label="Photo URL" htmlFor="photo_url">
          {(control) => (
            <Input {...control} disabled={loading}
              placeholder="Paste a photo link"
              value={formData.photo_url}
              onChange={handleChange}
            />
          )}
        </FormField>

        {submitError && (
          <StyledError tone="danger" scrollIntoView>
            {submitError}
          </StyledError>
        )}

        {similar && similar.length > 0 && (
          <Box2
            role="alert"
          >
            <Paragraph2>
              {similar.length === 1
                ? "A driver with a similar name already exists"
                : `${similar.length} drivers with similar names already exist`}
            </Paragraph2>
            <Stack>
              {similar.map((row) => (
                <Item key={row.id}>
                  <Text2>{row.name}</Text2>
                  {[row.place, row.phone, row.is_active ? null : "inactive"]
                    .filter(Boolean)
                    .map((part) => (
                      <Text3 key={String(part)}>
                        {" · "}
                        {part}
                      </Text3>
                    ))}
                </Item>
              ))}
            </Stack>
            <Paragraph3>
              If this is the same person, cancel and use the existing driver — adding a second
              row splits their attendance and salary. If it is someone else, add them anyway.
            </Paragraph3>
          </Box2>
        )}
        </Stack2>
      </ModalBody>

      <ModalFooter
        secondaryAction={{ label: "Cancel" }}
        primaryAction={{ label: similar !== null ? "Add anyway" : isEdit ? "Update Driver" : "Save Driver", onClick: () => handleSubmit(similar !== null), icon: <SaveIcon size={16} />, loading: loading }}
      />
    </>
  );
};

const AddDriverModal: React.FC<AddDriverModalProps> = (props) => {
  const {
    isOpen,
    onClose,
    onSuccess,
    mode = "standalone",
    driverToEdit,
  } = props;

  return (
    <Modal open={isOpen} onOpenChange={(open) => !open && onClose()} nested={mode === "nested"}>
      <StyledModalContent>
        {isOpen && (
          <AddDriverForm
            onClose={onClose}
            onSuccess={onSuccess}
            driverToEdit={driverToEdit}
          />
        )}
      </StyledModalContent>
    </Modal>
  );
};

export default AddDriverModal;
