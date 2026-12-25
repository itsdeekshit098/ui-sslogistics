"use client";

import { deleteWords } from "@/lib/confirmWords";
import { coverLine } from "./warrantyPhoneRow.utils";
import { spacedPlate } from "@/components/tripBookingsPage/tripBookingsPhone.utils";
import { PhoneSearch } from "@ui/mobile/phoneSearch";
import { formatAmount } from "@/lib/format";
import { PageHeader } from "@ui/patterns/pageHeader";
import { Alert } from "@ui/components/alert";
import { partOptionsList, vendorsList } from "@/store/lists";
import { useStoredList } from "@/hooks/useStoredList";
import { TruncatedText } from "@ui/components/truncatedText";
import { useOptionalToast } from "@ui/components/toast";
import { FilterButton } from "@ui/patterns/filterButton";
import React, { useState, useEffect, useRef } from "react";
import { useLoadData } from "@/hooks/useLoadData";
import { useChangeData } from "@/hooks/useChangeData";
import { lazyModal } from "@/lib/lazyModal";
import { Button } from "@ui/components/button";
import { Select, SelectContent, SelectItem, SelectValue } from "@ui/components/select";
import { PackageIcon, SlidersHorizontalIcon, PencilIcon, Trash2Icon, SearchIcon, PlusIcon } from "@ui/icons";
import { Pagination } from "@ui/components/pagination";
import { ListTable } from "@ui/patterns/enterpriseTable";
import type { ColumnDef } from "@ui/patterns/dataTable";
import { FilterDrawer } from "@ui/patterns/filterDrawer";
import { Tooltip } from "@ui/components/tooltip";
import { FloatingActionButton } from "@ui/components/floatingActionButton";
import { ErrorState } from "@ui/patterns/errorState";
import { EmptyState } from "@ui/patterns/emptyState";
import type { WarrantyItem, WarrantyStatusFilter } from "./warrantyPage.types";
import { useVehicles } from "@/hooks/useVehicles";
import { StyledButton, StyledSelectTrigger, Text2, Row, SearchRowActions, Row3, Row4, Stack, Stack2, StyledBox, StyledBox4, StyledButton2, StyledInput, StyledLabel, StyledText2 } from "./warrantyPage.styled";
import { formatDate } from "@/lib/format";
import { PhoneVehicle } from "@/components/phoneVehicle";
import { FilterChips } from "@ui/mobile/filterChips";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { todayInIndia } from "@/lib/dateOnly";
import { WarrantyPhoneRow } from "./warrantyPhoneRow";

// Lazy-loaded: only needed once a user opens one of these modals, so they
// shouldn't bloat the initial page chunk that has to load before anything
// (including the skeleton) can paint.
const PartModal = lazyModal(() => import("@/components/partModal").then((m) => m.PartModal));
const ConfirmModal = lazyModal(() => import("@ui/patterns/confirmModal").then((m) => m.ConfirmModal));

const STATUS_OPTIONS: { value: WarrantyStatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "expiring_soon", label: "Expiring Soon" },
  { value: "active", label: "Active" },
  { value: "expired", label: "Expired" },
];

function StatusBadge({ status }: { status: WarrantyItem["warranty_status"] }) {

  const label = status === "expiring_soon" ? "Expiring Soon" : status;

  return <Row $statusActive={Boolean(status === "active")} $statusExpiringSoon={Boolean(!(status === "active") && (status === "expiring_soon"))}>{label}</Row>;
}

