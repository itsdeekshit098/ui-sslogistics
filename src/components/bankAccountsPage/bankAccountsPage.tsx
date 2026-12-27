"use client";

import { deleteWords } from "@/lib/confirmWords";
import { PhoneSearch } from "@ui/mobile/phoneSearch";
import { bankAccountsList } from "@/store/lists";
import { useAppDispatch } from "@/store/hooks";
import { TruncatedText } from "@ui/components/truncatedText";
import { useOptionalToast } from "@ui/components/toast";
import React, { useState, useEffect } from "react";
import { useLoadData } from "@/hooks/useLoadData";
import { useChangeData } from "@/hooks/useChangeData";
import { lazyModal } from "@/lib/lazyModal";
import { SearchIcon, PencilIcon, Trash2Icon, LandmarkIcon } from "@ui/icons";
import { BankAccountDeleteDesktop, BankAccountsDesktop } from "./bankAccountsDesktop";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { ListRow } from "@ui/mobile/listRow";
import { useAuth } from "@/context/AuthContext";
import { canEdit as canEditRole, isAdmin as isAdminRole } from "@/lib/routePermissions";
import { Badge } from "@ui/components/badge";
import { PageHeader } from "@ui/patterns/pageHeader";
import { PageSkeleton } from "@ui/patterns/pageSkeleton";
import { ErrorState } from "@ui/patterns/errorState";
import { EmptyState } from "@ui/patterns/emptyState";
import { ListTable } from "@ui/patterns/enterpriseTable";
import type { ColumnDef, RowAction } from "@ui/patterns/dataTable";
import {
  formatBankAccountLabel,
  getAccountTypeLabel,
  type BankAccount,
} from "./bankAccountsPage.types";
import { BankAccountsSearchInput, Box2, Box3, Box4, Box5, Box6, Stack, Text2, Text3, Text4, Text5 } from "./bankAccountsPage.styled";

const BankAccountModal = lazyModal(() => import("@/components/bankAccountModal").then((m) => m.BankAccountModal));
const ConfirmModal = lazyModal(() => import("@ui/patterns/confirmModal").then((m) => m.ConfirmModal));

