"use client";

import { lendersList } from "@/store/lists";
import { phoneDigits } from "@/lib/phone";
import { useAppDispatch } from "@/store/hooks";
import { useOptionalToast } from "@ui/components/toast";
import { FormField } from "@ui/components/formField";
import { SaveIcon } from "@ui/icons";
import React, { useState } from "react";
import { callApi } from "@/lib/callApi";
import { Input } from "@ui/components/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@ui/components/select";
import { Modal, ModalBody, ModalHeader, ModalTitle, ModalDescription, ModalFooter } from "@ui/components/modal";
import type { Lender } from "@/components/loansPage/loansPage.types";
import type { LenderModalProps } from "./lenderModal.types";
import { Stack, StyledModalContent, StyledError } from "./lenderModal.styled";

const LENDER_KINDS = [
  { value: "INSTITUTION", label: "Bank / Finance company" },
  { value: "PRIVATE", label: "Private individual" },
] as const;

const LenderForm: React.FC<{
  defaultKind: "INSTITUTION" | "PRIVATE";
  lenderToEdit?: Lender | null;
  onClose: () => void;
  onSuccess: (lender: Lender) => void;
}> = ({ defaultKind, lenderToEdit, onClose, onSuccess }) => {
  const { toast } = useOptionalToast();
  const dispatch = useAppDispatch();
  const isEdit = !!lenderToEdit;

  const [name, setName] = useState(lenderToEdit?.name ?? "");
  const [lenderKind, setLenderKind] = useState<string>(
    lenderToEdit?.lender_kind ?? defaultKind,
  );
  const [phone, setPhone] = useState(lenderToEdit?.phone ?? "");
  const [contactPerson, setContactPerson] = useState(
    lenderToEdit?.contact_person ?? "",
  );
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleSubmit = async () => {
    const errors: Record<string, string> = {};
    if (!name.trim()) errors.name = "Name is required";
    if (phone.trim() && !/^[6-9]\d{9}$/.test(phone.trim())) {
      errors.phone = "Enter a valid 10-digit mobile number";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setLoading(true);
    setSubmitError(null);

    const payload: Record<string, unknown> = {
      name: name.trim(),
      lender_kind: lenderKind,
      phone: phone.trim() || null,
      contact_person: contactPerson.trim() || null,
    };
    if (isEdit) payload.id = lenderToEdit!.id;

    const result = await callApi<{ lender: Lender }>("/api/lenders", {
      method: isEdit ? "PUT" : "POST",
      body: payload,
      fallbackError: "Failed to save lender",
    });
    if (result.ok) {
      toast({ title: isEdit ? "Changes saved" : "Lender added", tone: "success" });
      // Every dropdown that offers this list shows the change: a new record is
      // added to the stored list; an edit clears it so it loads again.
      dispatch(isEdit ? lendersList.clear() : lendersList.add(result.data.lender));
      onSuccess(result.data.lender);
      onClose();
    } else {
      setSubmitError(result.error);
    }
    setLoading(false);
  };

  return (
    <>
      <ModalHeader>
        <ModalTitle>{isEdit ? "Edit Lender" : "Add Lender"}</ModalTitle>
        <ModalDescription>
          A finance company for EMI loans, or a private individual who lends at
          an agreed rate. Both live in one list, so the same party used either
          way isn&rsquo;t entered twice.
        </ModalDescription>
      </ModalHeader>

      <ModalBody>
        <Stack>
          <FormField label="Name" required htmlFor="lender-name" error={fieldErrors.name}>
            {(control) => (
              <Input {...control}
                autoFocus
                disabled={loading}
                placeholder="e.g. Shriram Finance"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setFieldErrors((prev) => ({ ...prev, name: "" }));
                }}
              />
            )}
          </FormField>

          <FormField label="Type" htmlFor="lender-kind">
            {(control) => (
              <Select
                disabled={loading}
                value={lenderKind}
                onValueChange={setLenderKind}
              >
                <SelectTrigger {...control}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LENDER_KINDS.map((k) => (
                    <SelectItem key={k.value} value={k.value}>
                      {k.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </FormField>

          <FormField label="Phone" htmlFor="lender-phone" error={fieldErrors.phone}>
            {(control) => (
              <Input {...control}
                inputMode="numeric"
                maxLength={10}
                disabled={loading}
                value={phone}
                onChange={(e) => {
                  setPhone(phoneDigits(e.target.value));
                  setFieldErrors((prev) => ({ ...prev, phone: "" }));
                }}
              />
            )}
          </FormField>

          <FormField label="Contact Person" htmlFor="lender-contact">
            {(control) => (
              <Input {...control}
                disabled={loading}
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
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
        primaryAction={{ label: loading ? "Saving..." : isEdit ? "Update" : "Add", onClick: handleSubmit, icon: <SaveIcon size={16} />, loading: loading }}
      />
    </>
  );
};

const LenderModal: React.FC<LenderModalProps> = ({
  isOpen,
  defaultKind = "INSTITUTION",
  lenderToEdit,
  onClose,
  onSuccess,
  nested = false,
}) => (
  <Modal nested={nested} open={isOpen} onOpenChange={(open) => !open && onClose()}>
    <StyledModalContent>
      {isOpen && (
        <LenderForm
          defaultKind={defaultKind}
          lenderToEdit={lenderToEdit}
          onClose={onClose}
          onSuccess={onSuccess}
        />
      )}
    </StyledModalContent>
  </Modal>
);

export { LenderModal };
export default LenderModal;
