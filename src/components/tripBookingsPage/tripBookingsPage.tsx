"use client";

import { useOpenFromLink } from "@/hooks/useOpenFromLink";
import { getVehicleTypeLabel } from "@/components/vehiclesPage/vehiclesPage.utils";
import React, { useState, useEffect, useCallback, useRef } from "react";
import { callApi } from "@/lib/callApi";
import { useSavedToast } from "@/hooks/useSavedToast";
import { useChangeData } from "@/hooks/useChangeData";
import { useSearchParams } from "next/navigation";
import { TruncatedText } from "@ui/components/truncatedText";
import { PencilIcon, XIcon, CheckCircleIcon, ClockIcon, RouteIcon, SearchIcon } from "@ui/icons";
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
import { useVehicles } from "@/hooks/useVehicles";
import { lazyModal } from "@/lib/lazyModal";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { PageHeader } from "@ui/patterns/pageHeader";
import { Select, SelectContent, SelectItem, SelectValue } from "@ui/components/select";
import { FilterDrawer } from "@ui/patterns/filterDrawer";
import { PageSkeleton } from "@ui/patterns/pageSkeleton";
import { Skeleton } from "@ui/components/skeleton";
import { ErrorState } from "@ui/patterns/errorState";
import { EmptyState } from "@ui/patterns/emptyState";
import { Pagination } from "@ui/components/pagination";
import { ListTable } from "@ui/patterns/enterpriseTable";
import type { ColumnDef, RowAction } from "@ui/patterns/dataTable";
import { css } from "styled-components";
import { Box } from "@ui/components/box";
import { Input } from "@ui/components/input";
import { Box10, Box11, Box2, Box3, Box4, Box5, Box6, Box7, Box8, Box9, Row, Row2, Row3, Stack, StyledButton, StyledButton2, StyledButton3, StyledDatePicker, StyledSelectTrigger, Text2, Text3, Text4, Sub, Text7, Row4, Row5, Stack2, Stack3, StyledLabel, StyledText, StyledText2, StyledText3, Grid, StyledText4, Row7 } from "./tripBookingsPage.styled";
import { todayInIndia } from "@/lib/dateOnly";
import { TripBookingsPhone } from "./tripBookingsPhone";
import { cancelBookingWords, previousDay, type TripTab } from "./tripBookingsPhone.utils";
import { formatDate } from "@/lib/format";

// Lazy-loaded: only needed once a user opens one of these modals, so they
// shouldn't bloat the initial page chunk that has to load before anything
// (including the skeleton) can paint.
const TripBookingModal = lazyModal(() => import("../tripBookingModal").then((m) => m.TripBookingModal));
const CompletedTripModal = lazyModal(() => import("../completedTripModal").then((m) => m.CompletedTripModal));
const AssignDriverSheet = lazyModal(() => import("../assignDriverSheet").then((m) => m.AssignDriverSheet));
const ConfirmModal = lazyModal(() => import("@ui/patterns/confirmModal").then((m) => m.ConfirmModal));

function todayStr(): string {
  return todayInIndia();
}

function isOverdue(booking: TripBookingWithDetails): boolean {
  return booking.status === "confirmed" && booking.start_date < todayStr();
}

function isToday(booking: TripBookingWithDetails): boolean {
  return booking.status === "confirmed" && booking.start_date === todayStr();
}

/** The list a phone tab shows, keeping the search. */
function filtersForTab(tab: TripTab, base: TripBookingFilters): TripBookingFilters {
  const reset = { ...base, onDate: "", fromDate: "", toDate: "", upcoming: false, page: 1 };
  if (tab === "upcoming") return { ...reset, status: "confirmed", upcoming: true };
  // Confirmed trips that started before today: the server's "overdue".
  if (tab === "to_close") return { ...reset, status: "confirmed", toDate: previousDay(todayStr()) };
  return { ...reset, status: "completed" };
}

