"use client";

import { TruncatedText } from "@ui/components/truncatedText";
import { useOptionalToast } from "@ui/components/toast";
import { FilterButton } from "@ui/patterns/filterButton";
import React, { useState, useEffect, useCallback } from "react";
import { useLatestOnly } from "@/hooks/useLatestOnly";
import { callApi } from "@/lib/callApi";
import { useChangeData } from "@/hooks/useChangeData";
import {
  PencilIcon,
  Trash2Icon,
  TruckIcon,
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
import { useVehicleEmptyMessage, useVehicles } from "@/hooks/useVehicles";
import { lazyModal } from "@/lib/lazyModal";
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
import { vehicleLabel, vehicleKeywords } from "@/lib/vehicleLabel";
import { Box2, Box3, Box4, Box5, Row, Stack, StyledBadge, StyledButton, StyledDatePicker, StyledSelectTrigger, Text2, Text3, Text4, Stack2, Stack3, StyledLabel, StyledText, StyledText2, Grid, StyledText3, StyledText5 } from "./externalTripsPage.styled";
import { todayInIndia } from "@/lib/dateOnly";

// Lazy-loaded: only needed once a user opens one of these modals, so they
// shouldn't bloat the initial page chunk that has to load before anything
// (including the skeleton) can paint.
const CompletedTripModal = lazyModal(() => import("../completedTripModal").then((m) => m.CompletedTripModal));
const ConfirmModal = lazyModal(() => import("@ui/patterns/confirmModal").then((m) => m.ConfirmModal));

export function ExternalTripsPage() {
  const vehicleEmptyMessage = useVehicleEmptyMessage();
  const { toast } = useOptionalToast();
  const { userRole, loading: authLoading } = useAuth();
  const canEdit = canEditRole(userRole);
  // Edit/delete are admin-tier only (staff can add but not modify existing records).
  const canManage = isAdminRole(userRole);

  const [trips, setTrips] = useState<ExternalTripWithDetails[]>([]);
  const { vehicles } = useVehicles();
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
  const remove = useChangeData();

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
  const startRequest = useLatestOnly();
  // Sets state only once the answer is in, so the first load can run from an effect.
  const loadTrips = useCallback(
    (
      f: ExternalTripFilters,
      opts: { includeSummary?: boolean } = {}
    ) => {
      const { includeSummary = true } = opts;
      const isLatest = startRequest();
      return callApi<{ data: ExternalTripWithDetails[]; total: number; summary?: ExternalTripSummary }>(buildApiUrl(f, includeSummary), { fallbackError: "Failed to fetch trips" }).then((result) => {
        if (!isLatest()) return;
        if (result.ok) {
          setTrips(result.data.data || []);
          setTotalRecords(result.data.total ?? 0);
          if (result.data.summary) {
            setSummary(result.data.summary);
          }
          setFilters(f);
        } else {
          setError(result.error);
          setTrips([]);
          setTotalRecords(0);
        }
        setFetching(false);
      });
    },
    [buildApiUrl, startRequest]
  );

  const fetchTrips = useCallback(
    (f: ExternalTripFilters, opts?: { includeSummary?: boolean }) => {
      setFetching(true);
      setError(null);
      return loadTrips(f, opts);
    },
    [loadTrips]
  );

  useEffect(() => {
    if (!authLoading) {
      void loadTrips(filters);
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
    const result = await remove.send(`/api/external-trips?id=${deleteTarget.id}`, { method: "DELETE", fallbackError: "Failed to delete" });
    if (!result.ok) return;
    toast({ title: "Trip deleted", tone: "success" });
    await fetchTrips(filters);
    setDeleteTarget(null);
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
          <Text3><TruncatedText text={route || "—"} maxWidth="16rem" /></Text3>
        );
      },
    },
    {
      key: "driver",
      header: "Driver",
      cell: (trip) => (
        <Text4>
          <TruncatedText text={trip.drivers?.name || "—"} maxWidth="14rem" />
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
      label: "Edit trip",
      icon: <PencilIcon size={14} />,
      hidden: () => !canManage,
      onClick: handleEdit,
      testId: (trip) => `external-trips-edit-btn-${trip.id}`,
    },
    {
      key: "delete",
      label: "Delete trip",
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
            <FilterButton onClick={openDrawer} count={activeFilterCount} />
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
        onClear={clearAllFilters}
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
            getOptionKeywords={vehicleKeywords}
            placeholder="Search vehicle..."
            emptyMessage={vehicleEmptyMessage}
          />
        </Stack3>

        {/* From Date */}
        <Stack3>
          <StyledLabel htmlFor="trip-filter-from-date">From Date</StyledLabel>
          <StyledDatePicker
            id="trip-filter-from-date"
            today={todayInIndia()}
            clearable
            value={drawerFilters.fromDate || null}
            onValueChange={(v) => setDrawerFilters((p) => ({ ...p, fromDate: v ?? "" }))}
          />
        </Stack3>

        {/* To Date */}
        <Stack3>
          <StyledLabel htmlFor="trip-filter-to-date">To Date</StyledLabel>
          <StyledDatePicker
            id="trip-filter-to-date"
            today={todayInIndia()}
            clearable
            value={drawerFilters.toDate || null}
            onValueChange={(v) => setDrawerFilters((p) => ({ ...p, toDate: v ?? "" }))}
          />
        </Stack3>
      </FilterDrawer>

      {/* ── Modals ── */}
      {showModal && !editRecord && (
        <CompletedTripModal
          mode="create"
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          onSuccess={handleSuccess}
          vehicles={vehicles}
        />
      )}
      {showModal && editRecord && (
        <CompletedTripModal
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
          remove.clearError();
        }}
        onConfirm={handleDelete}
        title="Delete Trip"
        description={`Are you sure you want to delete this trip for ${deleteTarget?.vehicles?.vehicle_number || "this vehicle"}? This action cannot be undone.`}
        confirmText="Delete"
        isLoading={remove.loading}
        error={remove.error}
      />
    </Box2>
  );
}
