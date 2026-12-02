"use client";

import { listEmptyMessage, useStoredList } from "@/hooks/useStoredList";
import { phoneDigits } from "@/lib/phone";
import { bankAccountsList, entitiesList } from "@/store/lists";
import { useAppDispatch } from "@/store/hooks";
import { invalidateVehicleOwnersCache } from "@/hooks/useVehicleOwners";
import { useOptionalToast } from "@ui/components/toast";
import { FormField } from "@ui/components/formField";
import { Textarea } from "@ui/components/textarea";
import { SaveIcon } from "@ui/icons";
import React, { useCallback, useState } from "react";
import { callApi } from "@/lib/callApi";
import { Input } from "@ui/components/input";
import { Combobox } from "@ui/components/combobox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@ui/components/select";
import { Modal, ModalBody, ModalHeader, ModalTitle, ModalDescription, ModalFooter } from "@ui/components/modal";
import {
  ENTITY_KINDS,
  ENTITY_NOTES_MAX_LENGTH,
  RELATIONSHIPS,
  type Entity,
  type EntityKind,
  type EntityRelationship,
} from "@/components/entitiesPage/entitiesPage.types";
import type { EntityModalProps } from "./entityModal.types";
import { Grid, Stack, StyledModalContent, StyledError } from "./entityModal.styled";

interface FormState {
  name: string;
  entityKind: EntityKind | "";
  relationship: EntityRelationship;
  proprietorEntityId: string;
  phone: string;
  email: string;
  pan: string;
  gstNumber: string;
  address: string;
  notes: string;
}

function initialState(entity?: Entity | null): FormState {
  return {
    name: entity?.name ?? "",
    entityKind: entity?.entity_kind ?? "",
    relationship: entity?.relationship ?? "INTERNAL",
    proprietorEntityId: entity?.proprietor_entity_id
      ? String(entity.proprietor_entity_id)
      : "",
    phone: entity?.phone ?? "",
    email: entity?.email ?? "",
    pan: entity?.pan ?? "",
    gstNumber: entity?.gst_number ?? "",
    address: entity?.address ?? "",
    notes: entity?.notes ?? "",
  };
}

