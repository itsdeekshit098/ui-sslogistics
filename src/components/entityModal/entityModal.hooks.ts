"use client";

import { useStoredList } from "@/hooks/useStoredList";
import { bankAccountsList, entitiesList } from "@/store/lists";
import { useAppDispatch } from "@/store/hooks";
import { invalidateVehicleOwnersCache } from "@/hooks/useVehicleOwners";
import { useOptionalToast } from "@ui/components/toast";
import { useCallback, useState } from "react";
import { callApi } from "@/lib/callApi";
import { ENTITY_NOTES_MAX_LENGTH, type Entity, type EntityKind, type EntityRelationship } from "@/components/entitiesPage/entitiesPage.types";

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

export function useEntityForm({ entityToEdit, onClose, onSuccess }: {
  entityToEdit?: Entity | null;
  onClose: () => void;
  onSuccess: (entity: Entity) => void;
}) {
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

  return {
    toast,
    dispatch,
    isEdit,
    form,
    setForm,
    loading,
    setLoading,
    submitError,
    setSubmitError,
    fieldErrors,
    setFieldErrors,
    isFirm,
    people,
    peopleLoading,
    peopleFailed,
    setField,
    handleSubmit,
  };
}
