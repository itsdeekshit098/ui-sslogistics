"use client";

import React, { useState } from "react";
import { Button } from "@ui/components/button";
import { Input } from "@ui/components/input";
import { Label } from "@ui/components/label";
import { LookupSelect } from "@/components/lookupSelect";
import { Modal, ModalBody, ModalHeader, ModalTitle, ModalDescription, ModalFooter } from "@ui/components/modal";
import type { ClientContact } from "@/components/clientsPage/clientsPage.types";
import { Box2, Grid, Stack, Stack2, StyledCheckbox, StyledInput, StyledInput2, StyledInput3, StyledSpinner, Text2, Text3, Text4, Text5, StyledModalContent, StyledSaveIcon } from "./contactModal.styled";

export interface ContactModalProps {
  isOpen: boolean;
  clientId: number;
  contactToEdit?: ClientContact | null;
  onClose: () => void;
  onSuccess: () => void;
}

const ContactForm: React.FC<Omit<ContactModalProps, "isOpen">> = ({
  clientId,
  contactToEdit,
  onClose,
  onSuccess,
}) => {
  const isEdit = !!contactToEdit;

  const [name, setName] = useState(contactToEdit?.name ?? "");
  const [role, setRole] = useState(contactToEdit?.role ?? "");
  const [designation, setDesignation] = useState(contactToEdit?.designation ?? "");
  const [phone, setPhone] = useState(contactToEdit?.phone ?? "");
  const [altPhone, setAltPhone] = useState(contactToEdit?.alt_phone ?? "");
  const [email, setEmail] = useState(contactToEdit?.email ?? "");
  const [isPrimary, setIsPrimary] = useState(contactToEdit?.is_primary ?? false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleSubmit = async () => {
    const errors: Record<string, string> = {};
    if (!name.trim()) errors.name = "Name is required";
    if (phone.trim() && !/^[6-9]\d{9}$/.test(phone.trim())) {
      errors.phone = "Enter a valid 10-digit mobile number";
    }
    if (altPhone.trim() && !/^[6-9]\d{9}$/.test(altPhone.trim())) {
      errors.altPhone = "Enter a valid 10-digit mobile number";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setLoading(true);
    setError(null);

    const payload: Record<string, unknown> = {
      name: name.trim(),
      role: role || null,
      designation: designation.trim() || null,
      phone: phone.trim() || null,
      alt_phone: altPhone.trim() || null,
      email: email.trim() || null,
      is_primary: isPrimary,
    };
    if (isEdit) payload.id = contactToEdit!.id;

    try {
      const res = await fetch(`/api/clients/${clientId}/contacts`, {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();

      if (res.ok) {
        onSuccess();
        onClose();
      } else {
        setError(json.error || "Failed to save contact");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <ModalHeader>
        <ModalTitle>{isEdit ? "Edit Contact" : "Add Contact"}</ModalTitle>
        <ModalDescription>
          Someone at this company worth having a number for — HR for the
          contract, operations for the vehicles, accounts for the money.
        </ModalDescription>
      </ModalHeader>

      <ModalBody>
        <Grid>
          <Stack>
            <Label htmlFor="contact-name">
              Name <Text2>*</Text2>
            </Label>
            <StyledInput
              id="contact-name"
              autoFocus
              disabled={loading}
              maxLength={150}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setFieldErrors((p) => ({ ...p, name: "" }));
              }}
              $fieldErrorsName={Boolean(fieldErrors.name)}
            />
            {fieldErrors.name && (
              <Text3>{fieldErrors.name}</Text3>
            )}
          </Stack>

          <Stack2>
            <Label htmlFor="contact-role">Role</Label>
            <LookupSelect
              id="contact-role"
              category="contact_role"
              addLabel="contact role"
              placeholder="Select role"
              value={role}
              onValueChange={setRole}
              disabled={loading}
            />
          </Stack2>

          <Stack2>
            <Label htmlFor="contact-designation">Designation</Label>
            <Input
              id="contact-designation"
              disabled={loading}
              placeholder="e.g. Senior Manager"
              maxLength={100}
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
            />
          </Stack2>

          <Stack2>
            <Label htmlFor="contact-phone">Phone</Label>
            <StyledInput2
              id="contact-phone"
              inputMode="numeric"
              disabled={loading}
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                setFieldErrors((p) => ({ ...p, phone: "" }));
              }}
              $fieldErrorsPhone={Boolean(fieldErrors.phone)}
            />
            {fieldErrors.phone && (
              <Text3>{fieldErrors.phone}</Text3>
            )}
          </Stack2>

          <Stack2>
            <Label htmlFor="contact-alt-phone">Alternate Phone</Label>
            <StyledInput3
              id="contact-alt-phone"
              inputMode="numeric"
              disabled={loading}
              value={altPhone}
              onChange={(e) => {
                setAltPhone(e.target.value);
                setFieldErrors((p) => ({ ...p, altPhone: "" }));
              }}
              $fieldErrorsAltPhone={Boolean(fieldErrors.altPhone)}
            />
            {fieldErrors.altPhone && (
              <Text3>{fieldErrors.altPhone}</Text3>
            )}
          </Stack2>

          <Stack>
            <Label htmlFor="contact-email">Email</Label>
            <Input
              id="contact-email"
              type="email"
              disabled={loading}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Stack>

          <StyledCheckbox
            disabled={loading}
            checked={isPrimary}
            onCheckedChange={setIsPrimary}
          >
            <Text4>
              Primary contact
              <Text5>
                — replaces whoever is currently marked primary
              </Text5>
            </Text4>
          </StyledCheckbox>
        </Grid>

        {error && (
          <Box2>
            {error}
          </Box2>
        )}
      </ModalBody>

      <ModalFooter>
        <Button variant="outline" onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button onClick={handleSubmit} disabled={loading}>
          {loading ? (
            <StyledSpinner size="sm" />
          ) : (
            <StyledSaveIcon size={16} />
          )}
          {loading ? "Saving..." : isEdit ? "Update" : "Add"}
        </Button>
      </ModalFooter>
    </>
  );
};

export const ContactModal: React.FC<ContactModalProps> = ({ isOpen, ...rest }) => (
  <Modal open={isOpen} onOpenChange={(open) => !open && rest.onClose()}>
    <StyledModalContent>
      {isOpen && <ContactForm {...rest} />}
    </StyledModalContent>
  </Modal>
);

export default ContactModal;
