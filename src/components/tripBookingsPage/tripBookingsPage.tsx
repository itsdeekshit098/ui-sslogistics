"use client";

import { useOpenFromLink } from "@/hooks/useOpenFromLink";
import React, { useState, useEffect, useCallback, useRef } from "react";
import { callApi } from "@/lib/callApi";
import { useSavedToast } from "@/hooks/useSavedToast";
import { useChangeData } from "@/hooks/useChangeData";
import { useSearchParams } from "next/navigation";
import { RouteIcon } from "@ui/icons";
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
  TripListTotals,
} from "./tripBookingsPage.types";
import { useVehicles } from "@/hooks/useVehicles";
import { lazyModal } from "@/lib/lazyModal";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { PageHeader } from "@ui/patterns/pageHeader";
import { Select, SelectContent, SelectItem, SelectValue } from "@ui/components/select";
import { FilterDrawer } from "@ui/patterns/filterDrawer";
import { PageSkeleton } from "@ui/patterns/pageSkeleton";
import { ErrorState } from "@ui/patterns/errorState";
import { Box7, Stack3, StyledDatePicker, StyledLabel, StyledSelectTrigger, Text7 } from "./tripBookingsPage.styled";
import { todayInIndia } from "@/lib/dateOnly";
import { TripBookingsDesktop } from "./tripBookingsDesktop";
import { DESKTOP_TABS, desktopTabOf, filtersForDesktopTab, type DesktopTripTab } from "./tripBookingsDesktop.utils";
import { TripPanel } from "./tripPanel";
import { TripBookingsPhone } from "./tripBookingsPhone";
import { cancelBookingWords, previousDay, type TripTab } from "./tripBookingsPhone.utils";

// Lazy-loaded: only needed once a user opens one of these modals, so they
// shouldn't bloat the initial page chunk that has to load before anything
// (including the skeleton) can paint.
const TripBookingModal = lazyModal(() => import("../tripBookingModal").then((m) => m.TripBookingModal));
const CompletedTripModal = lazyModal(() => import("../completedTripModal").then((m) => m.CompletedTripModal));
const AssignDriverSheet = lazyModal(() => import("../assignDriverSheet").then((m) => m.AssignDriverSheet));
const AssignVehicleSheet = lazyModal(() => import("../assignDriverSheet").then((m) => m.AssignVehicleSheet));
const ConfirmModal = lazyModal(() => import("@ui/patterns/confirmModal").then((m) => m.ConfirmModal));

