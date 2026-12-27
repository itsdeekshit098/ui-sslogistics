"use client";

import { listEmptyMessage } from "@/hooks/useStoredList";
import React from "react";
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
import { Modal, ModalBody, ModalHeader, ModalTitle, ModalDescription, ModalFooter } from "@ui/components/modal";
import {
  CLIENT_NOTES_MAX_LENGTH,
  PARTY_KINDS,
  type Client,
  type PartyKind,
} from "@/components/clientsPage/clientsPage.types";
import type { ClientModalProps } from "./clientModal.types";
import { Stack, StyledAlert, StyledFormField, StyledFormGrid, Text2, StyledModalContent } from "./clientModal.styled";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { ClientFormDesktop } from "./clientFormDesktop";
import { useClientForm } from "./clientModal.hooks";

const ClientForm: React.FC<{
  clientToEdit?: Client | null;
  onClose: () => void;
  onSuccess: () => void;
}> = ({ clientToEdit, onClose, onSuccess }) => {
  const {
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
    submitError,
    fieldErrors,
    setFieldErrors,
    isIndividual,
    entities,
    entitiesLoading,
    entitiesFailed,
    handleSubmit,
  } = useClientForm({ clientToEdit, onClose, onSuccess });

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
}) => {
  const isMobile = useIsMobile();
  if (!isMobile) return isOpen ? <ClientFormDesktop clientToEdit={clientToEdit} onClose={onClose} onSuccess={onSuccess} nested={mode === "nested"} /> : null;
  return (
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
};

export { ClientModal };
export default ClientModal;
