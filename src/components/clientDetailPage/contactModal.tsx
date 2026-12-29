"use client";

import { phoneDigits } from "@/lib/phone";
import { FormField } from "@ui/components/formField";
import { SaveIcon } from "@ui/icons";
import React from "react";
import { Input } from "@ui/components/input";
import { LookupSelect } from "@/components/lookupSelect";
import { Modal, ModalBody, ModalHeader, ModalTitle, ModalDescription, ModalFooter } from "@ui/components/modal";
import type { ClientContact } from "@/components/clientsPage/clientsPage.types";
import { Grid, Stack, StyledCheckbox, Text4, Text5, StyledModalContent, StyledError } from "./contactModal.styled";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { ContactFormDesktop } from "./contactFormDesktop";
import { useContactForm } from "./contactModal.hooks";

export interface ContactModalProps {
  isOpen: boolean;
  clientId: number;
  /** Shown under the title on a wide screen. */
  clientName?: string;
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
  const {
    isEdit,
    name,
    setName,
    role,
    setRole,
    designation,
    setDesignation,
    phone,
    setPhone,
    altPhone,
    setAltPhone,
    email,
    setEmail,
    isPrimary,
    setIsPrimary,
    loading,
    error,
    fieldErrors,
    setFieldErrors,
    handleSubmit,
  } = useContactForm({ clientId, contactToEdit, onClose, onSuccess });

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

          <Stack label="Email" htmlFor="contact-email" error={fieldErrors.email}>
            {(control) => (
              <Input {...control}
                type="email"
                disabled={loading}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setFieldErrors((p) => ({ ...p, email: "" }));
                }}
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

export const ContactModal: React.FC<ContactModalProps> = ({ isOpen, ...rest }) => {
  const isMobile = useIsMobile();
  if (!isMobile) return isOpen ? <ContactFormDesktop {...rest} /> : null;
  return (
  <Modal open={isOpen} onOpenChange={(open) => !open && rest.onClose()}>
    <StyledModalContent>
      {isOpen && <ContactForm {...rest} />}
    </StyledModalContent>
  </Modal>
  );
};

export default ContactModal;