const columns: ColumnDef<WarrantyItem>[] = [
  {
    key: "part_name",
    header: "Part Name",
    sortable: true,
    cell: (row) => <TruncatedText text={row.part_name} maxWidth="14rem" />,
  },
  {
    key: "vehicle",
    header: "Vehicle",
    mobile: "subtitle",
    cell: (row) => {
      if (!row.vehicles) return "—";
      // company/model are optional — skip the missing ones rather than
      // printing "GSHAHA — null null".
      const makeModel = [row.vehicles.company, row.vehicles.model].filter(Boolean).join(" ");
      const label = makeModel
        ? `${row.vehicles.vehicle_number} — ${makeModel}`
        : row.vehicles.vehicle_number;
      return (
        <PhoneVehicle number={row.vehicles.vehicle_number} makeModel={makeModel}>
          <TruncatedText text={label} maxWidth="16rem" />
        </PhoneVehicle>
      );
    },
  },
  {
    key: "vendor",
    header: "Vendor",
    cell: (row) => <TruncatedText text={row.vendors?.name ?? "—"} maxWidth="14rem" />,
  },
  {
    key: "cost",
    header: "Cost (₹)",
    align: "right" as const,
    cell: (row) => formatAmount(row.cost),
  },
  {
    key: "purchase_date",
    header: "Purchase Date",
    sortable: true,
    cell: (row) => formatDate(row.purchase_date),
  },
  {
    key: "warranty_expiry",
    header: "Expiry Date",
    sortable: true,
    cell: (row) => formatDate(row.warranty_expiry),
  },
  {
    key: "warranty_duration",
    header: "Warranty",
    // "1 month", not "1 months": the stored unit is always plural.
    cell: (row) =>
      `${row.warranty_duration} ${row.warranty_duration === 1 ? row.warranty_duration_unit.replace(/s$/, "") : row.warranty_duration_unit}`,
  },
  {
    key: "notes",
    header: "Notes",
    cell: (row) => <TruncatedText text={row.notes || "—"} maxWidth="16rem" />,
  },
  {
    key: "warranty_status",
    header: "Status",
    mobile: "trailing",
    cell: (row) => <StatusBadge status={row.warranty_status} />,
  },
];

