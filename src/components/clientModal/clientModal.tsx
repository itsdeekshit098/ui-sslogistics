"use client";

import { bankAccountsList, entitiesList } from "@/store/lists";
import { listEmptyMessage, useStoredList } from "@/hooks/useStoredList";
import { useOptionalToast } from "@ui/components/toast";
import React, { useState } from "react";
import { callApi } from "@/lib/callApi";
import { PlusIcon, SaveIcon } from "@ui/icons";
import { Input } from "@ui/components/input";
import { Label } from "@ui/components/label";
import { FormField } from "@ui/components/formField";
import { DatePicker } from "@ui/components/datePicker";
import { MoneyInput } from "@ui/components/moneyInput";
import { Textarea } from "@ui/components/textarea";
import { Switch } from "@ui/components/switch";
import { LookupSelect } from "@/components/lookupSelect";
import { SegmentedControl } from "@ui/components/segmentedControl";
import { Combobox, ComboboxFooterAction } from "@ui/components/combobox";
import { EntityModal } from "@/components/entityModal";
import { BankAccountModal } from "@/components/bankAccountModal";
import type { Entity } from "@/components/entitiesPage/entitiesPage.types";
import { formatBankAccountLabel, type BankAccount } from "@/components/bankAccountsPage/bankAccountsPage.types";
import { FormCard } from "@ui/components/formCard";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { Modal, ModalBody, ModalHeader, ModalTitle, ModalDescription, ModalFooter } from "@ui/components/modal";
import {
  CLIENT_NOTES_MAX_LENGTH,
  PARTY_KINDS,
  type Client,
  type PartyKind,
} from "@/components/clientsPage/clientsPage.types";
import { todayInIndia } from "@/lib/dateOnly";
import type { ClientModalProps } from "./clientModal.types";
import { Stack, StyledAlert, StyledFormField, StyledFormGrid, Text2, StyledModalContent } from "./clientModal.styled";

