"use client";

import { FieldRow, FieldStack } from "@/components/desktopParts";
import { ENTITY_NOTES_MAX_LENGTH, type Entity, type EntityKind, type EntityRelationship } from "@/components/entitiesPage/entitiesPage.types";
import { listEmptyMessage } from "@/hooks/useStoredList";
import { phoneDigits } from "@/lib/phone";
import { Combobox } from "@ui/components/combobox";
import { FormField } from "@ui/components/formField";
import { Input } from "@ui/components/input";
import { Modal } from "@ui/components/modal";
import { SegmentedControl } from "@ui/components/segmentedControl";
import { Textarea } from "@ui/components/textarea";
import { FormNotice } from "@ui/patterns/formNotice";
import { useEntityForm } from "./entityModal.hooks";
import type { EntityModalProps } from "./entityModal.types";

/** Add or edit a firm or person from 768px. */
export function EntityFormDesktop({ entityToEdit, onClose, onSuccess, nested }: Pick<EntityModalProps, "entityToEdit" | "onClose" | "onSuccess" | "nested">) {
  const f = useEntityForm({ entityToEdit, onClose, onSuccess });
  const { form, setField, fieldErrors, loading, isEdit } = f;
  const problems = Object.values(fieldErrors).filter(Boolean).length;
  return (
    <Modal
      open
      nested={nested}
      onOpenChange={(open) => !open && onClose()}
      busy={loading}
      width={600}
      title={isEdit ? `Edit ${entityToEdit?.name}` : "Add a firm or person"}
      description={isEdit ? "A new name changes on every vehicle and loan that uses it." : undefined}
      secondaryAction={{ label: "Cancel" }}
      primaryAction={{ label: loading ? "Saving…" : "Save", onClick: f.handleSubmit, loading, "data-testid": "entity-form-save" }}
    >
      <FieldStack data-testid="entity-form">
        <FieldRow>
          <FormField label="What is it?" required error={fieldErrors.entityKind || undefined}>
            <SegmentedControl
              fullWidth
              aria-label="What is it?"
              idPrefix="entity-kind"
              disabled={loading}
              items={[
                { key: "FIRM", label: "Firm" },
                { key: "PERSON", label: "Person" },
              ]}
              value={form.entityKind}
              onValueChange={(kind) => setField("entityKind", kind as EntityKind)}
            />
          </FormField>
          <FormField label="Whose?" hint="Ours is your own firms and family. Outside is an owner whose vehicles you run.">
            <SegmentedControl
              fullWidth
              aria-label="Whose?"
              idPrefix="entity-whose"
              disabled={loading}
              items={[
                { key: "INTERNAL", label: "Ours" },
                { key: "EXTERNAL", label: "Outside" },
              ]}
              value={form.relationship}
              onValueChange={(whose) => setField("relationship", whose as EntityRelationship)}
            />
          </FormField>
        </FieldRow>
        <FormField label="Name" required error={fieldErrors.name || undefined}>
          {(control) => <Input {...control} disabled={loading} placeholder="Firm or person" value={form.name} onChange={(e) => setField("name", e.target.value)} />}
        </FormField>
        <FieldRow>
          <FormField label="Phone" error={fieldErrors.phone || undefined}>
            {(control) => <Input {...control} inputMode="numeric" maxLength={10} placeholder="10-digit mobile" disabled={loading} value={form.phone} onChange={(e) => setField("phone", phoneDigits(e.target.value))} />}
          </FormField>
          <FormField label="PAN" optional>
            {(control) => <Input {...control} disabled={loading} maxLength={20} value={form.pan} onChange={(e) => setField("pan", e.target.value.toUpperCase())} />}
          </FormField>
        </FieldRow>
        <FieldRow>
          <FormField label="GST number" optional>
            {(control) => <Input {...control} disabled={loading} maxLength={20} value={form.gstNumber} onChange={(e) => setField("gstNumber", e.target.value.toUpperCase())} />}
          </FormField>
          <FormField label="Email" optional error={fieldErrors.email || undefined}>
            {(control) => <Input {...control} type="email" disabled={loading} value={form.email} onChange={(e) => setField("email", e.target.value)} />}
          </FormField>
        </FieldRow>
        {f.isFirm && (
          <FormField label="Proprietor" optional htmlFor="entity-proprietor" hint="The person this firm belongs to">
            <Combobox<Entity>
              id="entity-proprietor"
              options={f.people.filter((p) => p.id !== entityToEdit?.id)}
              value={form.proprietorEntityId}
              onValueChange={(id) => setField("proprietorEntityId", id)}
              getOptionLabel={(p) => p.name}
              getOptionValue={(p) => String(p.id)}
              placeholder={f.peopleLoading ? "Loading…" : "Choose a person"}
              emptyMessage={listEmptyMessage(f.peopleFailed, "Nobody matches.")}
              disabled={loading || f.peopleLoading}
              clearable
            />
          </FormField>
        )}
        <FormField label="Address" optional>
          {(control) => <Input {...control} disabled={loading} maxLength={500} value={form.address} onChange={(e) => setField("address", e.target.value)} />}
        </FormField>
        <FormField label="Notes" optional error={fieldErrors.notes || undefined}>
          {(control) => <Textarea {...control} rows={2} disabled={loading} maxLength={ENTITY_NOTES_MAX_LENGTH} value={form.notes} onChange={(e) => setField("notes", e.target.value)} />}
        </FormField>
        <FormNotice problems={problems} error={f.submitError} onRetry={f.handleSubmit} retrying={loading} />
      </FieldStack>
    </Modal>
  );
}