/** Which phone tab a loaded list belongs to; null for anything Filters chose (Cancelled, a date). */
function tabOf(f: TripBookingFilters): TripTab | null {
  if (f.onDate || f.fromDate) return null;
  if (f.status === "confirmed" && f.upcoming && !f.toDate) return "upcoming";
  if (f.status === "confirmed" && !f.upcoming && f.toDate === previousDay(todayStr())) return "to_close";
  if (f.status === "completed" && !f.toDate) return "completed";
  return null;
}

export function TripBookingsPage() {
  const { userRole, loading: authLoading } = useAuth();
  const isMobile = useIsMobile();
  const canEdit = canEditRole(userRole);
  const canManage = isAdminRole(userRole);
  const searchParams = useSearchParams();

  const [bookings, setBookings] = useState<TripBookingWithDetails[]>([]);
  // The Assigned Vehicle typeahead filters the whole fleet client-side.
  const { vehicles } = useVehicles();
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
  // Until the server answers, the strip shows dashes rather than zeros.
  const [summaryLoaded, setSummaryLoaded] = useState(false);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerFilters, setDrawerFilters] = useState<TripBookingFilters>(
    getDefaultTripBookingFilters,
  );

  // What is in the search box; `filters.search` is what the list on screen was loaded with.
  // The phone Search screen opens Trips with ?search=… already typed.
  const [searchText, setSearchText] = useState(() => searchParams.get("search") ?? "");
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // The last filters asked for, which may still be loading, and their number: an
  // older answer that arrives late is dropped.
  const requested = useRef<TripBookingFilters>(getDefaultTripBookingFilters());
  const requestNumber = useRef(0);
  // The phone tab last asked for: it is selected the moment it is tapped,
  // while its list loads, rather than when the answer arrives.
  const [wantedTab, setWantedTab] = useState<TripTab | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editRecord, setEditRecord] = useState<TripBookingWithDetails | null>(null);
  const [completedEdit, setCompletedEdit] = useState<TripBookingWithDetails | null>(null);
  const [completeTarget, setCompleteTarget] = useState<TripBookingWithDetails | null>(null);
  const [showDirectComplete, setShowDirectComplete] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<TripBookingWithDetails | null>(null);
  const [assignTarget, setAssignTarget] = useState<TripBookingWithDetails | null>(null);
  const cancel = useChangeData();
  const saved = useSavedToast();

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
      if (f.upcoming) p.set("upcoming", "true");
      if (f.search.trim()) p.set("search", f.search.trim());
      p.set("page", String(f.page));
      p.set("page_size", String(f.pageSize));
      if (includeSummary) p.set("include_summary", "true");
      return `/api/trip-bookings?${p.toString()}`;
    },
    [],
  );

  // Sets state only once the answer is in, so the first load can run from an effect.
  const loadBookings = useCallback(
    (
      f: TripBookingFilters,
      opts: { includeSummary?: boolean } = {},
    ) => {
      const { includeSummary = true } = opts;
      requested.current = f;
      const number = ++requestNumber.current;
      return callApi<{ data: TripBookingWithDetails[]; total: number; summary?: TripBookingSummary }>(buildApiUrl(f, includeSummary), { fallbackError: "Failed to fetch trip bookings" }).then((result) => {
        if (number !== requestNumber.current) return;
        if (result.ok) {
          setBookings(result.data.data || []);
          setTotalRecords(result.data.total ?? 0);
          if (result.data.summary) {
            setSummary(result.data.summary);
            setSummaryLoaded(true);
          }
          setFilters(f);
        } else {
          setError(result.error);
          setBookings([]);
          setTotalRecords(0);
        }
        setFetching(false);
      });
    },
    [buildApiUrl],
  );

  const fetchBookings = useCallback(
    (f: TripBookingFilters, opts?: { includeSummary?: boolean }) => {
      setFetching(true);
      setError(null);
      setWantedTab(tabOf(f));
      return loadBookings(f, opts);
    },
    [loadBookings],
  );

  // Phones open on Upcoming; desktop on every confirmed trip. Runs again if
  // the width check settles after sign-in, so the right list is loaded.
  useEffect(() => {
    if (!authLoading) {
      const bookingIdParam = searchParams.get("booking_id");
      // Home's Trips tile opens a tab: ?tab=to_close.
      const tabParam = searchParams.get("tab");
      const startTab: TripTab = tabParam === "to_close" || tabParam === "completed" ? tabParam : "upcoming";
      const initial = bookingIdParam
        ? { ...getDefaultTripBookingFilters(), status: "all" as const }
        : isMobile
          ? filtersForTab(startTab, getDefaultTripBookingFilters())
          : getDefaultTripBookingFilters();
      // Opened from the phone Search screen: start searched.
      const search = searchParams.get("search");
      void loadBookings(search ? { ...initial, search } : initial);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, isMobile]);

  const openDrawer = () => {
    setDrawerFilters({ ...filters });
    setDrawerOpen(true);
  };

  const applyDrawerFilters = () => {
    stopSearchTimer();
    // Upcoming (a phone tab) only narrows confirmed trips; another status
    // picked in Filters replaces it.
    const next: TripBookingFilters = {
      ...drawerFilters,
      upcoming: drawerFilters.upcoming && drawerFilters.status === "confirmed",
      search: searchText,
      page: 1,
    };
    fetchBookings(next);
    setDrawerOpen(false);
  };

  const stopSearchTimer = () => {
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = null;
  };

  const clearAllFilters = () => {
    stopSearchTimer();
    setSearchText("");
    const defaults = isMobile
      ? filtersForTab("upcoming", getDefaultTripBookingFilters())
      : getDefaultTripBookingFilters();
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
    stopSearchTimer();
    // The same words again are a retry after a failure, otherwise nothing to do.
    if (search === requested.current.search && !error) return;
    fetchBookings({ ...requested.current, search, page: 1 });
  };

  // Searches once typing pauses.
  const handleSearchChange = (search: string) => {
    setSearchText(search);
    stopSearchTimer();
    searchTimer.current = setTimeout(() => runSearch(search), 300);
  };

  useEffect(() => () => {
    if (searchTimer.current) clearTimeout(searchTimer.current);
  }, []);

  const handleSuccess = async () => {
    await fetchBookings(filters);
  };

  const handleEdit = (b: TripBookingWithDetails) => {
    // A completed trip has costs and a result, so it opens the completion form.
    if (b.status === "completed") {
      setCompletedEdit(b);
      return;
    }
    setEditRecord(b);
    setShowModal(true);
  };

  const handleAddNew = () => {
    setEditRecord(null);
    setShowModal(true);
  };

  // The phone's Add new sheet links here with ?new=booking or ?new=completed.
  useOpenFromLink({ booking: handleAddNew, completed: () => setShowDirectComplete(true) }, canEdit);

  const handleCancel = async () => {
    if (!cancelTarget) return;
    const result = await cancel.send("/api/trip-bookings", {
      method: "PUT",
      body: { id: cancelTarget.id, status: "cancelled" },
      fallbackError: "Failed to cancel booking",
    });
    if (!result.ok) return;
    saved("Booking cancelled");
    await fetchBookings(filters);
    setCancelTarget(null);
  };

  const displayData = bookings;

  const activeFilterCount = [
    filters.status !== "confirmed" ? filters.status : "",
    filters.onDate,
    filters.onDate ? "" : filters.fromDate,
    filters.onDate ? "" : filters.toDate,
    filters.search,
  ].filter(Boolean).length;

  // On phones the tab sets the status and dates, so only what Filters added counts.
  const phoneTab = tabOf(filters);
  // While another tab's list loads (or if it failed), show that tab with
  // placeholders in it, not the old tab's trips under a progress bar.
  const shownTab = wantedTab !== null && (fetching || error) ? wantedTab : phoneTab;
  const switchingTab = fetching && shownTab !== phoneTab;
  const phoneFilterCount = phoneTab
    ? [filters.search].filter(Boolean).length
    : activeFilterCount;
  const hasActiveFilters = (isMobile ? phoneFilterCount : activeFilterCount) > 0;

  const fmtCurrency = (v: number) => `₹${Number(v).toLocaleString("en-IN")}`;

  const columns: ColumnDef<TripBookingWithDetails>[] = [
    {
      key: "customer",
      header: "Customer",
      cell: (b) => (
        <Box>
          <Box2><TruncatedText text={b.customer_name} maxWidth="10rem" /></Box2>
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
          <Text2><TruncatedText text={route || "—"} maxWidth="11rem" /></Text2>
        );
      },
    },
    {
      key: "start_date",
      header: "Start Date",
      cell: (b) => (
        <Row>
          <Text3>{formatDate(b.start_date)}</Text3>
          {isOverdue(b) && <Row4>Overdue</Row4>}
          {isToday(b) && <Row5>Today</Row5>}
        </Row>
      ),
    },
    {
      key: "vehicle",
      header: isMobile ? "Vehicle" : "Vehicle / Driver",
      cell: (b) => (
        <Box>
          <Text4>
            {b.vehicles?.vehicle_number || (
              <TruncatedText
                text={`${getVehicleTypeLabel(b.vehicle_type)}${b.seating_capacity ? ` · ${b.seating_capacity} seats` : ""}, not assigned`}
                maxWidth="10rem"
              />
            )}
          </Text4>
          {!isMobile && b.drivers?.name && (
            <Box3><TruncatedText text={b.drivers.name} maxWidth="10rem" /></Box3>
          )}
        </Box>
      ),
    },
    ...(isMobile
      ? [
          {
            key: "driver",
            header: "Driver",
            cell: (b: TripBookingWithDetails) => (
              <Text4><TruncatedText text={b.drivers?.name || "—"} maxWidth="14rem" /></Text4>
            ),
          },
        ]
      : []),
    {
      key: "amounts",
      header: "Payment",
      align: "right",
      cell: (b) =>
        b.status === "completed" &&
        b.amount_received != null &&
        b.total_cost != null ? (
          <Box4>
            <Box5>Received {fmtCurrency(b.amount_received)}</Box5>
            <Box6 $bTotalCost={Boolean(b.amount_received - b.total_cost >= 0)}>
              Profit {fmtCurrency(b.amount_received - b.total_cost)}
            </Box6>
          </Box4>
        ) : (
          <Box4>
            {b.quoted_amount != null && (
              <Box5>Balance due {fmtCurrency(Math.max(b.quoted_amount - (b.advance_amount || 0), 0))}</Box5>
            )}
            <Sub>Quoted {b.quoted_amount != null ? fmtCurrency(b.quoted_amount) : "—"}</Sub>
            <Sub>Advance {fmtCurrency(b.advance_amount || 0)}</Sub>
          </Box4>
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
    // Phone only: completing a trip is the most common action, so it gets its own
    // button on the card instead of living behind "⋯" (desktop has the row icon).
    ...(isMobile && canEdit
      ? [
          {
            key: "complete",
            header: "Complete",
            mobile: "footer" as const,
            cell: (b: TripBookingWithDetails) =>
              b.status === "confirmed" ? (
                <StyledButton
                  data-testid={`trip-bookings-card-complete-${b.id}`}
                  onClick={(e: React.MouseEvent) => {
                    e.stopPropagation();
                    setCompleteTarget(b);
                  }}
                  icon={<CheckCircleIcon size={16} />}
                >
                  Complete trip
                </StyledButton>
              ) : null,
          },
        ]
      : []),
  ];

  const rowActions: RowAction<TripBookingWithDetails>[] = [
    {
      key: "complete",
      label: "Complete trip",
      icon: <CheckCircleIcon size={14} />,
      hidden: (b) => !canEdit || b.status !== "confirmed",
      onClick: (b) => setCompleteTarget(b),
      testId: (b) => `trip-bookings-complete-btn-${b.id}`,
    },
    {
      key: "edit",
      label: "Edit trip",
      icon: <PencilIcon size={14} />,
      hidden: (b) => !canManage || b.status === "cancelled",
      onClick: handleEdit,
      testId: (b) => `trip-bookings-edit-btn-${b.id}`,
    },
    {
      key: "cancel",
      label: "Cancel booking",
      icon: <XIcon size={14} />,
      variant: "danger",
      hidden: (b) => !canManage || b.status !== "confirmed",
      onClick: (b) => setCancelTarget(b),
      testId: (b) => `trip-bookings-cancel-btn-${b.id}`,
    },
  ];

  // The actions column is as wide as its buttons, so leave out any that no listed trip offers.
  const shownActions = displayData.length
    ? rowActions.filter((a) => displayData.some((b) => !a.hidden?.(b)))
    : rowActions;

  // A placeholder while anything is being fetched; "—" if the totals never came.
  const total = (value: string | number) =>
    fetching ? <Skeleton width="4rem" height="1.25rem" /> : summaryLoaded ? value : "—";

  // The filter drawer, forms and confirm dialog, shared by the phone and desktop layouts.
  function renderOverlays() {
    return (
      <>
      {/* ── Filter Drawer ── */}
      <FilterDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} onApply={applyDrawerFilters} onClear={clearAllFilters}>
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
          <StyledLabel htmlFor="booking-filter-on-date">On Date</StyledLabel>
          <StyledDatePicker
            id="booking-filter-on-date"
            today={todayInIndia()}
            clearable
            value={drawerFilters.onDate || null}
            onValueChange={(v) => setDrawerFilters((p) => ({ ...p, onDate: v ?? "" }))}
          />
          <Text7>
            Shows bookings starting exactly on this date — overrides the range below.
          </Text7>
        </Stack3>

        <Stack3>
          <StyledLabel htmlFor="booking-filter-from-date">From Date</StyledLabel>
          <StyledDatePicker
            id="booking-filter-from-date"
            today={todayInIndia()}
            clearable
            disabled={!!drawerFilters.onDate}
            value={drawerFilters.fromDate || null}
            onValueChange={(v) => setDrawerFilters((p) => ({ ...p, fromDate: v ?? "" }))}
          />
        </Stack3>

        <Stack3>
          <StyledLabel htmlFor="booking-filter-to-date">To Date</StyledLabel>
          <StyledDatePicker
            id="booking-filter-to-date"
            today={todayInIndia()}
            clearable
            disabled={!!drawerFilters.onDate}
            value={drawerFilters.toDate || null}
            onValueChange={(v) => setDrawerFilters((p) => ({ ...p, toDate: v ?? "" }))}
          />
        </Stack3>
      </FilterDrawer>

      {/* ── Modals ── */}
      {showModal && !editRecord && (
        <TripBookingModal
          mode="create"
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          onSuccess={handleSuccess}
          vehicles={vehicles}
        />
      )}
      {showModal && editRecord && (
        <TripBookingModal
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
        <CompletedTripModal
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

      {completedEdit && (
        <CompletedTripModal
          mode="edit"
          saveTo="booking"
          record={completedEdit}
          isOpen={!!completedEdit}
          onClose={() => setCompletedEdit(null)}
          onSuccess={handleSuccess}
          vehicles={vehicles}
        />
      )}

      {showDirectComplete && (
        <CompletedTripModal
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
          cancel.clearError();
        }}
        onConfirm={handleCancel}
        title="Cancel Booking"
        description={`Are you sure you want to cancel the booking for ${cancelTarget?.customer_name || "this customer"}? This action cannot be undone.`}
        confirmText="Cancel Booking"
        isLoading={cancel.loading}
        error={cancel.error}
        phone={cancelTarget && { ...cancelBookingWords(cancelTarget), icon: <RouteIcon size={20} />, tone: "warning" }}
      />
      </>
    );
  }

  if (authLoading) return <PageSkeleton variant="admin" />;
  if (error && bookings.length === 0)
    return (
      <ErrorState
        title="Error"
        description={error}
        onRetry={() => fetchBookings(requested.current)}
      />
    );

  if (isMobile) {
    return (
      <Box7>
        <PageHeader
          title="Trips"
          primaryAction={
            canEdit
              ? { label: "New booking", phoneLabel: "Book", testId: "trip-bookings-add-btn", onClick: handleAddNew }
              : undefined
          }
        />
        <TripBookingsPhone
          bookings={displayData}
          fetching={fetching}
          error={error}
          summary={summary}
          summaryLoaded={summaryLoaded}
          today={todayStr()}
          tab={shownTab}
          switchingTab={switchingTab}
          onTabChange={(tab) => {
            stopSearchTimer();
            fetchBookings(filtersForTab(tab, { ...requested.current, search: searchText }));
          }}
          searchText={searchText}
          onSearchChange={handleSearchChange}
          onSearchClear={() => runSearch("")}
          onOpenFilters={openDrawer}
          activeFilterCount={phoneFilterCount}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={clearAllFilters}
          onRetry={() => fetchBookings(requested.current)}
          page={filters.page}
          pageSize={filters.pageSize}
          totalRecords={totalRecords}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          canEdit={canEdit}
          canManage={canManage}
          onAddNew={handleAddNew}
          onRecordUnbooked={() => setShowDirectComplete(true)}
          onCloseTrip={(b) => setCompleteTarget(b)}
          onEdit={handleEdit}
          onAssignDriver={setAssignTarget}
          onCancelBooking={(b) => setCancelTarget(b)}
        />
        {renderOverlays()}
        {assignTarget && (
          <AssignDriverSheet trip={assignTarget} today={todayStr()} onClose={() => setAssignTarget(null)} onSaved={handleSuccess} />
        )}
      </Box7>
    );
  }

  return (
    <Box7>
      <PageHeader
        title="Trips"
        description="Plan trips, complete them, and review final costs and profit in one place."
        actions={
          canEdit ? (
            <>
              <StyledButton variant="outline" onClick={() => setShowDirectComplete(true)} icon={<CheckCircleIcon size={16} />}>
                Record Completed Trip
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
            data-testid="trip-bookings-summary"
          >
            <Stack2>
              <StyledText>Upcoming</StyledText>
              <StyledText2>{total(summary.upcomingCount)}</StyledText2>
            </Stack2>
            <Stack2>
              <StyledText>Overdue</StyledText>
              <StyledText3>
                {total(summary.overdueCount)}
              </StyledText3>
            </Stack2>
            <Stack2>
              <StyledText>Completed</StyledText>
              <StyledText2>{total(summary.completedCount)}</StyledText2>
            </Stack2>
            <Stack2>
              <StyledText>Cancelled</StyledText>
              <StyledText2>{total(summary.cancelledCount)}</StyledText2>
            </Stack2>
            <Stack2>
              <StyledText>Completed Revenue</StyledText>
              <StyledText2>{total(fmtCurrency(summary.totalReceived))}</StyledText2>
            </Stack2>
            <Stack2>
              <StyledText>Completed Profit</StyledText>
              <StyledText4 $summaryTotalProfit={Boolean(summary.totalProfit >= 0)}>
                {total(fmtCurrency(summary.totalProfit))}
              </StyledText4>
            </Stack2>
          </Grid>
        </Box8>

        {/* ── Content ── */}
        <Box9>
          <Row2>
            <Box10>
              <Input
                data-testid="trip-bookings-search-input"
                placeholder="Search customer name or phone..."
                value={searchText}
                onChange={(e) => handleSearchChange(e.target.value)}
                clearable
                clearLabel="Clear search"
                onClear={() => runSearch("")}
                onKeyDown={(e) => {
                  if (e.key === "Enter") runSearch((e.target as HTMLInputElement).value);
                }}
                icon={<SearchIcon size={16} />}
              />
            </Box10>
            <Row3>
              {hasActiveFilters && (
                <StyledButton2 variant="ghost" size="sm" onClick={clearAllFilters}>
                  Clear all
                </StyledButton2>
              )}
              <StyledButton3
                onClick={openDrawer}
                showLabel="desktop"
                count={activeFilterCount}
              />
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
                rowActions={shownActions}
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

      {renderOverlays()}
    </Box7>
  );
}
