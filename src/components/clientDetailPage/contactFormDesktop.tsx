"use client";

import { FieldRow, FieldStack } from "@/components/desktopParts";
import { LookupSelect } from "@/components/lookupSelect";
import { phoneDigits } from "@/lib/phone";
import { FormField } from "@ui/components/formField";
import { Input } from "@ui/components/input";
import { Modal } from "@ui/components/modal";
import { SegmentedControl } from "@ui/components/segmentedControl";
import { FormNotice } from "@ui/patterns/formNotice";
import { useContactForm } from "./contactModal.hooks";
import type { ContactModalProps } from "./contactModal";

/** Someone to call at a client, from 768px. */
export function ContactFormDesktop({ clientId, clientName, contactToEdit, onClose, onSuccess }: Omit<ContactModalProps, "isOpen">) {
  const f = useContactForm({ clientId, contactToEdit, onClose, onSuccess });
  const { loading, fieldErrors, setFieldErrors, isEdit } = f;
  const problems = Object.values(fieldErrors).filter(Boolean).length;
  const clear = (key: string) => setFieldErrors((p) => ({ ...p, [key]: "" }));
  return (
    <Modal
      open
      onOpenChange={(open) => !open && onClose()}
      busy={loading}
      width={560}
      title={isEdit ? `Edit ${contactToEdit?.name}` : "Add a contact"}
      description={clientName}
      secondaryAction={{ label: "Cancel" }}
      primaryAction={{ label: loading ? "Saving…" : isEdit ? "Save changes" : "Save contact", onClick: f.handleSubmit, loading, "data-testid": "contact-form-save" }}
    >
      <FieldStack data-testid="contact-form">
        <FieldRow>
          <FormField label="Name" required error={fieldErrors.name ? "Enter the name" : undefined}>
            {(control) => (
              <Input
                {...control}
                autoFocus={!isEdit}
                disabled={loading}
                placeholder="Full name"
                maxLength={150}
                value={f.name}
                onChange={(e) => {
                  f.setName(e.target.value);
                  clear("name");
                }}
              />
            )}
          </FormField>
          <FormField label="Phone" error={fieldErrors.phone || undefined}>
            {(control) => (
              <Input
                {...control}
                inputMode="numeric"
                maxLength={10}
                placeholder="10-digit mobile"
                disabled={loading}
                value={f.phone}
                onChange={(e) => {
                  f.setPhone(phoneDigits(e.target.value));
                  clear("phone");
                }}
              />
            )}
          </FormField>
        </FieldRow>
        <FieldRow>
          <FormField label="What for" htmlFor="contact-role">
            <LookupSelect id="contact-role" category="contact_role" addLabel="contact role" placeholder="Choose" value={f.role} onValueChange={f.setRole} disabled={loading} />
          </FormField>
          <FormField label="Job title" optional>
            {(control) => <Input {...control} disabled={loading} placeholder="Manager" maxLength={100} value={f.designation} onChange={(e) => f.setDesignation(e.target.value)} />}
          </FormField>
        </FieldRow>
        <FieldRow>
          <FormField label="Other phone" optional error={fieldErrors.altPhone || undefined}>
            {(control) => (
              <Input
                {...control}
                inputMode="numeric"
                maxLength={10}
                disabled={loading}
                value={f.altPhone}
                onChange={(e) => {
                  f.setAltPhone(phoneDigits(e.target.value));
                  clear("altPhone");
                }}
              />
            )}
          </FormField>
          <FormField label="Email" optional>
            {(control) => <Input {...control} type="email" disabled={loading} value={f.email} onChange={(e) => f.setEmail(e.target.value)} />}
          </FormField>
        </FieldRow>
        <FormField label="Call this person first?" hint={f.isPrimary ? "They take the place of whoever is called first now." : undefined}>
          <SegmentedControl
            fullWidth
            aria-label="Call this person first?"
            idPrefix="contact-first"
            disabled={loading}
            items={[
              { key: "yes", label: "Yes" },
              { key: "no", label: "No" },
            ]}
            value={f.isPrimary ? "yes" : "no"}
            onValueChange={(key) => f.setIsPrimary(key === "yes")}
          />
        </FormField>
        <FormNotice problems={problems} error={f.error} onRetry={f.handleSubmit} retrying={loading} />
      </FieldStack>
    </Modal>
  );
}