function todayStr(): string {
  return todayInIndia();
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

  // Phones: the trip a link opened (?booking_id=).
  const [linkedTrip, setLinkedTrip] = useState<TripBookingWithDetails | null>(null);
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
  const [vehicleTarget, setVehicleTarget] = useState<TripBookingWithDetails | null>(null);
  // Desktop: the tab on screen, the trip open beside the list, what the list adds up to.
  const [deskTab, setDeskTab] = useState<DesktopTripTab>("to_close");
  const [panelTrip, setPanelTrip] = useState<TripBookingWithDetails | null>(null);
  const [bookAgain, setBookAgain] = useState<TripBookingWithDetails | null>(null);
  const [totals, setTotals] = useState<TripListTotals | null>(null);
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
      if (f.daysFrom) p.set("days_from", f.daysFrom);
      if (f.daysTo) p.set("days_to", f.daysTo);
      // The line under the completed trips on a desktop.
      if (!isMobile && f.status === "completed") p.set("include_list_totals", "true");
      p.set("page", String(f.page));
      p.set("page_size", String(f.pageSize));
      if (includeSummary) p.set("include_summary", "true");
      return `/api/trip-bookings?${p.toString()}`;
    },
    [isMobile],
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
      return callApi<{ data: TripBookingWithDetails[]; total: number; summary?: TripBookingSummary; list_totals?: TripListTotals }>(buildApiUrl(f, includeSummary), { fallbackError: "Failed to fetch trip bookings" }).then((result) => {
        if (number !== requestNumber.current) return undefined;
        if (result.ok) {
          setBookings(result.data.data || []);
          setTotalRecords(result.data.total ?? 0);
          setTotals(result.data.list_totals ?? null);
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
        return result.ok ? result.data.summary : undefined;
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

  const openDeskTab = (tab: DesktopTripTab, keep?: Partial<TripBookingFilters>) => {
    setDeskTab(tab);
    void fetchBookings(filtersForDesktopTab(tab, todayStr(), keep));
  };

  // Phones open on Upcoming, a desktop on what is waiting to be closed. Runs
  // again if the width check settles after sign-in, so the right list is loaded.
  useEffect(() => {
    if (authLoading) return;
    // Home's Trips tile opens a tab: ?tab=to_close.
    const tabParam = searchParams.get("tab");
    // Opened from Search: start searched.
    const search = searchParams.get("search") ?? "";
    const bookingId = searchParams.get("booking_id");

    if (isMobile) {
      const startTab: TripTab = tabParam === "to_close" || tabParam === "completed" ? tabParam : "upcoming";
      const initial = bookingId ? { ...getDefaultTripBookingFilters(), status: "all" as const } : filtersForTab(startTab, getDefaultTripBookingFilters());
      void loadBookings(search ? { ...initial, search } : initial);
      if (bookingId && /^[1-9]\d*$/.test(bookingId)) {
        void callApi<{ data: TripBookingWithDetails[] }>(`/api/trip-bookings?id=${bookingId}`).then((found) => {
          if (found.ok) setLinkedTrip(found.data.data?.[0] ?? null);
        });
      }
      return;
    }

    const start = async () => {
      const today = todayStr();
      let tab: DesktopTripTab = DESKTOP_TABS.find((t) => t === tabParam) ?? (search ? "all" : "to_close");
      // Home's "Assign" links to one trip: open it beside the tab it is under.
      if (bookingId && /^[1-9]\d*$/.test(bookingId)) {
        const found = await callApi<{ data: TripBookingWithDetails[] }>(`/api/trip-bookings?id=${bookingId}`, { fallbackError: "Failed to fetch the trip" });
        const trip = found.ok ? found.data.data?.[0] : undefined;
        if (trip) {
          tab = desktopTabOf(trip, today);
          setPanelTrip(trip);
        }
      }
      setDeskTab(tab);
      const answer = await loadBookings(filtersForDesktopTab(tab, today, { search }));
      // Nothing waiting to be closed: show what is coming up instead.
      if (!tabParam && !search && tab === "to_close" && answer?.overdueCount === 0) {
        setDeskTab("upcoming");
        void loadBookings(filtersForDesktopTab("upcoming", today));
      }
    };
    void start();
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
    saved("Booking cancelled", "Booking cancelled");
    await fetchBookings(filters);
    setCancelTarget(null);
  };

  // One pop-up at a time: the panel closes before the next opens, so focus moves cleanly.
  const leavePanel = (then: () => void) => {
    setPanelTrip(null);
    then();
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
            <StyledSelectTrigger aria-label="Status">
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
          copyOf={bookAgain ?? undefined}
          isOpen={showModal}
          onClose={() => {
            setShowModal(false);
            setBookAgain(null);
          }}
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
        title="Cancel this booking?"
        description=""
        confirmText="Cancel Booking"
        isLoading={cancel.loading}
        error={cancel.error}
        phone={cancelTarget && { ...cancelBookingWords(cancelTarget), icon: <RouteIcon size={20} />, tone: "warning" }}
      />
      </>
    );
  }

  if (authLoading) return <PageSkeleton variant="admin" />;
  if (isMobile && error && bookings.length === 0)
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
          linkedTrip={linkedTrip}
          onLinkedTripClose={() => setLinkedTrip(null)}
          onAddNew={handleAddNew}
          onRecordUnbooked={() => setShowDirectComplete(true)}
          onCloseTrip={(b) => setCompleteTarget(b)}
          onEdit={handleEdit}
          onAssignDriver={setAssignTarget}
          onAssignVehicle={setVehicleTarget}
          onCancelBooking={(b) => setCancelTarget(b)}
        />
        {renderOverlays()}
        {assignTarget && (
          <AssignDriverSheet trip={assignTarget} today={todayStr()} onClose={() => setAssignTarget(null)} onSaved={handleSuccess} />
        )}
        {vehicleTarget && (
          <AssignVehicleSheet trip={vehicleTarget} today={todayStr()} onClose={() => setVehicleTarget(null)} onSaved={handleSuccess} />
        )}
      </Box7>
    );
  }

  return (
    <>
      <TripBookingsDesktop
        bookings={displayData}
        fetching={fetching}
        error={error}
        summary={summary}
        summaryLoaded={summaryLoaded}
        totals={totals}
        today={todayStr()}
        tab={deskTab}
        filters={filters}
        totalRecords={totalRecords}
        searchText={searchText}
        onTabChange={(tab) => {
          stopSearchTimer();
          openDeskTab(tab, { ...requested.current, search: searchText });
        }}
        onSearchChange={handleSearchChange}
        onSearchNow={(text) => {
          setSearchText(text);
          runSearch(text);
        }}
        onDatesChange={(dates) => {
          stopSearchTimer();
          fetchBookings({ ...requested.current, search: searchText, daysFrom: dates?.from || undefined, daysTo: dates?.to || undefined, page: 1 });
        }}
        onClear={() => {
          stopSearchTimer();
          setSearchText("");
          openDeskTab(deskTab);
        }}
        onRetry={() => fetchBookings(requested.current)}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
        canEdit={canEdit}
        canManage={canManage}
        onAddNew={handleAddNew}
        onRecordUnbooked={() => setShowDirectComplete(true)}
        onOpen={setPanelTrip}
        onCloseTrip={setCompleteTarget}
        onEdit={handleEdit}
        onCancelBooking={setCancelTarget}
      />
      <TripPanel
        booking={panelTrip}
        today={todayStr()}
        onClose={() => setPanelTrip(null)}
        canEdit={canEdit}
        canManage={canManage}
        onCloseTrip={(b) => leavePanel(() => setCompleteTarget(b))}
        onEdit={(b) => leavePanel(() => handleEdit(b))}
        onCancelBooking={(b) => leavePanel(() => setCancelTarget(b))}
        onBookAgain={(b) =>
          leavePanel(() => {
            setBookAgain(b);
            setEditRecord(null);
            setShowModal(true);
          })
        }
      />
      {renderOverlays()}
    </>
  );
}
