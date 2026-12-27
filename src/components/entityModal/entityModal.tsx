"use client";

import { listEmptyMessage } from "@/hooks/useStoredList";
import { phoneDigits } from "@/lib/phone";
import { FormField } from "@ui/components/formField";
import { Textarea } from "@ui/components/textarea";
import { SaveIcon } from "@ui/icons";
import React from "react";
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
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { EntityFormDesktop } from "./entityFormDesktop";
import { useEntityForm } from "./entityModal.hooks";

const EntityForm: React.FC<{
  entityToEdit?: Entity | null;
  onClose: () => void;
  onSuccess: (entity: Entity) => void;
}> = ({ entityToEdit, onClose, onSuccess }) => {
  const {
    isEdit,
    form,
    loading,
    submitError,
    fieldErrors,
    isFirm,
    people,
    peopleLoading,
    peopleFailed,
    setField,
    handleSubmit,
  } = useEntityForm({ entityToEdit, onClose, onSuccess });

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
  const isMobile = useIsMobile();
  if (!isMobile) return isOpen ? <EntityFormDesktop entityToEdit={entityToEdit} onClose={onClose} onSuccess={onSuccess} nested={nested} /> : null;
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
