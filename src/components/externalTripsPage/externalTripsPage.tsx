"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  PencilIcon,
  Trash2Icon,
  TruckIcon,
  SlidersHorizontalIcon,
} from "@ui/icons";
import { useAuth } from "@/context/AuthContext";
import { canEdit as canEditRole, isAdmin as isAdminRole } from "@/lib/routePermissions";
import {
  TRIP_TYPE_LABELS,
  getDefaultExternalTripFilters,
} from "./externalTripsPage.types";
import type {
  TripType,
  ExternalTripWithDetails,
  ExternalTripFilters,
  ExternalTripSummary,
} from "./externalTripsPage.types";
import type { Vehicle } from "@/components/vehiclesPage/vehiclesPage.types";
import dynamic from "next/dynamic";
import { PageHeader } from "@ui/patterns/pageHeader";
import { Select, SelectContent, SelectItem, SelectValue } from "@ui/components/select";
import { Combobox } from "@ui/components/combobox";
import { FilterDrawer } from "@ui/patterns/filterDrawer";
import { PageSkeleton } from "@ui/patterns/pageSkeleton";
import { ErrorState } from "@ui/patterns/errorState";
import { EmptyState } from "@ui/patterns/emptyState";
import { Pagination } from "@ui/components/pagination";
import { ListTable } from "@ui/patterns/enterpriseTable";
import type { ColumnDef, RowAction } from "@ui/patterns/dataTable";
import { vehicleLabel } from "@/lib/vehicleLabel";
import { Box2, Box3, Box4, Box5, Row, Stack, StyledBadge, StyledButton, StyledButton2, StyledInput, StyledSelectTrigger, Text2, Text3, Text4, Row2, Stack2, Stack3, StyledLabel, StyledText, StyledText2, Grid, StyledText3, StyledText5 } from "./externalTripsPage.styled";

// Lazy-loaded: only needed once a user opens one of these modals, so they
// shouldn't bloat the initial page chunk that has to load before anything
// (including the skeleton) can paint.
const ExternalTripsModal = dynamic(
  () => import("../externalTripsModal").then((m) => m.ExternalTripsModal),
  { ssr: false },
);
const ConfirmModal = dynamic(
  () => import("@ui/patterns/confirmModal").then((m) => m.ConfirmModal),
  { ssr: false },
);

