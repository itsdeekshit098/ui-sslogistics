"use client";

import { useRouter } from "next/navigation";
import { DeleteCheckModal } from "@/components/deleteCheckModal";
import { DeskPage } from "@/components/desktopParts";
import { Quiet } from "@/components/loansPage/loansDesktop.styled";
import { useChangeData } from "@/hooks/useChangeData";
import { useLoadData } from "@/hooks/useLoadData";
import { labelFromCode } from "@/lib/format";
import { Badge } from "@ui/components/badge";
import { Button } from "@ui/components/button";
import { Input } from "@ui/components/input";
import { Paragraph } from "@ui/components/text";
import { NameLink, TwoLine } from "@ui/components/twoLine";
import { PencilIcon, SearchIcon, Trash2Icon } from "@ui/icons";
import type { ColumnDef } from "@ui/patterns/dataTable";
import { EmptyState } from "@ui/patterns/emptyState";
import { ListTable } from "@ui/patterns/enterpriseTable";
import { ErrorState } from "@ui/patterns/errorState";
import { ListBar, ListCard, ListSearch } from "@ui/patterns/listCard";
import { PageHeader } from "@ui/patterns/pageHeader";
import { RecordBox } from "@ui/patterns/recordParts";
import { RowEnd, RowMenu } from "@ui/patterns/rowMenu";
import { plateText } from "@ui/utils/spacedPlate";
import { accountName, accountSub, accountUseWords } from "./bankAccountsDesktop.utils";
import type { BankAccount } from "./bankAccountsPage.types";

export interface BankAccountsDesktopProps {
  accounts: BankAccount[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  search: string;
  onSearch: (text: string) => void;
  onClearSearch: () => void;
  canAdd: boolean;
  canManage: boolean;
  onAdd: () => void;
  onEdit: (account: BankAccount) => void;
  onDelete: (account: BankAccount) => void;
}

/** Our own bank accounts from 768px. */
export function BankAccountsDesktop(p: BankAccountsDesktopProps) {
  const looking = p.search.trim();
  const columns: ColumnDef<BankAccount>[] = [
    {
      key: "account",
      header: "Account",
      width: "42%",
      cell: (a) => (
        <TwoLine
          strong
          top={
            <>
              {p.canManage ? <NameLink onClick={() => p.onEdit(a)}>{accountName(a)}</NameLink> : accountName(a)} {!a.is_active && <Badge variant="secondary">Not active</Badge>}
            </>
          }
          sub={accountSub(a)}
        />
      ),
    },
    { key: "holder", header: "Account holder", width: "28%", cell: (a) => a.entities?.name ?? <Quiet>Not added</Quiet> },
    { key: "loans", header: "EMIs taken from it", width: "18%", cell: (a) => (a.loan_count ? (a.loan_count === 1 ? "1 loan" : `${a.loan_count} loans`) : <Quiet>None</Quiet>) },
  ];
  if (p.canManage) {
    columns.push({
      key: "actions",
      header: "",
      align: "right",
      width: "12%",
      cell: (a) => (
        <RowEnd>
          <RowMenu
            name={accountName(a)}
            data-testid={`bank-accounts-more-${a.id}`}
            items={[
              { key: "edit", label: "Edit account", icon: <PencilIcon size={16} />, onSelect: () => p.onEdit(a) },
              { key: "delete", label: "Delete account", icon: <Trash2Icon size={16} />, tone: "danger", onSelect: () => p.onDelete(a) },
            ]}
          />
        </RowEnd>
      ),
    });
  }
  return (
    <DeskPage>
      <PageHeader
        title="Bank accounts"
        description="Your own accounts. Each loan can say which one its EMI is taken from."
        primaryAction={p.canAdd ? { label: "Add account", testId: "bank-accounts-add-btn", onClick: p.onAdd } : undefined}
      />
      <ListCard>
        <ListBar>
          <ListSearch wide>
            <Input
              type="search"
              data-testid="bank-accounts-search-input"
              aria-label="Bank, short name or number"
              placeholder="Bank, short name or number"
              value={p.search}
              onChange={(e) => p.onSearch(e.target.value)}
              icon={<SearchIcon size={16} />}
              clearable
              clearLabel="Clear search"
              onClear={p.onClearSearch}
            />
          </ListSearch>
        </ListBar>
        {p.error ? (
          <ErrorState title="Bank accounts did not load" description={p.error} onRetry={p.onRetry} retrying={p.loading} />
        ) : !p.loading && p.accounts.length === 0 ? (
          looking ? (
            <EmptyState title={`No account matches “${looking}”`} description="Check the spelling, or try the last digits." actionLabel="Clear search" onAction={p.onClearSearch} />
          ) : (
            <EmptyState title="No bank accounts yet" description="Add the accounts your EMIs are taken from." actionLabel={p.canAdd ? "Add account" : undefined} onAction={p.onAdd} />
          )
        ) : (
          <ListTable caption="Bank accounts" columns={columns} data={p.accounts} rowKey={(a) => String(a.id)} loading={p.loading} showActions={false} />
        )}
      </ListCard>
    </DeskPage>
  );
}

interface AccountUse {
  loans: { id: number; loan_type: string; loan_number: string | null; lenders: { name: string } | null; vehicles: { vehicle_number: string } | null }[];
  clients: { id: number; name: string }[];
}

/** Deleting a bank account from 768px: the loans and clients that use it are listed first. */
export function BankAccountDeleteDesktop({ account, onClose, onDeleted }: { account: BankAccount; onClose: () => void; onDeleted: () => void }) {
  const check = useLoadData<AccountUse>(`/api/bank-accounts/${account.id}/usage`, { fallbackError: "Could not check what uses this account" });
  const remove = useChangeData();
  const router = useRouter();
  const loans = check.data?.loans ?? [];
  const clients = check.data?.clients ?? [];
  const used = accountUseWords(loans.length, clients.length);
  return (
    <DeleteCheckModal
      title={used ? `${accountName(account)} cannot be deleted yet` : `Delete ${accountName(account)}?`}
      onClose={onClose}
      checking={check.loading}
      checkError={check.error}
      onRetry={check.reload}
      keepText={used ? "Close" : "Keep account"}
      action={
        used
          ? undefined
          : {
              label: "Delete account",
              variant: "destructive",
              loading: remove.loading,
              "data-testid": "bank-account-delete-confirm",
              onClick: async () => {
                const result = await remove.send(`/api/bank-accounts?id=${account.id}`, { method: "DELETE", fallbackError: "Failed to delete" });
                if (result.ok) onDeleted();
              },
            }
      }
      busy={remove.loading}
      error={remove.error}
    >
      <Paragraph>{used || "No loan or client uses this account. This cannot be undone."}</Paragraph>
      {loans.map((loan) => (
        <RecordBox
          key={`loan-${loan.id}`}
          title={loan.lenders?.name ?? labelFromCode(loan.loan_type)}
          sub={[loan.vehicles && plateText(loan.vehicles.vehicle_number), loan.loan_number].filter(Boolean).join(" · ")}
          action={
            <Button variant="outline" size="sm" onClick={() => router.push(`/admin/loans/${loan.id}`)}>
              Open loan
            </Button>
          }
        />
      ))}
      {clients.map((client) => (
        <RecordBox
          key={`client-${client.id}`}
          title={client.name}
          sub="Client"
          action={
            <Button variant="outline" size="sm" onClick={() => router.push(`/admin/clients/${client.id}`)}>
              Open client
            </Button>
          }
        />
      ))}
    </DeleteCheckModal>
  );
}
