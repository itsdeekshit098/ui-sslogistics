"use client";

import { useCallback, useState } from "react";
import type { MandateType } from "@/components/bankAccountsPage/bankAccountsPage.types";
import type { Loan } from "@/components/loansPage/loansPage.types";
import { useStoredList } from "@/hooks/useStoredList";
import { useVehicles } from "@/hooks/useVehicles";
import { callApi } from "@/lib/callApi";
import { bankAccountsList, entitiesList, lendersList } from "@/store/lists";
import { useOptionalToast } from "@ui/components/toast";
import { applyLoanField } from "./loanModal.utils";

export interface LoanFormState {
  loanType: string;
  borrowerEntityId: string;
  lenderId: string;
  loanNumber: string;
  vehicleId: string;
  collateralDescription: string;
  principalAmount: number | null;
  disbursedAmount: number | null;
  interestRate: number | null;
  processingFee: number | null;
  startDate: string;
  firstEmiDate: string;
  emiAmount: number | null;
  emiDayOfMonth: number | null;
  totalInstallments: number | null;
  outstandingOverride: number | null;
  debitAccountId: string;
  mandateType: MandateType | "";
  notes: string;
}

function initialState(loan?: Loan | null): LoanFormState {
  return {
    loanType: loan?.loan_type ?? "",
    borrowerEntityId: loan ? String(loan.borrower_entity_id) : "",
    lenderId: loan?.lender_id ? String(loan.lender_id) : "",
    loanNumber: loan?.loan_number ?? "",
    vehicleId: loan?.vehicle_id ? String(loan.vehicle_id) : "",
    collateralDescription: loan?.collateral_description ?? "",
    principalAmount: loan ? loan.principal_amount : null,
    disbursedAmount: loan?.disbursed_amount ?? null,
    interestRate: loan?.interest_rate ?? null,
    processingFee: loan?.processing_fee ?? null,
    startDate: loan?.start_date ?? "",
    firstEmiDate: loan?.first_emi_date ?? "",
    emiAmount: loan ? loan.emi_amount : null,
    emiDayOfMonth: loan ? loan.emi_day_of_month : null,
    totalInstallments: loan ? loan.total_installments : null,
    outstandingOverride: loan?.outstanding_override ?? null,
    debitAccountId: loan?.debit_account_id ? String(loan.debit_account_id) : "",
    mandateType: (loan?.mandate_type as MandateType | null) ?? "",
    notes: loan?.notes ?? "",
  };
}

/** What the loan form holds, checks and sends. The phone and the desktop draw it differently. */
export function useLoanForm({ loanToEdit, onClose, onSuccess }: { loanToEdit?: Loan | null; onClose: () => void; onSuccess: () => void }) {
  const { toast } = useOptionalToast();
  const isEdit = !!loanToEdit;

  const [form, setForm] = useState<LoanFormState>(() => initialState(loanToEdit));
  // Vehicles are only offered as collateral; the shared store holds the whole
  // fleet and the typeahead filters it client-side.
  const { vehicles, loading: vehiclesLoading } = useVehicles();
  const entityList = useStoredList(entitiesList);
  const lenderList = useStoredList(lendersList, { filter: (l) => l.lender_kind === "INSTITUTION" });
  const bankAccountList = useStoredList(bankAccountsList);
  // Until all three lists arrive the pickers read "Loading…" rather than
  // "No entities found." — an empty list and a missing one look the same.
  const optionsLoading = entityList.loading || lenderList.loading || bankAccountList.loading;
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});


  const setField = useCallback(
    <K extends keyof LoanFormState>(key: K, value: LoanFormState[K]) => {
      setForm((prev) => applyLoanField(prev, key, value));
      setFieldErrors((prev) => {
        const cleared = { ...prev, [key]: "" };
        // A field filled in for the person is no longer "required" or invalid.
        const after = applyLoanField(form, key, value);
        if (after.firstEmiDate !== form.firstEmiDate) cleared.firstEmiDate = "";
        if (after.emiDayOfMonth !== form.emiDayOfMonth) cleared.emiDayOfMonth = "";
        return cleared;
      });
    },
    [form],
  );

  const handleSubmit = async () => {
    const errors: Record<string, string> = {};

    if (!form.loanType) errors.loanType = "Loan type is required";
    if (!form.borrowerEntityId) errors.borrowerEntityId = "Borrower is required";
    if (form.principalAmount == null || form.principalAmount <= 0) {
      errors.principalAmount = "Enter the principal amount";
    }
    if (!form.startDate) errors.startDate = "Start date is required";
    if (!form.firstEmiDate) errors.firstEmiDate = "First EMI date is required";
    if (form.firstEmiDate && form.startDate && form.firstEmiDate < form.startDate) {
      errors.firstEmiDate = "First EMI cannot be before the start date";
    }
    if (form.emiAmount == null || form.emiAmount <= 0) {
      errors.emiAmount = "Enter the EMI amount";
    }
    const day = form.emiDayOfMonth;
    if (day == null || day < 1 || day > 31) {
      errors.emiDayOfMonth = "EMI day must be between 1 and 31";
    }
    const total = form.totalInstallments;
    if (total == null || total < 1) {
      errors.totalInstallments = "Enter the number of installments";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setLoading(true);
    setSubmitError(null);

    const payload: Record<string, unknown> = {
      loan_type: form.loanType,
      borrower_entity_id: Number(form.borrowerEntityId),
      lender_id: form.lenderId ? Number(form.lenderId) : null,
      loan_number: form.loanNumber.trim() || null,
      vehicle_id: form.vehicleId ? Number(form.vehicleId) : null,
      collateral_description: form.collateralDescription.trim() || null,
      principal_amount: form.principalAmount,
      disbursed_amount: form.disbursedAmount,
      interest_rate: form.interestRate,
      processing_fee: form.processingFee,
      start_date: form.startDate,
      first_emi_date: form.firstEmiDate,
      emi_amount: form.emiAmount,
      emi_day_of_month: day,
      total_installments: total,
      outstanding_override: form.outstandingOverride,
      debit_account_id: form.debitAccountId ? Number(form.debitAccountId) : null,
      mandate_type: form.mandateType || null,
      notes: form.notes.trim() || null,
    };

    if (isEdit) payload.id = loanToEdit!.id;

    const result = await callApi("/api/loans", {
      method: isEdit ? "PUT" : "POST",
      body: payload,
      fallbackError: "Failed to save loan",
    });
    if (result.ok) {
      toast({ title: isEdit ? "Loan updated" : "Loan added", tone: "success" });
      onSuccess();
      onClose();
    } else {
      setSubmitError(result.error);
    }
    setLoading(false);
  };

  return { isEdit, form, setField, fieldErrors, loading, submitError, handleSubmit, vehicles, vehiclesLoading, entityList, lenderList, bankAccountList, optionsLoading };
}
