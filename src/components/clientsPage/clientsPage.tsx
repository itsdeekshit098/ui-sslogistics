"use client";

import { deleteWords } from "@/lib/confirmWords";
import { PhoneSearch } from "@ui/mobile/phoneSearch";
import { labelFromCode } from "@/lib/format";
import { Button } from "@ui/components/button";
import { FilterDrawer } from "@ui/patterns/filterDrawer";
import { FilterButton } from "@ui/patterns/filterButton";
import { FormField } from "@ui/components/formField";
import { Checkbox } from "@ui/components/checkbox";
import { Select, SelectContent, SelectItem, SelectValue } from "@ui/components/select";
import { TruncatedText } from "@ui/components/truncatedText";
import { useOptionalToast } from "@ui/components/toast";
import React, { useEffect, useRef, useState } from "react";
import { useLoadData } from "@/hooks/useLoadData";
import { usePrefetchRoutes } from "@/hooks/usePrefetchRoutes";
import { useChangeData } from "@/hooks/useChangeData";
import { lazyModal } from "@/lib/lazyModal";
import { useRouter, useSearchParams } from "next/navigation";
import { PencilIcon, Trash2Icon, Building2Icon, AlertTriangleIcon, HandCoinsIcon, CheckCircleIcon, SearchIcon, UserIcon } from "@ui/icons";
import { useAuth } from "@/context/AuthContext";
import { isAdmin as isAdminRole } from "@/lib/routePermissions";
import { Badge } from "@ui/components/badge";
import { StatCard } from "@ui/patterns/statCard";
import { PageHeader } from "@ui/patterns/pageHeader";
import { Money } from "@ui/components/money";
import { Pagination } from "@ui/components/pagination";
import { PageSkeleton } from "@ui/patterns/pageSkeleton";
import { ErrorState } from "@ui/patterns/errorState";
import { EmptyState } from "@ui/patterns/emptyState";
import { ListTable } from "@ui/patterns/enterpriseTable";
import type { ColumnDef, RowAction } from "@ui/patterns/dataTable";
import { formatDate } from "@/lib/format";
import type { Client, ClientSummary } from "./clientsPage.types";
import { clientPaymentLine, getVehicleTypeLabel } from "./clientsPage.utils";
import { FilterChips } from "@ui/mobile/filterChips";
import { SummaryCard } from "@ui/mobile/summaryCard";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { todayInIndia } from "@/lib/dateOnly";
import { ClientPhoneRow } from "./clientPhoneRow";
import { Box2, Box3, Box4, Box5, ClientsSearchInput, Grid, Row, Row2, Row3, Stack, StyledBuilding2Icon, StyledUserIcon, Text2, Text3, Text4, Text5, ToolbarActions, DrawerSelectTrigger, PhoneChips } from "./clientsPage.styled";

const ClientModal = lazyModal(() => import("@/components/clientModal").then((m) => m.ClientModal));
const ConfirmModal = lazyModal(() => import("@ui/patterns/confirmModal").then((m) => m.ConfirmModal));

