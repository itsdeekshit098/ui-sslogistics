"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import dynamic from "next/dynamic";
import { Button } from "@ui/components/button";
import { Select, SelectContent, SelectItem, SelectValue } from "@ui/components/select";
import { PackageIcon, SlidersHorizontalIcon, PencilIcon, Trash2Icon } from "@ui/icons";
import { Pagination } from "@ui/components/pagination";
import { ListTable } from "@ui/patterns/enterpriseTable";
import type { ColumnDef } from "@ui/patterns/dataTable";
import { FilterDrawer } from "@ui/patterns/filterDrawer";
import { Tooltip } from "@ui/components/tooltip";
import { FloatingActionButton } from "@ui/components/floatingActionButton";
import { ErrorState } from "@ui/patterns/errorState";
import { EmptyState } from "@ui/patterns/emptyState";
import type { WarrantyItem, WarrantyStatusFilter } from "./warrantyPage.types";
import type { Vendor } from "@/components/partModal";
import { useVehicles } from "@/hooks/useVehicles";
import { StyledButton, StyledSelectTrigger, Text2, Row, Row2, Row3, Row4, Stack, Stack2, StyledBox, StyledBox4, StyledButton2, StyledHeading2, StyledInput, StyledLabel, StyledPackageIcon, StyledPlusIcon, StyledSearchIcon, StyledSlidersHorizontalIcon, StyledText, StyledText2 } from "./warrantyPage.styled";

// Lazy-loaded: only needed once a user opens one of these modals, so they
// shouldn't bloat the initial page chunk that has to load before anything
// (including the skeleton) can paint.
const PartModal = dynamic(
  () => import("@/components/partModal").then((m) => m.PartModal),
  { ssr: false },
);
const ConfirmModal = dynamic(
  () => import("@ui/patterns/confirmModal").then((m) => m.ConfirmModal),
  { ssr: false },
);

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
    cell: (row) => row.part_name,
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
      return makeModel
        ? `${row.vehicles.vehicle_number} — ${makeModel}`
        : row.vehicles.vehicle_number;
    },
  },
  {
    key: "vendor",
    header: "Vendor",
    cell: (row) => row.vendors?.name ?? "—",
  },
  {
    key: "cost",
    header: "Cost (₹)",
    align: "right" as const,
    cell: (row) => `₹${row.cost.toLocaleString()}`,
  },
  {
    key: "purchase_date",
    header: "Purchase Date",
    sortable: true,
    cell: (row) => row.purchase_date,
  },
  {
    key: "warranty_expiry",
    header: "Expiry Date",
    sortable: true,
    cell: (row) => row.warranty_expiry,
  },
  {
    key: "warranty_duration",
    header: "Warranty",
    cell: (row) => `${row.warranty_duration} ${row.warranty_duration_unit}`,
  },
  {
    key: "notes",
    header: "Notes",
    cell: (row) =>
      row.notes ? (
        <Tooltip content={row.notes}>
          <StyledText>{row.notes}</StyledText>
        </Tooltip>
      ) : (
        "—"
      ),
  },
  {
    key: "warranty_status",
    header: "Status",
    mobile: "trailing",
    cell: (row) => <StatusBadge status={row.warranty_status} />,
  },
];