export function WarrantyPage() {
  const { toast } = useOptionalToast();

  // Reference data state
  const { vehicles, loading: vehiclesLoading, error: vehiclesFailed } = useVehicles();
  const vendorList = useStoredList(vendorsList);
  const partOptionList = useStoredList(partOptionsList);
  const vendors = vendorList.list;
  const partOptions = partOptionList.list;
  const otherRefDataLoading = vendorList.loading || partOptionList.loading;
  const otherRefDataError =
    vendorList.error || partOptionList.error
      ? "Failed to load form reference data. Some features may be unavailable."
      : null;
  const refDataLoading = otherRefDataLoading || vehiclesLoading;
  const refDataError =
    otherRefDataError ??
    (vehiclesFailed
      ? "Failed to load form reference data. Some features may be unavailable."
      : null);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [statusFilter, setStatusFilter] = useState<WarrantyStatusFilter>("all");
  const [showAddPart, setShowAddPart] = useState(false);

  const [editItem, setEditItem] = useState<WarrantyItem | null>(null);
  const [deleteItem, setDeleteItem] = useState<WarrantyItem | null>(null);
  const remove = useChangeData();

  // Drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerFilters, setDrawerFilters] = useState<{
    status: WarrantyStatusFilter;
  }>({ status: "all" });

  const [pageSize, setPageSize] = useState(20);
  const isMobile = useIsMobile();

  // Debounce search
  useEffect(() => {
    if (search === debouncedSearch) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [search, debouncedSearch]);

  const params = new URLSearchParams({ page: page.toString(), pageSize: pageSize.toString() });
  if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());
  if (statusFilter !== "all") params.set("status", statusFilter);
  const list = useLoadData<{ data: WarrantyItem[]; total: number }>(`/api/warranty?${params}`, {
    fallbackError: "Failed to load warranty records.",
    // All / Ending soon / Expired: another one shows loading rows, not the old ones.
    group: statusFilter,
  });
  const items = list.data?.data ?? [];
  const total = list.data?.total ?? 0;
  const { loading, reload: fetchData } = list;
  // A server fault reads as "try again" rather than its technical message.
  const fetchError =
    list.error && list.error.toLowerCase().includes("internal server")
      ? "Failed to load warranty records. Please try again."
      : list.error;

  // ─── Drawer handlers ───
  const openDrawer = () => {
    setDrawerFilters({ status: statusFilter });
    setDrawerOpen(true);
  };

  const applyDrawerFilters = () => {
    setStatusFilter(drawerFilters.status);
    setPage(1);
    setDrawerOpen(false);
  };

  const clearAllFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setPage(1);
    setDrawerFilters({ status: "all" });
    setDrawerOpen(false);
  };

  const activeFilterCount = [statusFilter !== "all" ? statusFilter : ""].filter(
    Boolean,
  ).length;

  const handleDelete = async () => {
    if (!deleteItem) return;
    const result = await remove.send(`/api/warranty?id=${deleteItem.id}`, {
      method: "DELETE",
      fallbackError: "Failed to delete part",
    });
    if (!result.ok) return;
    toast({ title: "Part deleted", tone: "success" });
    setDeleteItem(null);
    // The last row on a later page: step back a page instead of showing it empty.
    if (items.length === 1 && page > 1) {
      setPage(page - 1);
    } else {
      fetchData();
    }
  };

  const addPartBtn = (
    <StyledButton2
      data-testid="warranty-add-btn"
      onClick={() => setShowAddPart(true)}
      disabled={refDataLoading || !!refDataError}
      $refDataError={Boolean(refDataError)}
      icon={<PlusIcon size={16} />}
    >
      Add Part
    </StyledButton2>
  );

  return (
    <Stack>
      <PageHeader title={isMobile ? "Warranty" : "Warranty Tracking"} />
      <FloatingActionButton
        label={isMobile ? "Add" : "Add Part"}
        testId="warranty-add-btn-fab"
        onClick={() => setShowAddPart(true)}
        disabled={refDataLoading || !!refDataError}
        disabledReason={refDataError ?? undefined}
      />

      {/* Search bar */}
      <Row3>
        <PhoneSearch label="Search parts" active={search !== ""} onCancel={() => setSearch("")}>
          <StyledBox4>
            <StyledInput
              data-testid="warranty-search-input"
              placeholder={isMobile ? "Search part" : "Search by part name..."}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              icon={<SearchIcon size={16} />}
              clearable
              clearLabel="Clear search"
            />
          </StyledBox4>
        </PhoneSearch>
        {/* Phones: an icon-only Filters button; the labelled actions after it
            are desktop only, and adding is the floating button. */}
        {!isMobile && <StyledButton
          variant="outline"
          onClick={openDrawer}
          aria-label="Filters"
          icon={<SlidersHorizontalIcon size={18} />}
        >
          {activeFilterCount > 0 && (
            <Row4>{activeFilterCount}</Row4>
          )}
        </StyledButton>}
        <SearchRowActions>
          <FilterButton onClick={openDrawer} count={activeFilterCount} />
          {activeFilterCount > 0 && (
            <Button variant="ghost" size="sm" onClick={clearAllFilters}>
              Clear all
            </Button>
          )}
          <Text2>
            {refDataError ? (
              <Tooltip content={refDataError}>
                <StyledText2>
                  {addPartBtn}
                </StyledText2>
              </Tooltip>
            ) : (
              addPartBtn
            )}
          </Text2>
        </SearchRowActions>
      </Row3>

      {isMobile && (
        <FilterChips
          label="Show"
          testIdPrefix="warranty-status"
          value={statusFilter}
          onChange={(key) => {
            setStatusFilter(key);
            setPage(1);
          }}
          items={[
            { key: "all", label: "All" },
            { key: "active", label: "Active" },
            { key: "expiring_soon", label: "Ends soon" },
            { key: "expired", label: "Expired" },
          ]}
        />
      )}


      {fetchError && items.length > 0 && (
        <Alert
          tone="danger"
          size="sm"
          action={
            <Button variant="outline" size="sm" onClick={() => fetchData()}>
              Try again
            </Button>
          }
        >
          {fetchError}
        </Alert>
      )}

      {/* Content — Table on desktop, Cards on mobile */}
      {/* ListTable renders cards below md */}
        <StyledBox>
          <ListTable caption="Warranty claims"
            columns={columns}
            data={items}
            rowKey={(r) => r.id}
            loading={loading}
            mobileCard={(r) => <WarrantyPhoneRow item={r} today={todayInIndia()} />}
            emptyMessage="No warranty records found"
            emptyNode={
              fetchError ? (
                <ErrorState title="Error" description={fetchError} onRetry={() => fetchData()} />
              ) : (
                <EmptyState
                  icon={PackageIcon}
                  title="No Warranty Records"
                  description="No warranty records found for the selected filters."
                  actionLabel="Add Warranty Part"
                  onAction={() => setShowAddPart(true)}
                />
              )
            }
            striped
            stickyHeader
            rowActions={[
              {
                key: "edit",
                label: "Edit part",
                icon: <PencilIcon size={14} />,
                disabled: () => !!refDataError,
                disabledTooltip: refDataError || undefined,
                onClick: (row) => setEditItem(row),
                testId: (row) => `warranty-edit-btn-${row.id}`,
              },
              {
                key: "delete",
                label: "Delete part",
                icon: <Trash2Icon size={14} />,
                variant: "danger",
                onClick: (row) => setDeleteItem(row),
                testId: (row) => `warranty-delete-btn-${row.id}`,
              },
            ]}
          />
        </StyledBox>

      {total > 0 && (
        <Pagination
          page={page}
          totalCount={total}
          pageSize={pageSize}
          loading={loading}
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setPage(1);
          }}
        />
      )}

      {/* Filter Drawer */}
      <FilterDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onApply={applyDrawerFilters}
        onClear={clearAllFilters}
      >
        <Stack2>
          <StyledLabel>Status</StyledLabel>
          <Select
            value={drawerFilters.status}
            onValueChange={(v) =>
              setDrawerFilters({
                ...drawerFilters,
                status: v as WarrantyStatusFilter,
              })
            }
          >
            <StyledSelectTrigger>
              <SelectValue placeholder="All Statuses" />
            </StyledSelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Stack2>
      </FilterDrawer>

      {/* Add Part Modal */}
      <PartModal
        isOpen={showAddPart}
        mode="add"
        onClose={() => setShowAddPart(false)}
        onSuccess={() => {
          fetchData();
        }}
        vehicles={vehicles}
        vendors={vendors}
        partOptions={partOptions}
      />

      {/* Edit Part Modal */}
      {editItem && (
        <PartModal
          isOpen={true}
          mode="edit"
          initialData={editItem}
          onClose={() => setEditItem(null)}
          onSuccess={() => {
            fetchData();
            setEditItem(null);
          }}
          vehicles={vehicles}
          vendors={vendors}
          partOptions={partOptions}
        />
      )}

      {/* Delete Confirm Modal */}
      <ConfirmModal
        isOpen={!!deleteItem}
        title="Delete Part"
        description={`Are you sure you want to delete ${deleteItem?.part_name}? This action cannot be undone.`}
        confirmText={remove.loading ? "Deleting..." : "Delete"}
        cancelText="Cancel"
        onConfirm={handleDelete}
        onClose={() => {
          setDeleteItem(null);
          remove.clearError();
        }}
        isLoading={remove.loading}
        error={remove.error}
        phone={
          deleteItem && {
            ...deleteWords("part", {
              name: deleteItem.part_name,
              lines: [deleteItem.vehicles?.vehicle_number ? spacedPlate(deleteItem.vehicles.vehicle_number) : null, deleteItem.vendors?.name, coverLine(deleteItem, todayInIndia())],
              text: `The part and its warranty are removed.${deleteItem.repair_record_id ? " The repair it was bought for stays." : ""}`,
            }),
            icon: <PackageIcon size={20} />,
            tone: deleteItem.warranty_status === "expired" ? "danger" : deleteItem.warranty_status === "expiring_soon" ? "warning" : "success",
          }
        }
      />
    </Stack>
  );
}
