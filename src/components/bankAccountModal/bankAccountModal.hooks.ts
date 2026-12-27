"use client";

import { entitiesList } from "@/store/lists";
import { useStoredList } from "@/hooks/useStoredList";
import { bankAccountsList } from "@/store/lists";
import { useAppDispatch } from "@/store/hooks";
import { useOptionalToast } from "@ui/components/toast";
import { useCallback, useState } from "react";
import { callApi } from "@/lib/callApi";
import { type AccountType, type BankAccount } from "@/components/bankAccountsPage/bankAccountsPage.types";
import { useIsMobile } from "@ui/hooks/useIsMobile";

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

export function useBankAccountForm({ accountToEdit, onClose, onSuccess }: {
  accountToEdit?: BankAccount | null;
  onClose: () => void;
  onSuccess: (account: BankAccount) => void;
}) {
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

  return {
    toast,
    dispatch,
    isEdit,
    form,
    setForm,
    entities,
    entitiesLoading,
    entitiesFailed,
    isMobile,
    loading,
    setLoading,
    submitError,
    setSubmitError,
    fieldErrors,
    setFieldErrors,
    showAddEntity,
    setShowAddEntity,
    setField,
    handleSubmit,
  };
}
