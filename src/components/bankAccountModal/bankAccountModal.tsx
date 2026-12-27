"use client";

import { listEmptyMessage } from "@/hooks/useStoredList";
import { FormField } from "@ui/components/formField";
import React from "react";
import { PlusIcon, SaveIcon } from "@ui/icons";
import { Input } from "@ui/components/input";
import { Textarea } from "@ui/components/textarea";
import { Combobox, ComboboxFooterAction } from "@ui/components/combobox";
import { LookupSelect } from "@/components/lookupSelect";
import { EntityModal } from "@/components/entityModal";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@ui/components/select";
import { FormCard } from "@ui/components/formCard";
import { Modal, ModalBody, ModalHeader, ModalTitle, ModalDescription, ModalFooter } from "@ui/components/modal";
import type { Entity } from "@/components/entitiesPage/entitiesPage.types";
import {
  ACCOUNT_TYPES,
  BANK_ACCOUNT_NOTES_MAX_LENGTH,
  type AccountType,
  type BankAccount,
} from "@/components/bankAccountsPage/bankAccountsPage.types";
import type { BankAccountModalProps } from "./bankAccountModal.types";
import { Grid, StyledModalContent, FieldStack, StyledError } from "./bankAccountModal.styled";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { BankAccountFormDesktop } from "./bankAccountFormDesktop";
import { useBankAccountForm } from "./bankAccountModal.hooks";

const BankAccountForm: React.FC<{
  accountToEdit?: BankAccount | null;
  onClose: () => void;
  onSuccess: (account: BankAccount) => void;
}> = ({ accountToEdit, onClose, onSuccess }) => {
  const {
    isEdit,
    form,
    entities,
    entitiesLoading,
    entitiesFailed,
    isMobile,
    loading,
    submitError,
    fieldErrors,
    showAddEntity,
    setShowAddEntity,
    setField,
    handleSubmit,
  } = useBankAccountForm({ accountToEdit, onClose, onSuccess });

  return (
    <>
      <ModalHeader>
        <ModalTitle>{isMobile ? (isEdit ? "Edit bank account" : "Add bank account") : isEdit ? "Edit Bank Account" : "Add Bank Account"}</ModalTitle>
        <ModalDescription>
          One of our own accounts — used to record which account a loan&rsquo;s
          EMI mandate debits from. Not a lender, and not tied to any payment.
        </ModalDescription>
      </ModalHeader>

      <ModalBody>
        <Grid>
          <FormCard>
          <FieldStack label="Held By" required htmlFor="bank-account-holder" error={fieldErrors.holderEntityId}>
            <Combobox<Entity>
              id="bank-account-holder"
              options={entities}
              value={form.holderEntityId}
              onValueChange={(val) => setField("holderEntityId", val)}
              getOptionLabel={(e) => e.name}
              getOptionValue={(e) => String(e.id)}
              getOptionDescription={(e) => (e.entity_kind === "FIRM" ? "Firm" : "Person")}
              placeholder={entitiesLoading ? "Loading…" : "Search firms and people..."}
              emptyMessage={listEmptyMessage(entitiesFailed, "No entities found.")}
              disabled={loading || entitiesLoading}
              invalid={!!fieldErrors.holderEntityId}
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
          </FieldStack>

          <FormField label="Bank" required htmlFor="bank-account-bank" error={fieldErrors.bankName}>
            <LookupSelect
              id="bank-account-bank"
              category="bank_name"
              addLabel="bank"
              placeholder="Select bank"
              value={form.bankName}
              onValueChange={(val) => setField("bankName", val)}
              disabled={loading}
              invalid={!!fieldErrors.bankName}
            />
          </FormField>

          <FormField label="Account Type" htmlFor="bank-account-type">
            {(control) => (
              <Select
                disabled={loading}
                value={form.accountType}
                onValueChange={(val) => setField("accountType", val as AccountType)}
              >
                <SelectTrigger {...control}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ACCOUNT_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </FormField>

          <FormField label="Account Number" required htmlFor="bank-account-number" error={fieldErrors.accountNumber}>
            <Input aria-invalid={Boolean(fieldErrors.accountNumber) || undefined}
              id="bank-account-number"
              inputMode="numeric"
              disabled={loading}
              value={form.accountNumber}
              onChange={(e) => setField("accountNumber", e.target.value)}
            />
          </FormField>

          <FormField label="IFSC" htmlFor="bank-account-ifsc" error={fieldErrors.ifsc}>
            <Input aria-invalid={Boolean(fieldErrors.ifsc) || undefined}
              id="bank-account-ifsc"
              disabled={loading}
              placeholder="e.g. UTIB0001234"
              value={form.ifsc}
              onChange={(e) => setField("ifsc", e.target.value.toUpperCase())}
            />
          </FormField>

          <FormField label="Branch" htmlFor="bank-account-branch">
            {(control) => (
              <Input {...control}
                disabled={loading}
                value={form.branch}
                onChange={(e) => setField("branch", e.target.value)}
              />
            )}
          </FormField>

          <FieldStack label="Nickname" htmlFor="bank-account-nickname">
            {(control) => (
              <Input {...control}
                disabled={loading}
                placeholder={isMobile ? "e.g. Salary account" : "e.g. Salary account — overrides the derived label when set"}
                value={form.nickname}
                onChange={(e) => setField("nickname", e.target.value)}
              />
            )}
          </FieldStack>

          <FieldStack label="Notes" htmlFor="bank-account-notes" hint={<>{form.notes.length}/{BANK_ACCOUNT_NOTES_MAX_LENGTH}</>}>
            {(control) => (
              <Textarea {...control}
                rows={3}
                disabled={loading}
                maxLength={BANK_ACCOUNT_NOTES_MAX_LENGTH}
                value={form.notes}
                onChange={(e) => setField("notes", e.target.value)}
              />
            )}
          </FieldStack>
          </FormCard>
        </Grid>

        {submitError && (
          <StyledError tone="danger" scrollIntoView>
            {submitError}
          </StyledError>
        )}
      </ModalBody>

      <ModalFooter
        secondaryAction={{ label: "Cancel" }}
        primaryAction={{ label: loading ? "Saving..." : isMobile ? "Save account" : isEdit ? "Update" : "Add", onClick: handleSubmit, icon: <SaveIcon size={16} />, loading: loading }}
      />

      <EntityModal
        nested
        isOpen={showAddEntity}
        onClose={() => setShowAddEntity(false)}
        onSuccess={(entity) => {
          setField("holderEntityId", String(entity.id));
        }}
      />
    </>
  );
};

const BankAccountModal: React.FC<BankAccountModalProps> = ({
  isOpen,
  accountToEdit,
  onClose,
  onSuccess,
  nested = false,
}) => {
  const isMobile = useIsMobile();
  if (!isMobile) return isOpen ? <BankAccountFormDesktop accountToEdit={accountToEdit} onClose={onClose} onSuccess={onSuccess} nested={nested} /> : null;
  return (
  <Modal nested={nested} open={isOpen} onOpenChange={(open) => !open && onClose()}>
    <StyledModalContent>
      {isOpen && (
        <BankAccountForm
          accountToEdit={accountToEdit}
          onClose={onClose}
          onSuccess={onSuccess}
        />
      )}
    </StyledModalContent>
  </Modal>
  );
};

export { BankAccountModal };
export default BankAccountModal;