export function BankAccountsPage() {
  const { toast } = useOptionalToast();
  const { userRole, loading: authLoading } = useAuth();
  const dispatch = useAppDispatch();
  const canEdit = canEditRole(userRole);
  const canManage = isAdminRole(userRole);
  const isMobile = useIsMobile();

  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const params = new URLSearchParams({ with_counts: "true" });
  if (debouncedSearch) params.set("search", debouncedSearch);

  const list = useLoadData<{ data: BankAccount[] }>(
    authLoading ? null : `/api/bank-accounts?${params}`,
    { fallbackError: "Failed to fetch" },
  );
  const accounts = list.data?.data ?? [];
  const fetching = authLoading || list.loading;
  const { error, reload, updateData } = list;

  const [showModal, setShowModal] = useState(false);
  const [accountToEdit, setAccountToEdit] = useState<BankAccount | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<BankAccount | null>(null);
  const remove = useChangeData();

  useEffect(() => {
    if (searchQuery === debouncedSearch) return;
    const timer = setTimeout(() => setDebouncedSearch(searchQuery), 500);
    return () => clearTimeout(timer);
  }, [searchQuery, debouncedSearch]);

  const handleSuccess = () => reload();

  const handleEdit = (account: BankAccount) => {
    setAccountToEdit(account);
    setShowModal(true);
  };

  const handleAddNew = () => {
    setAccountToEdit(null);
    setShowModal(true);
  };

  const handleDeleted = () => {
    toast({ title: "Bank account deleted", tone: "success" });
    dispatch(bankAccountsList.clear());
    updateData((current) => current && { ...current, data: current.data.filter((a) => a.id !== deleteTarget?.id) });
    setDeleteTarget(null);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const result = await remove.send(`/api/bank-accounts?id=${deleteTarget.id}`, {
      method: "DELETE",
      fallbackError: "Failed to delete",
    });
    if (result.ok) handleDeleted();
  };

  const columns: ColumnDef<BankAccount>[] = [
    {
      key: "account",
      header: "Account",
      cell: (account) => (
        <Stack>
          <Text2><TruncatedText text={formatBankAccountLabel(account)} maxWidth="18rem" /></Text2>
          {(account.ifsc || account.branch) && (
            <Text3>
              <TruncatedText text={[account.ifsc, account.branch].filter(Boolean).join(" · ")} maxWidth="18rem" />
            </Text3>
          )}
        </Stack>
      ),
    },
    {
      key: "holder",
      header: "Holder",
      mobile: "subtitle",
      cell: (account) => <TruncatedText text={account.entities?.name ?? "—"} maxWidth="14rem" />,
    },
    {
      key: "account_type",
      header: "Type",
      cell: (account) => <Badge variant="secondary">{getAccountTypeLabel(account.account_type)}</Badge>,
    },
    {
      key: "loan_count",
      header: "Loans",
      align: "right",
      cell: (account) =>
        account.loan_count ? (
          <Text4>{account.loan_count}</Text4>
        ) : (
          <Text5>—</Text5>
        ),
    },
    {
      key: "is_active",
      header: "Status",
      mobile: "trailing",
      cell: (account) => (
        <Badge variant={account.is_active ? "secondary" : "outline"}>
          {account.is_active ? "Active" : "Inactive"}
        </Badge>
      ),
    },
  ];

  const rowActions: RowAction<BankAccount>[] = [
    {
      key: "edit",
      label: "Edit bank account",
      icon: <PencilIcon size={14} />,
      hidden: () => !canManage,
      onClick: handleEdit,
    },
    {
      key: "delete",
      label: "Delete bank account",
      icon: <Trash2Icon size={14} />,
      variant: "danger",
      hidden: () => !canManage,
      onClick: (account) => setDeleteTarget(account),
    },
  ];

  if (authLoading) return <PageSkeleton variant="admin" />;

  const clearSearch = () => {
    setSearchQuery("");
    setDebouncedSearch("");
  };

  if (!isMobile) {
    return (
      <>
        <BankAccountsDesktop
          accounts={accounts}
          loading={fetching}
          error={error}
          onRetry={reload}
          search={searchQuery}
          onSearch={setSearchQuery}
          onClearSearch={clearSearch}
          canAdd={canEdit}
          canManage={canManage}
          onAdd={handleAddNew}
          onEdit={handleEdit}
          onDelete={setDeleteTarget}
        />
        <BankAccountModal isOpen={showModal} onClose={() => setShowModal(false)} onSuccess={handleSuccess} accountToEdit={accountToEdit} />
        {deleteTarget && <BankAccountDeleteDesktop account={deleteTarget} onClose={() => setDeleteTarget(null)} onDeleted={handleDeleted} />}
      </>
    );
  }

  if (error && accounts.length === 0) {
    return <ErrorState title="Error" description={error} onRetry={reload} />;
  }

  return (
    <Box2>
      <PageHeader
        title="Bank Accounts"
        description="Our own accounts, so a loan can record which one its EMI mandate debits from."
        primaryAction={
          canEdit
            ? { label: "Add", testId: "bank-accounts-add-btn", onClick: handleAddNew }
            : undefined
        }
      />

      <Box3 className="ss-panel">
        <PhoneSearch label="Search bank accounts" active={searchQuery !== ""} onCancel={clearSearch}>
          <Box4>
            <Box5>
              <BankAccountsSearchInput
                data-testid="bank-accounts-search-input"
                placeholder={"Search bank or number"}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                icon={<SearchIcon size={16} />}
                clearable
                clearLabel="Clear search"
                onClear={clearSearch}
              />
            </Box5>
          </Box4>
        </PhoneSearch>

        <Box6>
          {error ? (
            <ErrorState
              title="Couldn't load"
              description={error}
              onRetry={reload}
            />
          ) : !fetching && accounts.length === 0 ? (
            <EmptyState
              title="No bank accounts yet"
              description={
                debouncedSearch
                  ? "Try adjusting your search query."
                  : "Add the accounts loans auto-debit from."
              }
              actionLabel={debouncedSearch ? "Clear Search" : "Add Account"}
              onAction={debouncedSearch ? clearSearch : handleAddNew}
              icon={SearchIcon}
            />
          ) : (
            <>
              <ListTable caption="Bank accounts"
                columns={columns}
                data={accounts}
                rowKey={(a) => String(a.id)}
                loading={fetching}
                showActions={canManage}
                rowActions={rowActions}
                mobileCard={(a) => {
                  const loans = a.loan_count ?? 0;
                  return (
                    <ListRow
                      variant="bare"
                      testId={`bank-account-row-${a.id}`}
                      icon={<LandmarkIcon size={20} />}
                      tone={a.is_active ? "teal" : "neutral"}
                      title={`${a.nickname?.trim() || a.bank_name} ··${a.account_number.slice(-4)}`}
                      lines={[
                        [a.nickname?.trim() ? a.bank_name : null, a.entities?.name, a.is_active ? null : "not active"].filter(Boolean).join(" · "),
                        loans > 0 ? `Auto debit for ${loans === 1 ? "1 loan" : `${loans} loans`}` : null,
                      ]}
                      badge={{ label: getAccountTypeLabel(a.account_type), variant: "secondary" }}
                    />
                  );
                }}
              />
            </>
          )}
        </Box6>
      </Box3>

      <BankAccountModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSuccess={handleSuccess}
        accountToEdit={accountToEdit}
      />

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => {
          setDeleteTarget(null);
          remove.clearError();
        }}
        onConfirm={handleDelete}
        title="Delete Bank Account"
        description={`Are you sure you want to delete ${deleteTarget ? formatBankAccountLabel(deleteTarget) : ""}? This action cannot be undone.`}
        confirmText="Delete"
        isLoading={remove.loading}
        error={remove.error}
        phone={
          deleteTarget && {
            ...deleteWords("account", {
              name: `${deleteTarget.nickname?.trim() || deleteTarget.bank_name} ··${deleteTarget.account_number.slice(-4)}`,
              lines: [[deleteTarget.nickname?.trim() ? deleteTarget.bank_name : null, deleteTarget.entities?.name].filter(Boolean).join(" · ")],
              text: "Only possible while no loan or client uses it. Otherwise mark it not active.",
            }),
            icon: <LandmarkIcon size={20} />,
            tone: "teal",
          }
        }
      />
    </Box2>
  );
}