const ClientForm: React.FC<{
  clientToEdit?: Client | null;
  onClose: () => void;
  onSuccess: () => void;
}> = ({ clientToEdit, onClose, onSuccess }) => {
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

  return (
    <>
      <ModalHeader>
        <ModalTitle>{isMobile ? (isEdit ? "Edit client" : "Add client") : isEdit ? "Edit Client" : "New Client"}</ModalTitle>
        <ModalDescription>
          {isIndividual
            ? "A person who owes us money — overdue rent, or a plain advance. Bills and payments are recorded on their statement from here on."
            : "A company we supply vehicles to. Bills and payments are recorded on their statement from here on."}
        </ModalDescription>
      </ModalHeader>

      <ModalBody>
        <StyledFormGrid>
          <FormCard title="Who">
          {!isEdit && (
            <Stack>
              <Label>Who is this?</Label>
              <SegmentedControl
                idPrefix="client-form-party-kind"
                items={PARTY_KINDS.map((k) => ({ key: k.value, label: k.label }))}
                value={partyKind}
                onValueChange={(key) => setPartyKind(key as PartyKind)}
              />
            </Stack>
          )}

          {isIndividual ? (
            <StyledFormField
              label="Person"
              required
              htmlFor="client-entity"
              error={fieldErrors.entityId}
            >
              <Combobox<Entity>
                id="client-entity"
                options={entities}
                value={entityId}
                onValueChange={(val) => {
                  setEntityId(val);
                  setFieldErrors((p) => ({ ...p, entityId: "" }));
                }}
                getOptionLabel={(e) => e.name}
                getOptionValue={(e) => String(e.id)}
                getOptionDescription={(e) => (e.entity_kind === "FIRM" ? "Firm" : "Person")}
                placeholder={entitiesLoading ? "Loading…" : "Search firms and people..."}
                emptyMessage={listEmptyMessage(entitiesFailed, "No entities found.")}
                disabled={loading || entitiesLoading}
                invalid={!!fieldErrors.entityId}
                footer={
                  <ComboboxFooterAction
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => setShowAddEntity(true)}
                  >
                    <PlusIcon size={16} />
                    Add new firm or person
                  </ComboboxFooterAction>
                }
              />
            </StyledFormField>
          ) : (
            <StyledFormField
              label="Company Name"
              required
              error={fieldErrors.name}
            >
              {(control) => (
                <Input
                  {...control}
                  autoFocus
                  disabled={loading}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setFieldErrors((p) => ({ ...p, name: "" }));
                  }}
                />
              )}
            </StyledFormField>
          )}

          <FormField label="Type" htmlFor="client-type">
            <LookupSelect
              id="client-type"
              category="client_type"
              addLabel="client type"
              placeholder="Select type"
              value={clientType}
              onValueChange={setClientType}
              disabled={loading}
            />
          </FormField>

          </FormCard>

          <FormCard title="Where">
          <FormField label="Location">
            {(control) => (
              <Input
                {...control}
                disabled={loading}
                maxLength={150}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            )}
          </FormField>

          <StyledFormField label="Address">
            {(control) => (
              <Input
                {...control}
                disabled={loading}
                maxLength={500}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            )}
          </StyledFormField>

          {!isIndividual && (
            <FormField label="GST Number">
              {(control) => (
                <Input
                  {...control}
                  disabled={loading}
                  maxLength={20}
                  value={gstNumber}
                  onChange={(e) => setGstNumber(e.target.value.toUpperCase())}
                />
              )}
            </FormField>
          )}

          </FormCard>

          <FormCard title="Money">
          <StyledFormField label="Pays into" htmlFor="client-receiving-account">
            <Combobox<BankAccount>
              id="client-receiving-account"
              options={bankAccounts}
              value={receivingAccountId}
              onValueChange={setReceivingAccountId}
              getOptionLabel={(a) => formatBankAccountLabel(a, a.entities?.name)}
              getOptionValue={(a) => String(a.id)}
              getOptionDescription={(a) => [a.ifsc, a.branch].filter(Boolean).join(" · ")}
              placeholder={bankAccountsLoading ? "Loading…" : "Which account do they pay into?"}
              emptyMessage={listEmptyMessage(bankAccountsFailed, "No bank accounts found.")}
              disabled={loading || bankAccountsLoading}
              clearable
              footer={
                <ComboboxFooterAction
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => setShowAddBankAccount(true)}
                >
                  <PlusIcon size={16} />
                  Add new account
                </ComboboxFooterAction>
              }
            />
          </StyledFormField>

          {isEdit && (
            <StyledFormField
              label="Active"
              hint="An inactive client keeps its statement but no bills or payments can be added until it is made active again."
            >
              {(control) => (
                <Switch
                  id={control.id}
                  aria-describedby={control["aria-describedby"]}
                  aria-label="Active"
                  disabled={loading}
                  checked={isActive}
                  onCheckedChange={setIsActive}
                />
              )}
            </StyledFormField>
          )}

          {!isEdit && (
            <>
              <FormField label="Opening Balance (₹)" error={fieldErrors.openingBalance}>
                {(control) => (
                  <MoneyInput
                    {...control}
                    disabled={loading}
                    min={0}
                    placeholder="What they already owe"
                    value={openingBalance}
                    onValueChange={(v) => {
                      setOpeningBalance(v);
                      setFieldErrors((p) => ({ ...p, openingBalance: "" }));
                    }}
                  />
                )}
              </FormField>

              {openingBalance != null && (
                <FormField label="As Of">
                  {(control) => (
                    <DatePicker
                      {...control}
                      today={today}
                      disabled={loading}
                      value={openingDate}
                      onValueChange={setOpeningDate}
                    />
                  )}
                </FormField>
              )}
            </>
          )}

          </FormCard>

          <FormCard title="Notes" description="Optional">
          <StyledFormField label="Notes" error={fieldErrors.notes}>
            {(control) => (
              <>
                <Textarea
                  {...control}
                  rows={3}
                  disabled={loading}
                  maxLength={CLIENT_NOTES_MAX_LENGTH}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
                <Text2>
                  {notes.length}/{CLIENT_NOTES_MAX_LENGTH}
                </Text2>
              </>
            )}
          </StyledFormField>
          </FormCard>
        </StyledFormGrid>

        {submitError && (
          <StyledAlert tone="danger" scrollIntoView>
            {submitError}
          </StyledAlert>
        )}
      </ModalBody>

      <ModalFooter
        secondaryAction={{ label: "Cancel" }}
        primaryAction={{ label: loading ? "Saving..." : isMobile ? "Save client" : isEdit ? "Update Client" : "Save Client", onClick: handleSubmit, icon: <SaveIcon size={16} />, loading: loading }}
      />

      <EntityModal
        nested
        isOpen={showAddEntity}
        onClose={() => setShowAddEntity(false)}
        onSuccess={(entity) => {
          setEntityId(String(entity.id));
          setFieldErrors((p) => ({ ...p, entityId: "" }));
        }}
      />

      <BankAccountModal
        nested
        isOpen={showAddBankAccount}
        onClose={() => setShowAddBankAccount(false)}
        onSuccess={(account) => {
          setReceivingAccountId(String(account.id));
        }}
      />
    </>
  );
};

const ClientModal: React.FC<ClientModalProps> = ({
  isOpen,
  clientToEdit,
  onClose,
  onSuccess,
  mode = "standalone",
}) => (
  <Modal
    open={isOpen}
    onOpenChange={(open) => !open && onClose()}
    nested={mode === "nested"}
  >
    <StyledModalContent>
      {isOpen && (
        <ClientForm
          clientToEdit={clientToEdit}
          onClose={onClose}
          onSuccess={onSuccess}
        />
      )}
    </StyledModalContent>
  </Modal>
);

export { ClientModal };
export default ClientModal;