export function WarrantyPage() {
  const [items, setItems] = useState<WarrantyItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Reference data state
  const { vehicles, loading: vehiclesLoading, error: vehiclesFailed } = useVehicles();
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [partOptions, setPartOptions] = useState<
    { id: number; name: string }[]
  >([]);
  const [otherRefDataLoading, setRefDataLoading] = useState(true);
  const [otherRefDataError, setRefDataError] = useState<string | null>(null);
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
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerFilters, setDrawerFilters] = useState<{
    status: WarrantyStatusFilter;
  }>({ status: "all" });

  const [pageSize, setPageSize] = useState(20);

  // Fetch reference data once on mount
  useEffect(() => {
    const fetchRefData = async () => {
      try {
        const [venRes, partRes] = await Promise.all([
          fetch("/api/vendors?pageSize=100")
            .then((r) => r.json())
            .catch(() => null),
          fetch("/api/part-options?limit=100")
            .then((r) => r.json())
            .catch(() => null),
        ]);
        
        const hadError = !venRes?.success || !partRes?.success;
        
        if (venRes?.success) setVendors(venRes.data.data ?? []);
        if (partRes?.success) setPartOptions(partRes.data.data ?? []);
        
        if (hadError) {
          setRefDataError(
            "Failed to load form reference data. Some features may be unavailable.",
          );
        }
      } catch {
        setRefDataError(
          "Failed to load form reference data. Some features may be unavailable.",
        );
      } finally {
        setRefDataLoading(false);
      }
    };
    fetchRefData();
  }, []);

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

  const fetchData = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        pageSize: pageSize.toString(),
      });
      if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());
      if (statusFilter !== "all") params.set("status", statusFilter);

      const res = await fetch(`/api/warranty?${params}`);
      const json = await res.json();
      if (json.success) {
        setItems(json.data.data);
        setTotal(json.data.total);
      } else {
        const errorMsg = json.error || "Failed to load warranty records.";
        setFetchError(
          errorMsg.toLowerCase().includes("internal server")
            ? "Failed to load warranty records. Please try again."
            : errorMsg
        );
      }
    } catch {
      setFetchError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, debouncedSearch, statusFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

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
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const res = await fetch(`/api/warranty?id=${deleteItem.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setDeleteItem(null);
        if (items.length === 1 && page > 1) {
          setPage(page - 1);
        } else {
          fetchData();
        }
      } else {
        const data = await res.json();
        setDeleteError(data.error || "Failed to delete part");
      }
    } catch {
      setDeleteError("Network error. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  const addPartBtn = (
    <StyledButton2
      data-testid="warranty-add-btn"
      onClick={() => setShowAddPart(true)}
      disabled={refDataLoading || !!refDataError}
      $refDataError={Boolean(refDataError)}
    >
      <StyledPlusIcon size={16} />
      Add Part
    </StyledButton2>
  );

  return (
    <Stack>
      {/* Header */}
      <Row2>
        <StyledHeading2 level={1}>
          <StyledPackageIcon
            size={24}
          />
          Warranty Tracking
        </StyledHeading2>
        <Row3>
          <Button variant="outline" onClick={openDrawer}>
            <StyledSlidersHorizontalIcon
              size={16}
            />
            Filters
            {activeFilterCount > 0 && (
              <Row4>{activeFilterCount}</Row4>
            )}
          </Button>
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
        </Row3>
      </Row2>
      <FloatingActionButton
        label="Add Part"
        testId="warranty-add-btn-fab"
        onClick={() => setShowAddPart(true)}
        disabled={refDataLoading || !!refDataError}
        disabledReason={refDataError ?? undefined}
      />

      {/* Search bar */}
      <Row3>
        <StyledBox4>
          <StyledSearchIcon
            size={16}
          />
          <StyledInput
            data-testid="warranty-search-input"
            placeholder="Search by part name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </StyledBox4>
        {/* Phones: the header row (with its Filters button) is hidden, so
            filters sit beside the search like every other list page. */}
        <StyledButton
          variant="outline"
          onClick={openDrawer}
          aria-label="Filters"
        >
          <SlidersHorizontalIcon size={18} />
          {activeFilterCount > 0 && (
            <Row4>{activeFilterCount}</Row4>
          )}
        </StyledButton>
      </Row3>

      {/* Content — Table on desktop, Cards on mobile */}
      {/* ListTable renders cards below md */}
        <StyledBox>
          <ListTable caption="Warranty claims"
            columns={columns}
            data={items}
            rowKey={(r) => r.id}
            loading={loading}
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
                label: "Edit",
                icon: <PencilIcon size={14} />,
                disabled: () => !!refDataError,
                disabledTooltip: refDataError || undefined,
                onClick: (row) => setEditItem(row),
                testId: (row) => `warranty-edit-btn-${row.id}`,
              },
              {
                key: "delete",
                label: "Delete",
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
        onVendorAdded={(v) => setVendors((prev) => [...prev, v])}
        onPartAdded={(p) => setPartOptions((prev) => [...prev, p])}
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
          onVendorAdded={(v) => setVendors((prev) => [...prev, v])}
          onPartAdded={(p) => setPartOptions((prev) => [...prev, p])}
        />
      )}

      {/* Delete Confirm Modal */}
      <ConfirmModal
        isOpen={!!deleteItem}
        title="Delete Part"
        description={`Are you sure you want to delete ${deleteItem?.part_name}? This action cannot be undone.`}
        confirmText={isDeleting ? "Deleting..." : "Delete"}
        cancelText="Cancel"
        onConfirm={handleDelete}
        onClose={() => {
          setDeleteItem(null);
          setDeleteError(null);
        }}
        isLoading={isDeleting}
        error={deleteError}
      />
    </Stack>
  );
}
