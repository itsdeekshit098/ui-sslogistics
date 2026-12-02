"use client";

import { useOptionalToast } from "@ui/components/toast";
import { phoneDigits } from "@/lib/phone";
import { FormField } from "@ui/components/formField";
import { SaveIcon } from "@ui/icons";
import React, { useState } from "react";
import { callApi } from "@/lib/callApi";
import { Input } from "@ui/components/input";
import { LookupSelect } from "@/components/lookupSelect";
import { Modal, ModalBody, ModalHeader, ModalTitle, ModalDescription, ModalFooter } from "@ui/components/modal";
import type { ClientContact } from "@/components/clientsPage/clientsPage.types";
import { Grid, Stack, StyledCheckbox, Text4, Text5, StyledModalContent, StyledError } from "./contactModal.styled";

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
  const { toast } = useOptionalToast();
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

    const result = await callApi(`/api/clients/${clientId}/contacts`, {
      method: isEdit ? "PUT" : "POST",
      body: payload,
      fallbackError: "Failed to save contact",
    });
    if (result.ok) {
      toast({ title: isEdit ? "Contact updated" : "Contact added", tone: "success" });
      onSuccess();
      onClose();
    } else {
      setError(result.error);
    }
    setLoading(false);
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
          <Stack label="Name" required htmlFor="contact-name" error={fieldErrors.name}>
            {(control) => (
              <Input {...control}
                autoFocus
                disabled={loading}
                maxLength={150}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setFieldErrors((p) => ({ ...p, name: "" }));
                }}
              />
            )}
          </Stack>

          <FormField label="Role" htmlFor="contact-role">
            <LookupSelect
              id="contact-role"
              category="contact_role"
              addLabel="contact role"
              placeholder="Select role"
              value={role}
              onValueChange={setRole}
              disabled={loading}
            />
          </FormField>

          <FormField label="Designation" htmlFor="contact-designation">
            {(control) => (
              <Input {...control}
                disabled={loading}
                placeholder="e.g. Senior Manager"
                maxLength={100}
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
              />
            )}
          </FormField>

          <FormField label="Phone" htmlFor="contact-phone" error={fieldErrors.phone}>
            {(control) => (
              <Input {...control}
                inputMode="numeric"
                maxLength={10}
                disabled={loading}
                value={phone}
                onChange={(e) => {
                  setPhone(phoneDigits(e.target.value));
                  setFieldErrors((p) => ({ ...p, phone: "" }));
                }}
              />
            )}
          </FormField>

          <FormField label="Alternate Phone" htmlFor="contact-alt-phone" error={fieldErrors.altPhone}>
            {(control) => (
              <Input {...control}
                inputMode="numeric"
                maxLength={10}
                disabled={loading}
                value={altPhone}
                onChange={(e) => {
                  setAltPhone(phoneDigits(e.target.value));
                  setFieldErrors((p) => ({ ...p, altPhone: "" }));
                }}
              />
            )}
          </FormField>

          <Stack label="Email" htmlFor="contact-email">
            {(control) => (
              <Input {...control}
                type="email"
                disabled={loading}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            )}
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
          <StyledError tone="danger" scrollIntoView>
            {error}
          </StyledError>
        )}
      </ModalBody>

      <ModalFooter
        secondaryAction={{ label: "Cancel" }}
        primaryAction={{ label: loading ? "Saving..." : isEdit ? "Update" : "Add", onClick: handleSubmit, icon: <SaveIcon size={16} />, loading: loading }}
      />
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
