"use client";

import Link from "next/link";
import { WideField } from "@/components/warrantyPage/warrantyPage.styled";
import { DeskPage, StatGrid } from "@/components/desktopParts";
import { Quiet, Strong } from "@/components/loansPage/loansDesktop.styled";
import { LookupSelect } from "@/components/lookupSelect";
import { todayInIndia } from "@/lib/dateOnly";
import { formatCurrency, formatDate, formatMonth } from "@/lib/format";
import { Badge } from "@ui/components/badge";
import { Button } from "@ui/components/button";
import { Input } from "@ui/components/input";
import { Pagination } from "@ui/components/pagination";
import { SegmentedControl } from "@ui/components/segmentedControl";
import { NameLink, TwoLine } from "@ui/components/twoLine";
import { PencilIcon, PlusIcon, ReceiptIcon, SearchIcon, Trash2Icon } from "@ui/icons";
import type { ColumnDef } from "@ui/patterns/dataTable";
import { EmptyState } from "@ui/patterns/emptyState";
import { ListTable } from "@ui/patterns/enterpriseTable";
import { ErrorState } from "@ui/patterns/errorState";
import { FilterButton } from "@ui/patterns/filterButton";
import { ListBar, ListCard, ListFoot, ListPager, ListSearch } from "@ui/patterns/listCard";
import { PageHeader } from "@ui/patterns/pageHeader";
import { RowEnd, RowMenu } from "@ui/patterns/rowMenu";
import { StatCard } from "@ui/patterns/statCard";
import type { Client, ClientSummary } from "./clientsPage.types";
import { agoWords, clientSub, namesUnder, owedSub } from "./clientsDesktop.utils";

export type ClientShow = "all" | "owes" | "settled" | "inactive";
export interface ClientFilters {
  show: ClientShow;
  /** "COMPANY", "INDIVIDUAL" or "" for both. */
  partyKind: string;
  /** A client type from the app's own list, or "". */
  clientType: string;
}
export const NO_CLIENT_FILTERS: ClientFilters = { show: "all", partyKind: "", clientType: "" };

/** What the filter pop-up asks on a wide screen. */
export function ClientFilterFields({ value, onChange }: { value: ClientFilters; onChange: (next: ClientFilters) => void }) {
  return (
    <>
      <WideField label="Show">
        <SegmentedControl
          fullWidth
          aria-label="Show"
          idPrefix="client-filter-show"
          items={[
            { key: "all", label: "All" },
            { key: "owes", label: "Owes money" },
            { key: "settled", label: "Settled" },
            { key: "inactive", label: "Not active" },
          ]}
          value={value.show}
          onValueChange={(show) => onChange({ ...value, show: show as ClientShow })}
        />
      </WideField>
      <WideField label="Company or person">
        <SegmentedControl
          fullWidth
          aria-label="Company or person"
          idPrefix="client-filter-kind"
          items={[
            { key: "all", label: "Both" },
            { key: "COMPANY", label: "Company" },
            { key: "INDIVIDUAL", label: "Person" },
          ]}
          value={value.partyKind || "all"}
          onValueChange={(kind) => onChange({ ...value, partyKind: kind === "all" ? "" : kind })}
        />
      </WideField>
      <WideField label="Client type" htmlFor="client-filter-type">
        <LookupSelect id="client-filter-type" category="client_type" allowAdd={false} placeholder="Any type" value={value.clientType} onValueChange={(clientType) => onChange({ ...value, clientType })} />
      </WideField>
    </>
  );
}

export interface ClientsDesktopProps {
  clients: Client[];
  total: number;
  summary: ClientSummary | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  search: string;
  onSearch: (text: string) => void;
  filterCount: number;
  onOpenFilters: () => void;
  /** Search and filters both. */
  onClearAll: () => void;
  onShowOwing: () => void;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  canManage: boolean;
  onAdd: () => void;
  onEdit: (client: Client) => void;
  onDelete: (client: Client) => void;
  onEntry: (client: Client, kind: "BILL" | "PAYMENT") => void;
}

