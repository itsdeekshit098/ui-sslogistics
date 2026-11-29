"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { PencilIcon, XIcon, CheckCircleIcon, ClockIcon, EyeIcon, EyeOffIcon, SlidersHorizontalIcon } from "@ui/icons";
import { useAuth } from "@/context/AuthContext";
import { canEdit as canEditRole, isAdmin as isAdminRole } from "@/lib/routePermissions";
import {
  TRIP_BOOKING_STATUS_LABELS,
  getDefaultTripBookingFilters,
} from "./tripBookingsPage.types";
import type {
  TripBookingStatus,
  TripBookingWithDetails,
  TripBookingFilters,
  TripBookingSummary,
} from "./tripBookingsPage.types";
import type { Vehicle } from "@/components/vehiclesPage/vehiclesPage.types";
import dynamic from "next/dynamic";
import { PageHeader } from "@ui/patterns/pageHeader";
import { Button } from "@ui/components/button";
import { Select, SelectContent, SelectItem, SelectValue } from "@ui/components/select";
import { FilterDrawer } from "@ui/patterns/filterDrawer";
import { PageSkeleton } from "@ui/patterns/pageSkeleton";
import { ErrorState } from "@ui/patterns/errorState";
import { EmptyState } from "@ui/patterns/emptyState";
import { Pagination } from "@ui/components/pagination";
import { ListTable } from "@ui/patterns/enterpriseTable";
import type { ColumnDef, RowAction } from "@ui/patterns/dataTable";
import { css } from "styled-components";
import { Box } from "@ui/components/box";
import { Box10, Box11, Box2, Box3, Box4, Box5, Box6, Box7, Box8, Box9, Row, Row2, Row3, Stack, StyledButton, StyledButton2, StyledButton3, StyledInput, StyledSearchIcon, StyledSelectTrigger, Text2, Text3, Text4, Text5, Text6, Text7, TripBookingsSearchInput, Row4, Row5, Row6, Stack2, Stack3, StyledCheckCircleIcon, StyledLabel, StyledText, StyledText2, StyledText3, Grid, StyledText4, Row7 } from "./tripBookingsPage.styled";

// Lazy-loaded: only needed once a user opens one of these modals, so they
// shouldn't bloat the initial page chunk that has to load before anything
// (including the skeleton) can paint.
const TripBookingsModal = dynamic(
  () => import("../tripBookingsModal").then((m) => m.TripBookingsModal),
  { ssr: false },
);
const ExternalTripsModal = dynamic(
  () => import("../externalTripsModal").then((m) => m.ExternalTripsModal),
  { ssr: false },
);
const ConfirmModal = dynamic(
  () => import("@ui/patterns/confirmModal").then((m) => m.ConfirmModal),
  { ssr: false },
);

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function isOverdue(booking: TripBookingWithDetails): boolean {
  return booking.status === "confirmed" && booking.start_date < todayStr();
}

function isToday(booking: TripBookingWithDetails): boolean {
  return booking.status === "confirmed" && booking.start_date === todayStr();
}