const EntityForm: React.FC<{
  entityToEdit?: Entity | null;
  onClose: () => void;
  onSuccess: (entity: Entity) => void;
}> = ({ entityToEdit, onClose, onSuccess }) => {
  const { toast } = useOptionalToast();
  const dispatch = useAppDispatch();
  const isEdit = !!entityToEdit;

  const [form, setForm] = useState<FormState>(() => initialState(entityToEdit));
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const isFirm = form.entityKind === "FIRM";

  // Only a firm has a proprietor, so the person list is fetched lazily — the
  // moment the user picks "Firm", not on every open. A failed load leaves the
  // list empty, which means "no proprietor" and is still valid.
  const { list: people, loading: peopleLoading, error: peopleFailed } = useStoredList(isFirm ? entitiesList : null, {
    filter: (e) => e.entity_kind === "PERSON",
  });

  const setField = useCallback(
    <K extends keyof FormState>(key: K, value: FormState[K]) => {
      setForm((prev) => ({ ...prev, [key]: value }));
      setFieldErrors((prev) => ({ ...prev, [key]: "" }));
    },
    [],
  );

  const handleSubmit = async () => {
    const errors: Record<string, string> = {};

    if (!form.name.trim()) {
      errors.name = "Name is required";
    }
    if (!form.entityKind) {
      errors.entityKind = "Choose firm or person";
    }
    if (form.phone.trim() && !/^[6-9]\d{9}$/.test(form.phone.trim())) {
      errors.phone = "Enter a valid 10-digit mobile number";
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errors.email = "Enter a valid email address";
    }
    if (form.notes.length > ENTITY_NOTES_MAX_LENGTH) {
      errors.notes = `Notes must be ${ENTITY_NOTES_MAX_LENGTH} characters or less`;
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setLoading(true);
    setSubmitError(null);

    const payload: Record<string, unknown> = {
      name: form.name.trim(),
      entity_kind: form.entityKind,
      relationship: form.relationship,
      // A person can never carry a proprietor — clear it rather than send a
      // stale id the API would reject.
      proprietor_entity_id: isFirm ? form.proprietorEntityId || null : null,
      phone: form.phone.trim() || null,
      email: form.email.trim() || null,
      pan: form.pan.trim() || null,
      gst_number: form.gstNumber.trim() || null,
      address: form.address.trim() || null,
      notes: form.notes.trim() || null,
    };

    if (isEdit) payload.id = entityToEdit!.id;

    const result = await callApi<{ entity: Entity }>("/api/entities", {
      method: isEdit ? "PUT" : "POST",
      body: payload,
      fallbackError: "Failed to save",
    });
    if (result.ok) {
      toast({ title: isEdit ? "Changes saved" : "Firm or person added", tone: "success" });
      // Every dropdown that offers this list shows the change: a new record is
      // added to the stored list; an edit clears it so it loads again.
      dispatch(isEdit ? entitiesList.clear() : entitiesList.add(result.data.entity));
      // The vehicle forms keep their own copy of the owner names.
      invalidateVehicleOwnersCache();
      // Bank accounts show their holder's name.
      if (isEdit) dispatch(bankAccountsList.clear());
      onSuccess(result.data.entity);
      onClose();
    } else {
      setSubmitError(result.error);
    }
    setLoading(false);
  };

  return (
    <>
      <ModalHeader>
        <ModalTitle>{isEdit ? "Edit Entity" : "New Firm or Person"}</ModalTitle>
        <ModalDescription>
          {isEdit
            ? "Update this firm or person. Renaming it updates every vehicle assigned to it."
            : "Add one of our proprietorships, a family member, or an external party whose vehicles we run."}
        </ModalDescription>
      </ModalHeader>

      <ModalBody>
        <Grid>
          <Stack label="Name" required htmlFor="entity-name" error={fieldErrors.name}>
            {(control) => (
              <Input {...control}
                disabled={loading}
                value={form.name}
                placeholder="e.g. SS LOGISTICS - DEEKSHITH"
                onChange={(e) => setField("name", e.target.value)}
              />
            )}
          </Stack>

          <FormField label="Type" required htmlFor="entity-kind" error={fieldErrors.entityKind}>
            {(control) => (
              <Select
                disabled={loading}
                value={form.entityKind}
                onValueChange={(val) => setField("entityKind", val as EntityKind)}
              >
                <SelectTrigger {...control}
                >
                  <SelectValue placeholder="Firm or Person" />
                </SelectTrigger>
                <SelectContent>
                  {ENTITY_KINDS.map((k) => (
                    <SelectItem key={k.value} value={k.value}>
                      {k.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </FormField>

          <FormField label="Relationship" htmlFor="entity-relationship" hint="&ldquo;Ours&rdquo; covers our own firms and family; &ldquo;External&rdquo; is a third party.">
            {(control) => (
              <Select
                disabled={loading}
                value={form.relationship}
                onValueChange={(val) =>
                  setField("relationship", val as EntityRelationship)
                }
              >
                <SelectTrigger {...control}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {RELATIONSHIPS.map((r) => (
                    <SelectItem key={r.value} value={r.value}>
                      {r.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </FormField>

          {isFirm && (
            <Stack label="Proprietor (optional)" htmlFor="entity-proprietor" hint="The person this proprietorship belongs to.">
              <Combobox<Entity>
                id="entity-proprietor"
                options={people.filter((p) => p.id !== entityToEdit?.id)}
                value={form.proprietorEntityId}
                onValueChange={(val) => setField("proprietorEntityId", val)}
                getOptionLabel={(p) => p.name}
                getOptionValue={(p) => String(p.id)}
                placeholder={peopleLoading ? "Loading…" : "Search people..."}
                emptyMessage={listEmptyMessage(peopleFailed, "No people added yet.")}
                disabled={loading || peopleLoading}
                clearable
              />
            </Stack>
          )}

          <FormField label="Phone" htmlFor="entity-phone" error={fieldErrors.phone}>
            {(control) => (
              <Input {...control}
                inputMode="numeric"
                maxLength={10}
                disabled={loading}
                value={form.phone}
                placeholder="10-digit mobile"
                onChange={(e) => setField("phone", phoneDigits(e.target.value))}
              />
            )}
          </FormField>

          <FormField label="Email" htmlFor="entity-email" error={fieldErrors.email}>
            {(control) => (
              <Input {...control}
                type="email"
                disabled={loading}
                value={form.email}
                onChange={(e) => setField("email", e.target.value)}
              />
            )}
          </FormField>

          <FormField label="PAN" htmlFor="entity-pan">
            {(control) => (
              <Input {...control}
                disabled={loading}
                value={form.pan}
                onChange={(e) => setField("pan", e.target.value.toUpperCase())}
              />
            )}
          </FormField>

          <FormField label="GST Number" htmlFor="entity-gst">
            {(control) => (
              <Input {...control}
                disabled={loading}
                value={form.gstNumber}
                onChange={(e) => setField("gstNumber", e.target.value.toUpperCase())}
              />
            )}
          </FormField>

          <Stack label="Address" htmlFor="entity-address">
            {(control) => (
              <Input {...control}
                disabled={loading}
                value={form.address}
                onChange={(e) => setField("address", e.target.value)}
              />
            )}
          </Stack>

          <Stack label="Notes" htmlFor="entity-notes" hint={<>{form.notes.length}/{ENTITY_NOTES_MAX_LENGTH}</>}>
            {(control) => (
              <Textarea {...control}
                disabled={loading}
                rows={3}
                maxLength={ENTITY_NOTES_MAX_LENGTH}
                value={form.notes}
                onChange={(e) => setField("notes", e.target.value)}
              />
            )}
          </Stack>
        </Grid>

        {submitError && (
          <StyledError tone="danger" scrollIntoView>
            {submitError}
          </StyledError>
        )}
      </ModalBody>

      <ModalFooter
        secondaryAction={{ label: "Cancel" }}
        primaryAction={{ label: loading ? "Saving..." : isEdit ? "Update" : "Save", onClick: handleSubmit, icon: <SaveIcon size={16} />, loading: loading }}
      />
    </>
  );
};

const EntityModal: React.FC<EntityModalProps> = ({
  isOpen,
  entityToEdit,
  onClose,
  onSuccess,
  nested = false,
}) => {
  return (
    <Modal nested={nested} open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <StyledModalContent>
        {/* Mounted only while open so the form state resets between records. */}
        {isOpen && (
          <EntityForm
            entityToEdit={entityToEdit}
            onClose={onClose}
            onSuccess={onSuccess}
          />
        )}
      </StyledModalContent>
    </Modal>
  );
};

export { EntityModal };
export default EntityModal;
