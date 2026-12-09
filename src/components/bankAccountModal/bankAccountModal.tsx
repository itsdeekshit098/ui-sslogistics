"use client";

import { entitiesList } from "@/store/lists";
import { listEmptyMessage, useStoredList } from "@/hooks/useStoredList";
import { bankAccountsList } from "@/store/lists";
import { useAppDispatch } from "@/store/hooks";
import { useOptionalToast } from "@ui/components/toast";
import { FormField } from "@ui/components/formField";
import React, { useCallback, useState } from "react";
import { callApi } from "@/lib/callApi";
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
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { Grid, StyledModalContent, FieldStack, StyledError } from "./bankAccountModal.styled";

interface FormState {
  holderEntityId: string;
  bankName: string;
  accountNumber: string;
  accountType: AccountType;
  ifsc: string;
  branch: string;
  nickname: string;
  notes: string;
}

function initialState(account?: BankAccount | null): FormState {
  return {
    holderEntityId: account ? String(account.holder_entity_id) : "",
    bankName: account?.bank_name ?? "",
    accountNumber: account?.account_number ?? "",
    accountType: account?.account_type ?? "SAVINGS",
    ifsc: account?.ifsc ?? "",
    branch: account?.branch ?? "",
    nickname: account?.nickname ?? "",
    notes: account?.notes ?? "",
  };
}

const BankAccountForm: React.FC<{
  accountToEdit?: BankAccount | null;
  onClose: () => void;
  onSuccess: (account: BankAccount) => void;
}> = ({ accountToEdit, onClose, onSuccess }) => {
  const { toast } = useOptionalToast();
  const dispatch = useAppDispatch();
  const isEdit = !!accountToEdit;

  const [form, setForm] = useState<FormState>(() => initialState(accountToEdit));
  const { list: entities, loading: entitiesLoading, error: entitiesFailed } = useStoredList(entitiesList);
  const isMobile = useIsMobile();
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [showAddEntity, setShowAddEntity] = useState(false);

  const setField = useCallback(
    <K extends keyof FormState>(key: K, value: FormState[K]) => {
      setForm((prev) => ({ ...prev, [key]: value }));
      setFieldErrors((prev) => ({ ...prev, [key]: "" }));
    },
    [],
  );

  const handleSubmit = async () => {
    const errors: Record<string, string> = {};
    if (!form.holderEntityId) errors.holderEntityId = "Holder is required";
    if (!form.bankName) errors.bankName = "Bank is required";
    if (!/^[0-9]{6,20}$/.test(form.accountNumber.trim())) {
      errors.accountNumber = "Enter a valid account number (6-20 digits)";
    }
    if (form.ifsc.trim() && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(form.ifsc.trim().toUpperCase())) {
      errors.ifsc = "Enter a valid IFSC code";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setLoading(true);
    setSubmitError(null);

    const payload: Record<string, unknown> = {
      holder_entity_id: Number(form.holderEntityId),
      bank_name: form.bankName,
      account_number: form.accountNumber.trim(),
      account_type: form.accountType,
      ifsc: form.ifsc.trim() ? form.ifsc.trim().toUpperCase() : null,
      branch: form.branch.trim() || null,
      nickname: form.nickname.trim() || null,
      notes: form.notes.trim() || null,
    };
    if (isEdit) payload.id = accountToEdit!.id;

    const result = await callApi<{ bank_account: BankAccount }>("/api/bank-accounts", {
      method: isEdit ? "PUT" : "POST",
      body: payload,
      fallbackError: "Failed to save bank account",
    });
    if (result.ok) {
      toast({ title: isEdit ? "Changes saved" : "Bank account added", tone: "success" });
      // Every dropdown that offers this list shows the change: a new record is
      // added to the stored list; an edit clears it so it loads again.
      dispatch(isEdit ? bankAccountsList.clear() : bankAccountsList.add(result.data.bank_account));
      onSuccess(result.data.bank_account);
      onClose();
    } else {
      setSubmitError(result.error);
    }
    setLoading(false);
  };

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
}) => (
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

export { BankAccountModal };
export default BankAccountModal;
