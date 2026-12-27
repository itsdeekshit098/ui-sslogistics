"use client";

import { bankAccountsList, entitiesList } from "@/store/lists";
import { useStoredList } from "@/hooks/useStoredList";
import { useOptionalToast } from "@ui/components/toast";
import { useState } from "react";
import { callApi } from "@/lib/callApi";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { CLIENT_NOTES_MAX_LENGTH, type Client, type PartyKind } from "@/components/clientsPage/clientsPage.types";
import { todayInIndia } from "@/lib/dateOnly";

export function useClientForm({ clientToEdit, onClose, onSuccess }: {
  clientToEdit?: Client | null;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const { toast } = useOptionalToast();
  const isMobile = useIsMobile();
  const isEdit = !!clientToEdit;

  const [partyKind, setPartyKind] = useState<PartyKind>(clientToEdit?.party_kind ?? "COMPANY");
  const [name, setName] = useState(clientToEdit?.name ?? "");
  const [entityId, setEntityId] = useState(
    clientToEdit?.entity_id ? String(clientToEdit.entity_id) : "",
  );
  const [showAddEntity, setShowAddEntity] = useState(false);
  const [receivingAccountId, setReceivingAccountId] = useState(
    clientToEdit?.receiving_account_id ? String(clientToEdit.receiving_account_id) : "",
  );
  // Both party kinds can pay into one of our accounts, so this loads always.
  const { list: bankAccounts, loading: bankAccountsLoading, error: bankAccountsFailed } = useStoredList(bankAccountsList);
  const [showAddBankAccount, setShowAddBankAccount] = useState(false);
  const [clientType, setClientType] = useState(clientToEdit?.client_type ?? "VENDOR");
  const [location, setLocation] = useState(clientToEdit?.location ?? "");
  const [address, setAddress] = useState(clientToEdit?.address ?? "");
  const [gstNumber, setGstNumber] = useState(clientToEdit?.gst_number ?? "");
  const [notes, setNotes] = useState(clientToEdit?.notes ?? "");
  const [isActive, setIsActive] = useState(clientToEdit?.is_active ?? true);
  const [openingBalance, setOpeningBalance] = useState<number | null>(null);
  // The business day in India: the UTC date is still "yesterday" until 05:30.
  const today = todayInIndia();
  const [openingDate, setOpeningDate] = useState<string | null>(today);

  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const isIndividual = partyKind === "INDIVIDUAL";
  // Only an individual is linked to a person or firm, so that list loads only then.
  const { list: entities, loading: entitiesLoading, error: entitiesFailed } = useStoredList(isIndividual ? entitiesList : null);

  const handleSubmit = async () => {
    const errors: Record<string, string> = {};
    if (isIndividual) {
      if (!entityId) errors.entityId = "Select who this is";
    } else if (!name.trim()) {
      errors.name = "Company name is required";
    }
    if (openingBalance != null && openingBalance <= 0) {
      errors.openingBalance = "Opening balance must be greater than zero";
    }
    if (notes.length > CLIENT_NOTES_MAX_LENGTH) {
      errors.notes = `Notes must be ${CLIENT_NOTES_MAX_LENGTH} characters or less`;
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setLoading(true);
    setSubmitError(null);

    const payload: Record<string, unknown> = {
      party_kind: partyKind,
      // The name of an INDIVIDUAL client is mirrored from the linked entity
      // server-side (trg_clients_name_mirror) — omitted here so it can never
      // fight the trigger.
      ...(isIndividual ? {} : { name: name.trim() }),
      entity_id: isIndividual ? Number(entityId) : null,
      receiving_account_id: receivingAccountId ? Number(receivingAccountId) : null,
      client_type: clientType,
      location: location.trim() || null,
      address: address.trim() || null,
      gst_number: isIndividual ? null : gstNumber.trim() || null,
      notes: notes.trim() || null,
    };

    if (isEdit) {
      payload.id = clientToEdit!.id;
      payload.is_active = isActive;
    } else if (openingBalance != null) {
      // A client carried over from paper usually already owes something; it
      // becomes the first ledger entry rather than a separate field.
      payload.opening_balance = openingBalance;
      payload.opening_date = openingDate ?? today;
    }

    const result = await callApi("/api/clients", {
      method: isEdit ? "PUT" : "POST",
      body: payload,
      fallbackError: "Failed to save client",
    });
    if (result.ok) {
      toast({ title: isEdit ? "Client updated" : "Client added", tone: "success" });
      onSuccess();
      onClose();
    } else {
      setSubmitError(result.error);
    }
    setLoading(false);
  };

  return {
    toast,
    isMobile,
    isEdit,
    partyKind,
    setPartyKind,
    name,
    setName,
    entityId,
    setEntityId,
    showAddEntity,
    setShowAddEntity,
    receivingAccountId,
    setReceivingAccountId,
    bankAccounts,
    bankAccountsLoading,
    bankAccountsFailed,
    showAddBankAccount,
    setShowAddBankAccount,
    clientType,
    setClientType,
    location,
    setLocation,
    address,
    setAddress,
    gstNumber,
    setGstNumber,
    notes,
    setNotes,
    isActive,
    setIsActive,
    openingBalance,
    setOpeningBalance,
    today,
    openingDate,
    setOpeningDate,
    loading,
    setLoading,
    submitError,
    setSubmitError,
    fieldErrors,
    setFieldErrors,
    isIndividual,
    entities,
    entitiesLoading,
    entitiesFailed,
    handleSubmit,
  };
}