export function ExternalTripsPage() {
  const { userRole, loading: authLoading } = useAuth();
  const canEdit = canEditRole(userRole);
  // Edit/delete are admin-tier only (staff can add but not modify existing records).
  const canManage = isAdminRole(userRole);

  const [trips, setTrips] = useState<ExternalTripWithDetails[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [filters, setFilters] = useState<ExternalTripFilters>(
    getDefaultExternalTripFilters,
  );
  const [summary, setSummary] = useState<ExternalTripSummary>({
    totalCost: 0,
    totalReceived: 0,
    totalProfit: 0,
    count: 0,
  });
  const [totalRecords, setTotalRecords] = useState(0);

  // Drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerFilters, setDrawerFilters] = useState<ExternalTripFilters>(
    getDefaultExternalTripFilters,
  );

  const [showModal, setShowModal] = useState(false);
  const [editRecord, setEditRecord] = useState<ExternalTripWithDetails | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] =
    useState<ExternalTripWithDetails | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // ─── API URL builder ───
  const buildApiUrl = useCallback(
    (f: ExternalTripFilters, includeSummary = true) => {
      const p = new URLSearchParams();
      if (f.fromDate) p.set("from_date", f.fromDate);
      if (f.toDate) p.set("to_date", f.toDate);
      if (f.vehicleId) p.set("vehicle_id", f.vehicleId);
      if (f.tripType !== "all") p.set("trip_type", f.tripType);
      p.set("page", String(f.page));
      p.set("page_size", String(f.pageSize));
      if (!includeSummary) p.set("include_summary", "false");
      return `/api/external-trips?${p.toString()}`;
    },
    []
  );

  // ─── Fetch trips ───
  const fetchTrips = useCallback(
    async (
      f: ExternalTripFilters,
      opts: { includeSummary?: boolean } = {}
    ) => {
      const { includeSummary = true } = opts;
      try {
        setFetching(true);
        setError(null);
        const res = await fetch(buildApiUrl(f, includeSummary));
        if (!res.ok) throw new Error("Failed to fetch trips");
        const json = await res.json();
        const result = json.data ?? {};
        setTrips(result.data || []);
        setTotalRecords(result.total ?? 0);
        if (result.summary) {
          setSummary(result.summary);
        }
        setFilters(f);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Network error");
        setTrips([]);
        setTotalRecords(0);
      } finally {
        setFetching(false);
      }
    },
    [buildApiUrl]
  );

  const fetchVehicles = useCallback(async () => {
    try {
      const res = await fetch("/api/vehicles");
      if (res.ok) {
        const json = await res.json();
        setVehicles(json.data?.data ?? []);
      }
    } catch {
      /* non-fatal */
    }
  }, []);

  useEffect(() => {
    if (!authLoading) {
      fetchTrips(filters);
      fetchVehicles();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading]);

  // ─── Drawer helpers ───
  const openDrawer = () => {
    setDrawerFilters({ ...filters });
    setDrawerOpen(true);
  };

  const applyDrawerFilters = () => {
    const next: ExternalTripFilters = {
      ...drawerFilters,
      page: 1,
    };
    fetchTrips(next);
    setDrawerOpen(false);
  };

  const clearAllFilters = () => {
    const defaults = getDefaultExternalTripFilters();
    setDrawerFilters(defaults);
    fetchTrips(defaults);
    setDrawerOpen(false);
  };

  const handlePageChange = (page: number) => {
    const next = { ...filters, page };
    fetchTrips(next, { includeSummary: false });
  };

  const handlePageSizeChange = (size: number) => {
    const next = { ...filters, pageSize: size, page: 1 };
    fetchTrips(next);
  };

  const handleSuccess = async () => {
    await fetchTrips(filters);
  };
  const handleEdit = (d: ExternalTripWithDetails) => {
    setEditRecord(d);
    setShowModal(true);
  };
  const handleAddNew = () => {
    setEditRecord(null);
    setShowModal(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    setDeleteError(null);
    try {
      const res = await fetch(`/api/external-trips?id=${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const d = await res.json();
        setDeleteError(d.error || "Failed to delete");
      } else {
        await fetchTrips(filters);
        setDeleteTarget(null);
      }
    } catch {
      setDeleteError("Network error");
    } finally {
      setDeleteLoading(false);
    }
  };

  const displayData = trips;

  const activeFilterCount = [
    filters.fromDate,
    filters.toDate,
    filters.vehicleId,
    filters.tripType !== "all" ? filters.tripType : "",
  ].filter(Boolean).length;

  const hasActiveFilters = activeFilterCount > 0;

  const fmtCurrency = (v: number) => `₹${Number(v).toLocaleString("en-IN")}`;

  // DataTable columns definition
  const columns: ColumnDef<ExternalTripWithDetails>[] = [
    {
      key: "vehicle",
      header: "Vehicle",
      cell: (trip) => (
        <Text2>
          {trip.vehicles?.vehicle_number || "—"}
        </Text2>
      ),
    },
    {
      key: "trip_type",
      header: "Trip Type",
      mobile: "trailing",
      cell: (trip) => (
        <StyledBadge
          variant={trip.trip_type === "company_oncall" ? "info-subtle" : "secondary"}
        >
          {TRIP_TYPE_LABELS[trip.trip_type]}
        </StyledBadge>
      ),
    },
    {
      key: "route",
      header: "Route",
      cell: (trip) => {
        const route = [trip.from_location, trip.to_location]
          .filter(Boolean)
          .join(" → ");
        return (
          <Text3 title={route}>
            {route || "—"}
          </Text3>
        );
      },
    },
    {
      key: "driver",
      header: "Driver",
      cell: (trip) => (
        <Text4>
          {trip.drivers?.name || "—"}
        </Text4>
      ),
    },
    {
      key: "start_date",
      header: "Start Date",
      cell: (trip) => (
        <Text4>
          {trip.start_date || "—"}
        </Text4>
      ),
    },
    {
      key: "total_cost",
      header: "Cost",
      align: "right",
      cell: (trip) => (
        <Text2>
          {fmtCurrency(trip.total_cost)}
        </Text2>
      ),
    },
    {
      key: "amount_received",
      header: "Received",
      align: "right",
      cell: (trip) => (
        <Text2>
          {fmtCurrency(trip.amount_received || 0)}
        </Text2>
      ),
    },
    {
      key: "profit",
      header: "Profit",
      align: "right",
      cell: (trip) => {
        const profit = (trip.amount_received || 0) - (trip.total_cost || 0);
        return (
          <StyledText5 $profitInline={Boolean((profit) > 0)} $profitInline2={Boolean(!((profit) > 0) && ((profit) < 0))}>
            {profit >= 0 ? "+" : ""}
            {fmtCurrency(profit)}
          </StyledText5>
        );
      },
    },
  ];

  const rowActions: RowAction<ExternalTripWithDetails>[] = [
    {
      key: "edit",
      label: "Edit",
      icon: <PencilIcon size={14} />,
      hidden: () => !canManage,
      onClick: handleEdit,
      testId: (trip) => `external-trips-edit-btn-${trip.id}`,
    },
    {
      key: "delete",
      label: "Delete",
      icon: <Trash2Icon size={14} />,
      variant: "danger",
      hidden: () => !canManage,
      onClick: (trip) => setDeleteTarget(trip),
      testId: (trip) => `external-trips-delete-btn-${trip.id}`,
    },
  ];

  if (authLoading) return <PageSkeleton variant="admin" />;
  if (error && trips.length === 0)
    return (
      <ErrorState
        title="Error"
        description={error}
        onRetry={() => fetchTrips(filters)}
      />
    );

  return (
    <Box2>
      <PageHeader
        title="External Trips"
        description="Track every vehicle trip, expenses, and revenue"
        primaryAction={
          canEdit
            ? { label: "New Trip", testId: "external-trips-add-btn", onClick: handleAddNew }
            : undefined
        }
      />

      <Stack className="ss-panel">

        {/* ── Summary Strip ── */}
        {summary.count > 0 && (
          <Box3>
            <Grid
              className="ss-stat-strip"
              $fetching={Boolean(fetching)}
            >
              <Stack2>
                <StyledText>Trips</StyledText>
                <StyledText2>{summary.count}</StyledText2>
              </Stack2>
              <Stack2>
                <StyledText>Total Cost</StyledText>
                <StyledText2>
                  {fmtCurrency(summary.totalCost)}
                </StyledText2>
              </Stack2>
              <Stack2>
                <StyledText>Total Received</StyledText>
                <StyledText2>
                  {fmtCurrency(summary.totalReceived)}
                </StyledText2>
              </Stack2>
              <Stack2>
                <StyledText>Profit</StyledText>
                <StyledText3
                  $summaryTotalProfit={Boolean((summary.totalProfit) > 0)}
                  $summaryTotalProfit2={Boolean(!((summary.totalProfit) > 0) && ((summary.totalProfit) < 0))}
                >
                  {summary.totalProfit >= 0 ? "+" : ""}
                  {fmtCurrency(summary.totalProfit)}
                </StyledText3>
              </Stack2>
            </Grid>
          </Box3>
        )}

        {/* ── Content ── */}
        <Box4>
          {/* Filter Button — right-aligned above table */}
          <Row>
            {hasActiveFilters && (
              <StyledButton
                variant="ghost"
                size="sm"
                onClick={clearAllFilters}
              >
                Clear all
              </StyledButton>
            )}
            <StyledButton2 variant="outline" onClick={openDrawer}>
              <SlidersHorizontalIcon size={16} />
              Filters
              {activeFilterCount > 0 && (
                <Row2>
                  {activeFilterCount}
                </Row2>
              )}
            </StyledButton2>
          </Row>

          {error ? (
            <ErrorState
              title="Couldn't load trips"
              description={error}
              onRetry={() => fetchTrips(filters)}
            />
          ) : !fetching && displayData.length === 0 ? (
            <EmptyState
              title="No trips found"
              description={
                hasActiveFilters
                  ? "Try adjusting your filters."
                  : "Get started by recording your first trip."
              }
              actionLabel={
                hasActiveFilters
                  ? "Clear Filters"
                  : "New Trip"
              }
              onAction={
                hasActiveFilters
                  ? clearAllFilters
                  : handleAddNew
              }
              icon={TruckIcon}
            />
          ) : (
            <>
              {/* Table — ListTable renders it as cards below md */}
              <ListTable caption="External trips"
                columns={columns}
                data={displayData}
                rowKey={(t) => String(t.id)}
                loading={fetching}
                showActions={canManage}
                rowActions={rowActions}
              />
            

            </>
          )}

          {totalRecords > 0 && (
            <Box5>
              <Pagination
                page={filters.page}
                totalCount={totalRecords}
                pageSize={filters.pageSize}
                loading={fetching}
                onPageChange={handlePageChange}
                onPageSizeChange={handlePageSizeChange}
              />
            </Box5>
          )}
        </Box4>
      </Stack>

      {/* ── Filter Drawer ── */}
      <FilterDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onApply={applyDrawerFilters}
      >
        {/* Trip Type — Radix Select */}
        <Stack3>
          <StyledLabel>Trip Type</StyledLabel>
          <Select
            value={drawerFilters.tripType}
            onValueChange={(v) =>
              setDrawerFilters((p) => ({
                ...p,
                tripType: v as TripType | "all",
              }))
            }
          >
            <StyledSelectTrigger>
              <SelectValue placeholder="All Trip Types" />
            </StyledSelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Trip Types</SelectItem>
              {(
                Object.entries(TRIP_TYPE_LABELS) as [TripType, string][]
              ).map(([k, l]) => (
                <SelectItem key={k} value={k}>
                  {l}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Stack3>

        {/* Vehicle — Combobox */}
        <Stack3>
          <StyledLabel>Vehicle</StyledLabel>
          <Combobox
            options={vehicles}
            value={drawerFilters.vehicleId}
            onValueChange={(vehicleId) =>
              setDrawerFilters((p) => ({
                ...p,
                vehicleId,
              }))
            }
            getOptionValue={(v) => v.id.toString()}
            getOptionLabel={(v) =>
              vehicleLabel(v)
            }
            getOptionKeywords={(v) => [
              v.vehicle_number,
              v.company,
              v.model,
            ]}
            placeholder="Search vehicle..."
            emptyMessage="No vehicles found."
          />
        </Stack3>

        {/* From Date */}
        <Stack3>
          <StyledLabel>From Date</StyledLabel>
          <StyledInput
            type="date"
            value={drawerFilters.fromDate}
            onChange={(e) =>
              setDrawerFilters((p) => ({
                ...p,
                fromDate: e.target.value,
              }))
            }
          />
        </Stack3>

        {/* To Date */}
        <Stack3>
          <StyledLabel>To Date</StyledLabel>
          <StyledInput
            type="date"
            value={drawerFilters.toDate}
            onChange={(e) =>
              setDrawerFilters((p) => ({
                ...p,
                toDate: e.target.value,
              }))
            }
          />
        </Stack3>
      </FilterDrawer>

      {/* ── Modals ── */}
      {showModal && !editRecord && (
        <ExternalTripsModal
          mode="create"
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          onSuccess={handleSuccess}
          vehicles={vehicles}
        />
      )}
      {showModal && editRecord && (
        <ExternalTripsModal
          mode="edit"
          record={editRecord}
          isOpen={showModal}
          onClose={() => {
            setShowModal(false);
            setEditRecord(null);
          }}
          onSuccess={handleSuccess}
          vehicles={vehicles}
        />
      )}
      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => {
          setDeleteTarget(null);
          setDeleteError(null);
        }}
        onConfirm={handleDelete}
        title="Delete Trip"
        description={`Are you sure you want to delete this trip for ${deleteTarget?.vehicles?.vehicle_number || "this vehicle"}? This action cannot be undone.`}
        confirmText="Delete"
        isLoading={deleteLoading}
        error={deleteError}
      />
    </Box2>
  );
}