export function TripBookingsPage() {
  const { userRole, loading: authLoading } = useAuth();
  const canEdit = canEditRole(userRole);
  const canManage = isAdminRole(userRole);
  const searchParams = useSearchParams();

  const [bookings, setBookings] = useState<TripBookingWithDetails[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [filters, setFilters] = useState<TripBookingFilters>(getDefaultTripBookingFilters);
  const [summary, setSummary] = useState<TripBookingSummary>({
    upcomingCount: 0,
    overdueCount: 0,
    completedCount: 0,
    cancelledCount: 0,
    totalCost: 0,
    totalReceived: 0,
    totalProfit: 0,
  });
  const [totalRecords, setTotalRecords] = useState(0);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerFilters, setDrawerFilters] = useState<TripBookingFilters>(
    getDefaultTripBookingFilters,
  );

  const [showModal, setShowModal] = useState(false);
  const [editRecord, setEditRecord] = useState<TripBookingWithDetails | null>(null);
  const [completeTarget, setCompleteTarget] = useState<TripBookingWithDetails | null>(null);
  const [showDirectComplete, setShowDirectComplete] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<TripBookingWithDetails | null>(null);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [showFinancials, setShowFinancials] = useState(false);

  const buildApiUrl = useCallback(
    (f: TripBookingFilters, includeSummary = true) => {
      const p = new URLSearchParams();
      if (f.status !== "all") p.set("status", f.status);
      if (f.onDate) {
        p.set("on_date", f.onDate);
      } else {
        if (f.fromDate) p.set("from_date", f.fromDate);
        if (f.toDate) p.set("to_date", f.toDate);
      }
      if (f.search.trim()) p.set("search", f.search.trim());
      p.set("page", String(f.page));
      p.set("page_size", String(f.pageSize));
      if (includeSummary) p.set("include_summary", "true");
      return `/api/trip-bookings?${p.toString()}`;
    },
    [],
  );

  const fetchBookings = useCallback(
    async (
      f: TripBookingFilters,
      opts: { includeSummary?: boolean } = {},
    ) => {
      const { includeSummary = true } = opts;
      try {
        setFetching(true);
        setError(null);
        const res = await fetch(buildApiUrl(f, includeSummary));
        if (!res.ok) throw new Error("Failed to fetch trip bookings");
        const json = await res.json();
        const result = json.data ?? {};
        setBookings(result.data || []);
        setTotalRecords(result.total ?? 0);
        if (result.summary) {
          setSummary(result.summary);
        }
        setFilters(f);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Network error");
        setBookings([]);
        setTotalRecords(0);
      } finally {
        setFetching(false);
      }
    },
    [buildApiUrl],
  );

  const fetchVehicles = useCallback(async () => {
    try {
      // The Assigned Vehicle typeahead in tripBookingsModal filters this list
      // client-side, so it needs the whole fleet, not just page 1 — /api/vehicles
      // caps pageSize at 100, so page through it until every vehicle is loaded.
      const pageSize = 100;
      let page = 1;
      let all: Vehicle[] = [];
      while (true) {
        const res = await fetch(`/api/vehicles?page=${page}&pageSize=${pageSize}`);
        if (!res.ok) break;
        const json = await res.json();
        const pageData: Vehicle[] = json.data?.data ?? [];
        all = all.concat(pageData);
        const total = json.data?.total ?? all.length;
        if (pageData.length === 0 || all.length >= total) break;
        page += 1;
      }
      setVehicles(all);
    } catch {
      /* non-fatal */
    }
  }, []);

  useEffect(() => {
    if (!authLoading) {
      const bookingIdParam = searchParams.get("booking_id");
      const initial = bookingIdParam
        ? { ...getDefaultTripBookingFilters(), status: "all" as const }
        : getDefaultTripBookingFilters();
      fetchBookings(initial);
      fetchVehicles();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading]);

  const openDrawer = () => {
    setDrawerFilters({ ...filters });
    setDrawerOpen(true);
  };

  const applyDrawerFilters = () => {
    const next: TripBookingFilters = { ...drawerFilters, page: 1 };
    fetchBookings(next);
    setDrawerOpen(false);
  };

  const clearAllFilters = () => {
    const defaults = getDefaultTripBookingFilters();
    setDrawerFilters(defaults);
    fetchBookings(defaults);
    setDrawerOpen(false);
  };

  const handlePageChange = (page: number) => {
    fetchBookings({ ...filters, page }, { includeSummary: false });
  };

  const handlePageSizeChange = (size: number) => {
    fetchBookings({ ...filters, pageSize: size, page: 1 });
  };

  const runSearch = (search: string) => {
    fetchBookings({ ...filters, search, page: 1 });
  };

  const handleSuccess = async () => {
    await fetchBookings(filters);
  };

  const handleEdit = (b: TripBookingWithDetails) => {
    setEditRecord(b);
    setShowModal(true);
  };

  const handleAddNew = () => {
    setEditRecord(null);
    setShowModal(true);
  };

  const handleCancel = async () => {
    if (!cancelTarget) return;
    setCancelLoading(true);
    setCancelError(null);
    try {
      const res = await fetch("/api/trip-bookings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: cancelTarget.id, status: "cancelled" }),
      });
      if (!res.ok) {
        const d = await res.json();
        setCancelError(d.error || "Failed to cancel booking");
      } else {
        await fetchBookings(filters);
        setCancelTarget(null);
      }
    } catch {
      setCancelError("Network error");
    } finally {
      setCancelLoading(false);
    }
  };

  const displayData = bookings;

  const activeFilterCount = [
    filters.status !== "confirmed" ? filters.status : "",
    filters.onDate,
    filters.onDate ? "" : filters.fromDate,
    filters.onDate ? "" : filters.toDate,
    filters.search,
  ].filter(Boolean).length;

  const hasActiveFilters = activeFilterCount > 0;

  const fmtCurrency = (v: number) => `₹${Number(v).toLocaleString("en-IN")}`;
  const financialValue = (value: number) =>
    showFinancials ? fmtCurrency(value) : "•••••";

  const columns: ColumnDef<TripBookingWithDetails>[] = [
    {
      key: "customer",
      header: "Customer",
      cell: (b) => (
        <Box>
          <Box2>{b.customer_name}</Box2>
          {b.customer_phone && (
            <Box3>{b.customer_phone}</Box3>
          )}
        </Box>
      ),
    },
    {
      key: "route",
      header: "Route",
      cell: (b) => {
        const route = [b.from_location, b.to_location].filter(Boolean).join(" → ");
        return (
          <Text2 title={route}>
            {route || "—"}
          </Text2>
        );
      },
    },
    {
      key: "start_date",
      header: "Start Date",
      cell: (b) => (
        <Row>
          <Text3>{b.start_date}</Text3>
          {isOverdue(b) && <Row4>Overdue</Row4>}
          {isToday(b) && <Row5>Today</Row5>}
        </Row>
      ),
    },
    {
      key: "vehicle",
      header: "Vehicle",
      cell: (b) => (
        <Text4>
          {b.vehicles?.vehicle_number ||
            `${b.vehicle_type}${b.seating_capacity ? ` · ${b.seating_capacity} seats` : ""} — not assigned yet`}
        </Text4>
      ),
    },
    {
      key: "driver",
      header: "Driver",
      cell: (b) => (
        <Text4>{b.drivers?.name || "—"}</Text4>
      ),
    },
    {
      key: "amounts",
      header: "Payment / Result",
      align: "right",
      cell: (b) =>
        b.status === "completed" &&
        b.amount_received != null &&
        b.total_cost != null ? (
          <Box4>
            <Box5>Received {financialValue(b.amount_received)}</Box5>
            <Box6 $bTotalCost={Boolean(b.amount_received - b.total_cost >= 0)}>
              Profit {financialValue(b.amount_received - b.total_cost)}
            </Box6>
          </Box4>
        ) : (
          <Text5>
            {b.quoted_amount != null ? financialValue(b.quoted_amount) : "—"} /{" "}
            {financialValue(b.advance_amount || 0)}
          </Text5>
        ),
    },
    {
      key: "status",
      header: "Status",
      mobile: "trailing",
      cell: (b) => (
        <Row7 $statusConfirmed={Boolean((b.status) === "confirmed")} $statusCompleted={Boolean(!((b.status) === "confirmed") && ((b.status) === "completed"))}>{TRIP_BOOKING_STATUS_LABELS[b.status]}</Row7>
      ),
    },
  ];

  const rowActions: RowAction<TripBookingWithDetails>[] = [
    {
      key: "complete",
      label: "Complete",
      icon: <CheckCircleIcon size={14} />,
      hidden: (b) => !canEdit || b.status !== "confirmed",
      onClick: (b) => setCompleteTarget(b),
      testId: (b) => `trip-bookings-complete-btn-${b.id}`,
    },
    {
      key: "edit",
      label: "Edit",
      icon: <PencilIcon size={14} />,
      hidden: (b) => !canManage || b.status !== "confirmed",
      onClick: handleEdit,
      testId: (b) => `trip-bookings-edit-btn-${b.id}`,
    },
    {
      key: "cancel",
      label: "Cancel",
      icon: <XIcon size={14} />,
      variant: "danger",
      hidden: (b) => !canManage || b.status !== "confirmed",
      onClick: (b) => setCancelTarget(b),
      testId: (b) => `trip-bookings-cancel-btn-${b.id}`,
    },
  ];

  if (authLoading) return <PageSkeleton variant="admin" />;
  if (error && bookings.length === 0)
    return (
      <ErrorState
        title="Error"
        description={error}
        onRetry={() => fetchBookings(filters)}
      />
    );

  return (
    <Box7>
      <PageHeader
        title="Trips"
        description="Plan trips, complete them, and review final costs and profit in one place."
        actions={
          canEdit ? (
            <>
              {canManage && (
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => setShowFinancials((visible) => !visible)}
                  title={showFinancials ? "Hide financial values" : "Show financial values"}
                  aria-label={showFinancials ? "Hide financial values" : "Show financial values"}
                >
                  {showFinancials ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
                </Button>
              )}
              <StyledButton variant="outline" onClick={() => setShowDirectComplete(true)}>
                <StyledCheckCircleIcon size={16} /> Record Completed Trip
              </StyledButton>
            </>
          ) : undefined
        }
        primaryAction={
          canEdit
            ? { label: "New Booking", testId: "trip-bookings-add-btn", onClick: handleAddNew }
            : undefined
        }
      />

      <Stack className="ss-panel">
        {/* ── Summary Strip ── */}
        <Box8>
          <Grid
            className="ss-stat-strip"
            $fetching={Boolean(fetching)}
          >
            <Stack2>
              <StyledText>Upcoming</StyledText>
              <StyledText2>{summary.upcomingCount}</StyledText2>
            </Stack2>
            <Stack2>
              <StyledText>Overdue</StyledText>
              <StyledText3>
                {summary.overdueCount}
              </StyledText3>
            </Stack2>
            <Stack2>
              <StyledText>Completed</StyledText>
              <StyledText2>{summary.completedCount}</StyledText2>
            </Stack2>
            <Stack2>
              <StyledText>Cancelled</StyledText>
              <StyledText2>{summary.cancelledCount}</StyledText2>
            </Stack2>
            {showFinancials && (
              <>
                <Stack2>
                  <StyledText>Completed Revenue</StyledText>
                  <StyledText2>{fmtCurrency(summary.totalReceived)}</StyledText2>
                </Stack2>
                <Stack2>
                  <StyledText>Completed Profit</StyledText>
                  <StyledText4 $summaryTotalProfit={Boolean(summary.totalProfit >= 0)}>
                    {fmtCurrency(summary.totalProfit)}
                  </StyledText4>
                </Stack2>
              </>
            )}
          </Grid>
        </Box8>

        {/* ── Content ── */}
        <Box9>
          <Row2>
            <Box10>
              <StyledSearchIcon
                size={16}
              />
              <TripBookingsSearchInput
                data-testid="trip-bookings-search-input"
                placeholder="Search customer name or phone..."
                defaultValue={filters.search}
                onKeyDown={(e) => {
                  if (e.key === "Enter") runSearch((e.target as HTMLInputElement).value);
                }}
                onBlur={(e) => runSearch(e.target.value)}
              />
            </Box10>
            <Row3>
              {hasActiveFilters && (
                <StyledButton2 variant="ghost" size="sm" onClick={clearAllFilters}>
                  Clear all
                </StyledButton2>
              )}
              <StyledButton3
                variant="outline"
                onClick={openDrawer}
                aria-label="Filters"
              >
                <SlidersHorizontalIcon size={16} />
                <Text6>Filters</Text6>
                {activeFilterCount > 0 && (
                  <Row6>{activeFilterCount}</Row6>
                )}
              </StyledButton3>
            </Row3>
          </Row2>

          {error ? (
            <ErrorState
              title="Couldn't load trip bookings"
              description={error}
              onRetry={() => fetchBookings(filters)}
            />
          ) : !fetching && displayData.length === 0 ? (
            <EmptyState
              title="No trip bookings found"
              description={
                hasActiveFilters
                  ? "Try adjusting your filters."
                  : "Record a customer's advance booking so it's not forgotten."
              }
              actionLabel={hasActiveFilters ? "Clear Filters" : "New Booking"}
              onAction={hasActiveFilters ? clearAllFilters : handleAddNew}
              icon={ClockIcon}
            />
          ) : (
            <>
              {/* Table — ListTable renders it as cards below md */}
              <ListTable caption="Trip bookings"
                columns={columns}
                data={displayData}
                rowKey={(b) => String(b.id)}
                loading={fetching}
                showActions={canEdit}
                rowActions={rowActions}
                rowCss={(b) =>
                  isOverdue(b)
                    ? css`background-color: rgba(220, 38, 38, 0.04);`
                    : isToday(b)
                      ? css`background-color: rgba(217, 119, 6, 0.05);`
                      : undefined
                }
              />
            

            </>
          )}

          {totalRecords > 0 && (
            <Box11>
              <Pagination
                page={filters.page}
                totalCount={totalRecords}
                pageSize={filters.pageSize}
                loading={fetching}
                onPageChange={handlePageChange}
                onPageSizeChange={handlePageSizeChange}
              />
            </Box11>
          )}
        </Box9>
      </Stack>

      {/* ── Filter Drawer ── */}
      <FilterDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} onApply={applyDrawerFilters}>
        <Stack3>
          <StyledLabel>Status</StyledLabel>
          <Select
            value={drawerFilters.status}
            onValueChange={(v) =>
              setDrawerFilters((p) => ({ ...p, status: v as TripBookingStatus | "all" }))
            }
          >
            <StyledSelectTrigger>
              <SelectValue placeholder="All Statuses" />
            </StyledSelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              {(Object.entries(TRIP_BOOKING_STATUS_LABELS) as [TripBookingStatus, string][]).map(
                ([k, l]) => (
                  <SelectItem key={k} value={k}>
                    {l}
                  </SelectItem>
                ),
              )}
            </SelectContent>
          </Select>
        </Stack3>

        <Stack3>
          <StyledLabel>On Date</StyledLabel>
          <StyledInput
            type="date"
            value={drawerFilters.onDate}
            onChange={(e) =>
              setDrawerFilters((p) => ({ ...p, onDate: e.target.value }))
            }
          />
          <Text7>
            Shows bookings starting exactly on this date — overrides the range below.
          </Text7>
        </Stack3>

        <Stack3>
          <StyledLabel>From Date</StyledLabel>
          <StyledInput
            type="date"
            value={drawerFilters.fromDate}
            onChange={(e) => setDrawerFilters((p) => ({ ...p, fromDate: e.target.value }))}
            disabled={!!drawerFilters.onDate}
          />
        </Stack3>

        <Stack3>
          <StyledLabel>To Date</StyledLabel>
          <StyledInput
            type="date"
            value={drawerFilters.toDate}
            onChange={(e) => setDrawerFilters((p) => ({ ...p, toDate: e.target.value }))}
            disabled={!!drawerFilters.onDate}
          />
        </Stack3>
      </FilterDrawer>

      {/* ── Modals ── */}
      {showModal && !editRecord && (
        <TripBookingsModal
          mode="create"
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          onSuccess={handleSuccess}
          vehicles={vehicles}
        />
      )}
      {showModal && editRecord && (
        <TripBookingsModal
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

      {completeTarget && (
        <ExternalTripsModal
          mode="create"
          isOpen={!!completeTarget}
          onClose={() => setCompleteTarget(null)}
          onSuccess={handleSuccess}
          vehicles={vehicles}
          bookingId={completeTarget.id}
          prefill={{
            customerName: completeTarget.customer_name,
            customerPhone: completeTarget.customer_phone || undefined,
            fromLocation: completeTarget.from_location,
            toLocation: completeTarget.to_location,
            startDate: completeTarget.start_date,
            endDate: completeTarget.end_date || undefined,
            vehicleId: completeTarget.vehicle_id || undefined,
            driverId: completeTarget.driver_id || undefined,
            quotedAmount: completeTarget.quoted_amount,
            advanceAmount: completeTarget.advance_amount,
          }}
        />
      )}

      {showDirectComplete && (
        <ExternalTripsModal
          mode="create"
          isOpen={showDirectComplete}
          onClose={() => setShowDirectComplete(false)}
          onSuccess={handleSuccess}
          vehicles={vehicles}
          unifiedTrip
        />
      )}

      <ConfirmModal
        isOpen={!!cancelTarget}
        onClose={() => {
          setCancelTarget(null);
          setCancelError(null);
        }}
        onConfirm={handleCancel}
        title="Cancel Booking"
        description={`Are you sure you want to cancel the booking for ${cancelTarget?.customer_name || "this customer"}? This action cannot be undone.`}
        confirmText="Cancel Booking"
        isLoading={cancelLoading}
        error={cancelError}
      />
    </Box7>
  );
}