export function ClientsPage() {
  const { toast } = useOptionalToast();
  const router = useRouter();
  const { userRole, loading: authLoading } = useAuth();
  const canManage = isAdminRole(userRole);


  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [hasDues, setHasDues] = useState(false);
  const [partyKind, setPartyKind] = useState("");
  // Phone only: the "Inactive" segment.
  const [inactiveOnly, setInactiveOnly] = useState(false);
  const isMobile = useIsMobile();

  // The phone Search screen opens a list with ?search=… already typed.
  const initialSearch = useSearchParams()?.get("search") ?? "";
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);


  const [showModal, setShowModal] = useState(false);
  const [clientToEdit, setClientToEdit] = useState<Client | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<Client | null>(null);
  const remove = useChangeData();

  // The URL is the question: changing a filter, the page or the search asks again.
  const params = new URLSearchParams({
    page: String(page),
    page_size: String(pageSize),
    include_summary: "true",
  });
  if (debouncedSearch) params.set("search", debouncedSearch);
  if (hasDues) params.set("has_dues", "true");
  if (partyKind) params.set("party_kind", partyKind);
  if (inactiveOnly) params.set("is_active", "false");

  const list = useLoadData<{ data: Client[]; total: number; summary?: ClientSummary }>(
    authLoading ? null : `/api/clients?${params}`,
    // All / Owes money / Inactive: another one shows loading rows, not the old ones.
    { fallbackError: "Failed to load clients", group: inactiveOnly ? "inactive" : hasDues ? "owes" : "all" },
  );
  // The last answer stays on screen while a new search or page loads.
  const clients = list.data?.data ?? [];
  const total = list.data?.total ?? 0;
  // The counts on the tabs don't blink while another tab loads.
  const summary = list.lastData?.summary ?? null;
  const fetching = authLoading || list.loading;
  // Fetched ahead so a tap on a client opens it without a wait.
  usePrefetchRoutes(clients.map((c) => `/admin/clients/${c.id}`));
  const { error, reload } = list;

  // Debounce search
  useEffect(() => {
    if (searchQuery === debouncedSearch) return;
    debounceRef.current = setTimeout(() => {
      setPage(1);
      setDebouncedSearch(searchQuery);
    }, 500);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [searchQuery, debouncedSearch]);

  const activeFilterCount = [partyKind, hasDues].filter(Boolean).length;

  // What the drawer shows while it is open; nothing changes until Apply.
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [draft, setDraft] = useState({ partyKind: "", hasDues: false });

  const openFilters = () => {
    setDraft({ partyKind, hasDues });
    setFiltersOpen(true);
  };

  const applyFilters = (next: { partyKind: string; hasDues: boolean }) => {
    setPartyKind(next.partyKind as typeof partyKind);
    setHasDues(next.hasDues);
    setPage(1);
    setFiltersOpen(false);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const result = await remove.send(`/api/clients?id=${deleteTarget.id}`, { method: "DELETE", fallbackError: "Failed to delete" });
    if (!result.ok) return;
    toast({ title: "Client deleted", tone: "success" });
    setDeleteTarget(null);
    reload();
  };

  const clearSearch = () => {
    setSearchQuery("");
    setDebouncedSearch("");
    setPage(1);
  };

  const columns: ColumnDef<Client>[] = [
    {
      key: "name",
      header: "Client",
      cell: (client) => (
        <Row>
          {client.party_kind === "INDIVIDUAL" ? (
            <StyledUserIcon size={14} />
          ) : (
            <StyledBuilding2Icon size={14} />
          )}
          <Stack>
            <Text2><TruncatedText text={client.name} maxWidth="16rem" /></Text2>
            {client.location && (
              <Text3><TruncatedText text={client.location} maxWidth="16rem" /></Text3>
            )}
          </Stack>
        </Row>
      ),
    },
    {
      key: "client_type",
      header: "Type",
      cell: (client) => <Badge variant="outline">{labelFromCode(client.client_type)}</Badge>,
    },
    {
      key: "vehicles",
      header: "Vehicles",
      cell: (client) => {
        const entries = Object.entries(client.deployment_mix).filter(
          ([, count]) => count > 0,
        );
        if (entries.length === 0) {
          return <Text4>—</Text4>;
        }
        return (
          <Row2>
            {entries
              .sort(([, a], [, b]) => b - a)
              .map(([type, count]) => (
                <Badge key={type} variant="secondary">
                  {count} × {getVehicleTypeLabel(type)}
                </Badge>
              ))}
          </Row2>
        );
      },
    },
    {
      key: "outstanding",
      header: "Outstanding",
      align: "right",
      cell: (client) => {
        const { outstanding, advance_amount: advance } = client.balance;
        // An overpayment reads as money held on account, never as a minus sign.
        if (advance > 0) {
          return (
            <Text5>
              <Money value={advance} tone="positive" /> advance
            </Text5>
          );
        }
        if (outstanding > 0) {
          return (
            <Text5>
              <Money value={outstanding} tone="negative" />
            </Text5>
          );
        }
        return <Text4>Settled</Text4>;
      },
    },
    {
      key: "last_payment",
      header: "Last Payment",
      cell: (client) =>
        client.balance.last_payment_date ? (
          formatDate(client.balance.last_payment_date)
        ) : (
          <Text4>—</Text4>
        ),
    },
  ];

  const rowActions: RowAction<Client>[] = [
    {
      key: "edit",
      label: "Edit client",
      icon: <PencilIcon size={14} />,
      hidden: () => !canManage,
      onClick: (client) => {
        setClientToEdit(client);
        setShowModal(true);
      },
    },
    {
      key: "delete",
      label: "Delete client",
      icon: <Trash2Icon size={14} />,
      variant: "danger",
      hidden: () => !canManage,
      onClick: (client) => setDeleteTarget(client),
    },
  ];

  if (authLoading) return <PageSkeleton variant="admin" />;

  if (error && clients.length === 0) {
    return (
      <ErrorState title="Couldn't load clients" description={error} onRetry={() => reload()} />
    );
  }

  return (
    <Box2>
      <PageHeader
        title="Clients"
        description="Companies our vehicles run for, and what they owe us."
        primaryAction={
          canManage
            ? {
                label: isMobile ? "Add" : "Add Client",
                testId: "clients-add-btn",
                onClick: () => {
                  setClientToEdit(null);
                  setShowModal(true);
                },
              }
            : undefined
        }
      />

      {isMobile && (summary || fetching) && (
        <SummaryCard
          testId="clients-summary"
          loading={fetching}
          label={summary ? `To collect from ${summary.clientsWithDues === 1 ? "1 client" : `${summary.clientsWithDues} clients`}` : "To collect"}
          value={<Money value={summary?.totalOutstanding ?? 0} />}
          stats={[
            { id: "clients", label: "clients", value: summary?.totalClients ?? 0 },
            { id: "active", label: "active", value: summary?.activeClients ?? 0 },
            { id: "advance", label: "advance held", value: <Money value={summary?.totalAdvance ?? 0} /> },
          ]}
        />
      )}

      {!isMobile && (summary || fetching) && (
        <Grid data-testid="clients-summary">
          <StatCard
            title="Total Clients"
            loading={fetching}
            value={summary?.totalClients}
            icon={<Building2Icon size={18} />}
          />
          <StatCard
            title="Total Outstanding"
            loading={fetching}
            value={<Money value={summary?.totalOutstanding ?? 0} />}
            icon={<HandCoinsIcon size={18} />}
            tone={summary && summary.totalOutstanding > 0 ? "critical" : "neutral"}
            onClick={
              summary && summary.totalOutstanding > 0
                ? () => {
                    setHasDues(true);
                    setPage(1);
                  }
                : undefined
            }
          />
          <StatCard
            title="Clients with Dues"
            loading={fetching}
            value={summary?.clientsWithDues}
            icon={<AlertTriangleIcon size={18} />}
          />
          <StatCard
            title="Advance Held"
            loading={fetching}
            value={<Money value={summary?.totalAdvance ?? 0} />}
            icon={<CheckCircleIcon size={18} />}
            tone="positive"
          />
        </Grid>
      )}

      <FilterDrawer
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        onApply={() => applyFilters(draft)}
        onClear={() => applyFilters({ partyKind: "", hasDues: false })}
      >
        <FormField label="Client type" htmlFor="client-filter-kind">
          <Select
            value={draft.partyKind || "all"}
            onValueChange={(v) => setDraft((prev) => ({ ...prev, partyKind: v === "all" ? "" : v }))}
          >
            <DrawerSelectTrigger id="client-filter-kind">
              <SelectValue />
            </DrawerSelectTrigger>
            <SelectContent>
              <SelectItem value="all">All clients</SelectItem>
              <SelectItem value="COMPANY">Companies</SelectItem>
              <SelectItem value="INDIVIDUAL">Individuals</SelectItem>
            </SelectContent>
          </Select>
        </FormField>
        <Checkbox
          checked={draft.hasDues}
          onCheckedChange={(owes) => setDraft((prev) => ({ ...prev, hasDues: owes }))}
        >
          Owes money
        </Checkbox>
      </FilterDrawer>

      <Box3 className="ss-panel">
        <PhoneSearch label="Search clients" active={searchQuery !== ""} onCancel={clearSearch}>
          <Row3>
            <Box4>
              <ClientsSearchInput
                data-testid="clients-search-input"
                placeholder={isMobile ? "Search client or GST" : "Search by name, location or GST..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                icon={<SearchIcon size={16} />}
                clearable
                clearLabel="Clear search"
                onClear={clearSearch}
              />
            </Box4>

            {!isMobile && <ToolbarActions>
              {activeFilterCount > 0 && (
                <Button variant="ghost" size="sm" onClick={() => applyFilters({ partyKind: "", hasDues: false })}>
                  Clear all
                </Button>
              )}
              <FilterButton onClick={openFilters} showLabel="desktop" count={activeFilterCount} />
            </ToolbarActions>}
          </Row3>
        </PhoneSearch>
        {isMobile && (
          <PhoneChips>
          <FilterChips
            label="Show"
            testIdPrefix="clients-show"
            value={inactiveOnly ? "inactive" : hasDues ? "owes" : "all"}
            onChange={(key) => {
              setHasDues(key === "owes");
              setInactiveOnly(key === "inactive");
              setPage(1);
            }}
            items={[
              { key: "all", label: "All", count: summary?.totalClients },
              { key: "owes", label: "Owes money", count: summary?.clientsWithDues },
              { key: "inactive", label: "Not active", count: summary ? summary.totalClients - summary.activeClients : undefined },
            ]}
          />
          </PhoneChips>
        )}

        <Box5>
          {!fetching && clients.length === 0 ? (
            <EmptyState
              title="No clients found"
              description={
                debouncedSearch || hasDues || inactiveOnly
                  ? "Try adjusting your search or filter."
                  : "Add the companies your vehicles run for to start tracking what they owe."
              }
              actionLabel={
                debouncedSearch || hasDues
                  ? "Clear filters"
                  : canManage
                    ? "Add Client"
                    : undefined
              }
              onAction={
                debouncedSearch || hasDues
                  ? () => {
                      setHasDues(false);
                      clearSearch();
                    }
                  : canManage
                    ? () => {
                        setClientToEdit(null);
                        setShowModal(true);
                      }
                    : undefined
              }
              icon={Building2Icon}
            />
          ) : (
            <>
              <ListTable caption="Clients"
                columns={columns}
                data={clients}
                rowKey={(client) => String(client.id)}
                loading={fetching}
                rowClickable
                onRowClick={(client) => router.push(`/admin/clients/${client.id}`)}
                showActions={canManage}
                rowActions={rowActions}
                mobileCard={(client) => <ClientPhoneRow client={client} today={todayInIndia()} />}
              />
              <Pagination
                page={page}
                totalCount={total}
                pageSize={pageSize}
                loading={fetching}
                onPageChange={setPage}
                onPageSizeChange={(size) => {
                  setPageSize(size);
                  setPage(1);
                }}
              />
            </>
          )}
        </Box5>
      </Box3>

      <ClientModal
        isOpen={showModal}
        clientToEdit={clientToEdit}
        onClose={() => setShowModal(false)}
        onSuccess={() => reload()}
      />

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => {
          setDeleteTarget(null);
          remove.clearError();
        }}
        onConfirm={handleDelete}
        title="Delete Client"
        description={`Delete ${deleteTarget?.name}? Only possible while their account is settled and their statement is empty, with no contacts or vehicle assignments — otherwise mark them inactive (Edit → Active).`}
        confirmText="Delete"
        isLoading={remove.loading}
        error={remove.error}
        phone={
          deleteTarget && {
            ...deleteWords("client", {
              name: deleteTarget.name,
              lines: [deleteTarget.location?.trim(), clientPaymentLine(deleteTarget, todayInIndia()).content],
              text: "Only possible while their statement is empty and they have no contacts or vehicles. Otherwise mark them not active.",
            }),
            icon: deleteTarget.party_kind === "INDIVIDUAL" ? <UserIcon size={20} /> : <Building2Icon size={20} />,
            tone: deleteTarget.is_active ? "violet" : "neutral",
          }
        }
      />
    </Box2>
  );
}