/** Clients from 768px, the one who owes the most first (the server's order). */
export function ClientsDesktop(p: ClientsDesktopProps) {
  const today = todayInIndia();
  const looking = p.search.trim();
  const narrowed = !!looking || p.filterCount > 0;
  const s = p.summary;
  const late = s?.lateAmount ?? 0;

  const columns: ColumnDef<Client>[] = [
    {
      key: "name",
      header: "Client",
      width: "35%",
      cell: (c) => (
        <TwoLine
          strong
          top={
            <>
              <NameLink href={`/admin/clients/${c.id}`} linkAs={Link}>
                {c.name}
              </NameLink>
              {!c.is_active && (
                <>
                  {" "}
                  <Badge variant="secondary">Not active</Badge>
                </>
              )}
            </>
          }
          sub={clientSub(c)}
        />
      ),
    },
    {
      key: "owes",
      header: "They owe you",
      align: "right",
      width: "17%",
      cell: (c) =>
        c.balance.advance_amount > 0.004 ? (
          <TwoLine align="right" strong top={formatCurrency(c.balance.advance_amount)} sub="paid ahead" />
        ) : c.balance.outstanding > 0.004 ? (
          <Strong>{formatCurrency(c.balance.outstanding)}</Strong>
        ) : (
          <Quiet>Settled</Quiet>
        ),
    },
    {
      key: "last",
      header: "Last payment",
      width: "20%",
      cell: (c) => (c.balance.last_payment_date ? <TwoLine top={formatDate(c.balance.last_payment_date)} sub={agoWords(c.balance.last_payment_date, today)} /> : <Quiet>No payment yet</Quiet>),
    },
  ];
  if (p.canManage) {
    columns.push({
      key: "actions",
      header: "",
      align: "right",
      width: "28%",
      cell: (c) => {
        const owes = c.balance.outstanding > 0.004;
        const kind = owes ? "PAYMENT" : "BILL";
        return (
          <RowEnd>
            {c.is_active && (
              <Button variant="outline" onClick={() => p.onEntry(c, kind)} data-testid={`clients-entry-${c.id}`}>
                {owes ? "Record payment" : "Add a bill"}
              </Button>
            )}
            <RowMenu
              name={c.name}
              data-testid={`clients-more-${c.id}`}
              items={[
                c.is_active && (owes
                  ? { key: "bill", label: "Add a bill", icon: <PlusIcon size={16} />, onSelect: () => p.onEntry(c, "BILL") }
                  : { key: "payment", label: "Record payment", icon: <ReceiptIcon size={16} />, onSelect: () => p.onEntry(c, "PAYMENT") }),
                { key: "edit", label: "Edit client", icon: <PencilIcon size={16} />, onSelect: () => p.onEdit(c) },
                { key: "delete", label: "Delete client", icon: <Trash2Icon size={16} />, tone: "danger", onSelect: () => p.onDelete(c) },
              ]}
            />
          </RowEnd>
        );
      },
    });
  }

  return (
    <DeskPage>
      <PageHeader title="Clients" primaryAction={p.canManage ? { label: "Add client", testId: "clients-add-btn", onClick: p.onAdd } : undefined} />
      {(s || p.loading) && (
        <StatGrid $columns={3} data-testid="clients-summary">
          <StatCard
            icon={null}
            loading={!s}
            title="Clients owe you"
            value={formatCurrency(s?.totalOutstanding ?? 0)}
            subtext={s ? owedSub(s, formatCurrency) : undefined}
            onClick={s && s.totalOutstanding > 0 ? p.onShowOwing : undefined}
          />
          <StatCard icon={null} loading={!s} title="Not paid for over 30 days" value={formatCurrency(late)} tone={late > 0.004 ? "critical" : "neutral"} subtext={s ? namesUnder(s.lateClients ?? [], "Nobody") : undefined} />
          <StatCard icon={null} loading={!s} title={`Received in ${formatMonth(today.slice(0, 7)).split(" ")[0]}`} value={formatCurrency(s?.receivedThisMonth ?? 0)} subtext={s ? namesUnder(s.receivedFrom ?? [], "Nothing yet") : undefined} />
        </StatGrid>
      )}
      <ListCard>
        <ListBar tools={<FilterButton onClick={p.onOpenFilters} showLabel="desktop" count={p.filterCount} />}>
          <ListSearch>
            <Input
              type="search"
              data-testid="clients-search-input"
              aria-label="Name, place or GST"
              placeholder="Name, place or GST"
              value={p.search}
              onChange={(e) => p.onSearch(e.target.value)}
              icon={<SearchIcon size={16} />}
              clearable
              clearLabel="Clear search"
              onClear={() => p.onSearch("")}
            />
          </ListSearch>
        </ListBar>
        {p.error ? (
          <ErrorState title="Clients did not load" description={p.error} onRetry={p.onRetry} retrying={p.loading} />
        ) : !p.loading && p.clients.length === 0 ? (
          narrowed ? (
            <EmptyState title={looking ? `No client matches “${looking}”` : "No client matches these filters"} description="Check the spelling, or clear the filters." actionLabel="Clear all" onAction={p.onClearAll} />
          ) : (
            <EmptyState title="No clients yet" description="Add the companies and people your vehicles run for." actionLabel={p.canManage ? "Add client" : undefined} onAction={p.onAdd} />
          )
        ) : (
          <>
            <ListTable caption="Clients" columns={columns} data={p.clients} rowKey={(c) => String(c.id)} loading={p.loading} showActions={false} />
            <ListFoot>The client who owes the most is first.</ListFoot>
          </>
        )}
        <ListPager total={p.total}>
          <Pagination page={p.page} totalCount={p.total} pageSize={p.pageSize} loading={p.loading} onPageChange={p.onPageChange} onPageSizeChange={p.onPageSizeChange} />
        </ListPager>
      </ListCard>
    </DeskPage>
  );
}
