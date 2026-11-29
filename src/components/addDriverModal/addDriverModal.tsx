"use client";

import React, { useState, useCallback } from "react";
import type { AddDriverModalProps } from "./addDriverModal.types";
import { Button } from "@ui/components/button";
import { Input } from "@ui/components/input";
import { Label } from "@ui/components/label";
import { Modal, ModalBody, ModalHeader, ModalTitle, ModalDescription, ModalFooter } from "@ui/components/modal";
import { Box2, Item, Paragraph2, Paragraph3, Stack, StyledSpinner, Text2, Text3, Stack2, Stack3, StyledBox, StyledInput, StyledInput2, StyledModalContent, StyledSaveIcon, StyledText, StyledText2 } from "./addDriverModal.styled";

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

  const handleClose = useCallback(() => {
    if (!loading) onClose();
  }, [loading, onClose]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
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

    try {
      let res;
      if (isEdit && driverToEdit) {
        res = await fetch("/api/drivers", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: driverToEdit.id,
            name: formData.name.trim(),
            phone: formData.phone.trim() || undefined,
            place: formData.place.trim() || undefined,
            dl_number: formData.dl_number.trim() || undefined,
            photo_url: formData.photo_url.trim() || undefined,
          }),
        });
      } else {
        res = await fetch("/api/drivers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: formData.name.trim(),
            phone: formData.phone.trim() || undefined,
            place: formData.place.trim() || undefined,
            dl_number: formData.dl_number.trim() || undefined,
            photo_url: formData.photo_url.trim() || undefined,
            ...(confirmSimilar ? { confirm_similar: true } : {}),
          }),
        });
      }

      const data = await res.json();

      if (res.ok) {
        onSuccess(data.data.driver);
        setLoading(false);
        onClose();
      } else if (data.code === "SIMILAR_DRIVER_EXISTS") {
        // Not a failure: the server is asking whether this is the same person.
        setSimilar(data.similar ?? []);
        setSubmitError(null);
        setLoading(false);
      } else {
        setSubmitError(data.error || "Failed to save driver");
        setSimilar(null);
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
        <ModalTitle>{isEdit ? "Edit Driver" : "Add New Driver"}</ModalTitle>
        <ModalDescription>
          {isEdit ? "Update driver details." : "Create a new driver profile."}
        </ModalDescription>
      </ModalHeader>

      <ModalBody>
        <Stack2>
        {/* Name */}
        <Stack3>
          <Label htmlFor="name">
            Name <StyledText>*</StyledText>
          </Label>
          <StyledInput disabled={loading}
            id="name"
            placeholder="Driver name"
            value={formData.name}
            onChange={handleChange}
            $fieldErrorsName={Boolean(fieldErrors.name)}
          />
          {fieldErrors.name && (
            <StyledText2>{fieldErrors.name}</StyledText2>
          )}
        </Stack3>

        {/* Phone */}
        <Stack3>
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
        </Stack3>

        {/* Place */}
        <Stack3>
          <Label htmlFor="place">Place / Address</Label>
          <Input disabled={loading}
            id="place"
            placeholder="City or area"
            value={formData.place}
            onChange={handleChange}
          />
        </Stack3>

        {/* DL Number */}
        <Stack3>
          <Label htmlFor="dl_number">DL Number</Label>
          <Input disabled={loading}
            id="dl_number"
            placeholder="Driving licence number"
            value={formData.dl_number}
            onChange={handleChange}
          />
        </Stack3>

        {/* Photo URL */}
        <Stack3>
          <Label htmlFor="photo_url">Photo URL</Label>
          <Input disabled={loading}
            id="photo_url"
            placeholder="Paste a photo link"
            value={formData.photo_url}
            onChange={handleChange}
          />
        </Stack3>

        {submitError && (
          <StyledBox>
            {submitError}
          </StyledBox>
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

      <ModalFooter>
        <Button variant="outline" onClick={handleClose} disabled={loading}>
          Cancel
        </Button>
        <Button onClick={() => handleSubmit(similar !== null)} disabled={loading}>
          {loading ? (
            <StyledSpinner size="sm" />
          ) : (
            <StyledSaveIcon size={16} />
          )}
          {similar !== null ? "Add anyway" : isEdit ? "Update Driver" : "Save Driver"}
        </Button>
      </ModalFooter>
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
