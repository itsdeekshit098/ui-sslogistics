"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import dynamic from "next/dynamic";
import {
  SearchIcon,
  PencilIcon,
  Trash2Icon,
  XIcon,
} from "@ui/icons";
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
import { BankAccountsSearchInput, Box2, Box3, Box4, Box5, Box6, Stack, StyledButton, StyledSearchIcon, Text2, Text3, Text4, Text5 } from "./bankAccountsPage.styled";

const BankAccountModal = dynamic(
  () => import("@/components/bankAccountModal").then((m) => m.BankAccountModal),
  { ssr: false },
);
const ConfirmModal = dynamic(
  () => import("@ui/patterns/confirmModal").then((m) => m.ConfirmModal),
  { ssr: false },
);

export function BankAccountsPage() {
  const { userRole, loading: authLoading } = useAuth();
  const canEdit = canEditRole(userRole);
  const canManage = isAdminRole(userRole);

  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [showModal, setShowModal] = useState(false);
  const [accountToEdit, setAccountToEdit] = useState<BankAccount | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<BankAccount | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const fetchAccounts = useCallback(
    async (opts?: { overrideSearch?: string }) => {
      const search = opts?.overrideSearch ?? debouncedSearch;

      try {
        setFetching(true);
        setError(null);

        const params = new URLSearchParams({ with_counts: "true" });
        if (search) params.set("search", search);

        const res = await fetch(`/api/bank-accounts?${params}`);
        if (!res.ok) throw new Error("Failed to fetch");

        const json = await res.json();
        setAccounts(json.data?.data ?? []);
        setDebouncedSearch(search);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Network error");
      } finally {
        setFetching(false);
      }
    },
    [debouncedSearch],
  );

  useEffect(() => {
    if (searchQuery === debouncedSearch) return;

    debounceRef.current = setTimeout(() => {
      fetchAccounts({ overrideSearch: searchQuery });
    }, 500);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery]);

  const initialFetchDone = useRef(false);
  useEffect(() => {
    if (!authLoading && !initialFetchDone.current) {
      initialFetchDone.current = true;
      fetchAccounts();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading]);

  const handleSuccess = () => fetchAccounts();

  const handleEdit = (account: BankAccount) => {
    setAccountToEdit(account);
    setShowModal(true);
  };

  const handleAddNew = () => {
    setAccountToEdit(null);
    setShowModal(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    setDeleteError(null);
    try {
      const res = await fetch(`/api/bank-accounts?id=${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json();
        setDeleteError(data.error || "Failed to delete");
      } else {
        setAccounts((prev) => prev.filter((a) => a.id !== deleteTarget.id));
        setDeleteTarget(null);
      }
    } catch {
      setDeleteError("Network error");
    } finally {
      setDeleteLoading(false);
    }
  };

  const columns: ColumnDef<BankAccount>[] = [
    {
      key: "account",
      header: "Account",
      cell: (account) => (
        <Stack>
          <Text2>
            {formatBankAccountLabel(account)}
          </Text2>
          {(account.ifsc || account.branch) && (
            <Text3>
              {[account.ifsc, account.branch].filter(Boolean).join(" · ")}
            </Text3>
          )}
        </Stack>
      ),
    },
    {
      key: "holder",
      header: "Holder",
      mobile: "subtitle",
      cell: (account) => account.entities?.name ?? "—",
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
      label: "Edit",
      icon: <PencilIcon size={14} />,
      hidden: () => !canManage,
      onClick: handleEdit,
    },
    {
      key: "delete",
      label: "Delete",
      icon: <Trash2Icon size={14} />,
      variant: "danger",
      hidden: () => !canManage,
      onClick: (account) => setDeleteTarget(account),
    },
  ];

  if (authLoading) return <PageSkeleton variant="admin" />;

  if (error && accounts.length === 0) {
    return <ErrorState title="Error" description={error} onRetry={() => fetchAccounts()} />;
  }

  const clearSearch = () => {
    setSearchQuery("");
    fetchAccounts({ overrideSearch: "" });
  };

  return (
    <Box2>
      <PageHeader
        title="Bank Accounts"
        description="Our own accounts, so a loan can record which one its EMI mandate debits from."
        primaryAction={
          canEdit
            ? { label: "Add Account", testId: "bank-accounts-add-btn", onClick: handleAddNew }
            : undefined
        }
      />

      <Box3 className="ss-panel">
        <Box4>
          <Box5>
            <StyledSearchIcon
              size={16}
            />
            <BankAccountsSearchInput
              data-testid="bank-accounts-search-input"
              placeholder="Search by bank, nickname or number..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <StyledButton
                variant="ghost"
                type="button"
                onClick={clearSearch}
                aria-label="Clear search"
              >
                <XIcon size={16} />
              </StyledButton>
            )}
          </Box5>
        </Box4>

        <Box6>
          {error ? (
            <ErrorState
              title="Couldn't load"
              description={error}
              onRetry={() => fetchAccounts()}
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
          setDeleteError(null);
        }}
        onConfirm={handleDelete}
        title="Delete Bank Account"
        description={`Are you sure you want to delete ${deleteTarget ? formatBankAccountLabel(deleteTarget) : ""}? This action cannot be undone.`}
        confirmText="Delete"
        isLoading={deleteLoading}
        error={deleteError}
      />
    </Box2>
  );
}
