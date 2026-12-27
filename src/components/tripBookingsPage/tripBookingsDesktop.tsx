"use client";

import { useState } from "react";
import { getVehicleTypeLabel } from "@/components/vehiclesPage/vehiclesPage.utils";
import { formatCurrency } from "@/lib/format";
import { Box } from "@ui/components/box";
import { Button } from "@ui/components/button";
import { DatePicker } from "@ui/components/datePicker";
import { FormField } from "@ui/components/formField";
import { Input } from "@ui/components/input";
import { Pagination } from "@ui/components/pagination";
import { SegmentedControl } from "@ui/components/segmentedControl";
import { Tabs, tabPanelProps } from "@ui/components/tabs";
import { NameLink, TwoLine } from "@ui/components/twoLine";
import { CalendarIcon, PencilIcon, SearchIcon, XIcon } from "@ui/icons";
import { EmptyState } from "@ui/patterns/emptyState";
import { ListTable } from "@ui/patterns/enterpriseTable";
import type { ColumnDef } from "@ui/patterns/dataTable";
import { ErrorState } from "@ui/patterns/errorState";
import { FilterDrawer } from "@ui/patterns/filterDrawer";
import { ListBar, ListCard, ListFoot, ListPager, ListSearch } from "@ui/patterns/listCard";
import { PageHeader } from "@ui/patterns/pageHeader";
import { RowEnd, RowMenu } from "@ui/patterns/rowMenu";
import { plateText } from "@ui/utils/spacedPlate";
import type { TripBookingFilters, TripBookingSummary, TripBookingWithDetails, TripListTotals } from "./tripBookingsPage.types";
import { balanceDue, tripPhase } from "./tripBookingsPhone.utils";
import { Badge } from "@ui/components/badge";
import { dateNote, desktopPhase, quickChoiceOf, quickRange, shortSpan, type DesktopTripTab, type QuickDates } from "./tripBookingsDesktop.utils";
import { DateFields, Full, Page, Quiet, Route } from "./tripBookingsDesktop.styled";

const CAPTION: Record<DesktopTripTab, string> = {
  to_close: "Trips to close",
  upcoming: "Upcoming trips",
  completed: "Completed trips",
  cancelled: "Cancelled trips",
  all: "All trips",
};

const EMPTY: Record<DesktopTripTab, [string, string]> = {
  to_close: ["No trips to close", "Trips that have started show here until you close them."],
  upcoming: ["No trips are coming up", "Bookings after today will show here."],
  completed: ["No completed trips yet", "Close a trip and it shows here with its profit."],
  cancelled: ["No cancelled trips", "A booking you cancel moves here."],
  all: ["No trips yet", "Book a trip and it shows here."],
};

export interface TripBookingsDesktopProps {
  bookings: TripBookingWithDetails[];
  fetching: boolean;
  error: string | null;
  summary: TripBookingSummary;
  summaryLoaded: boolean;
  totals: TripListTotals | null;
  today: string;
  tab: DesktopTripTab;
  filters: TripBookingFilters;
  totalRecords: number;
  searchText: string;
  onTabChange: (tab: DesktopTripTab) => void;
  onSearchChange: (text: string) => void;
  onSearchNow: (text: string) => void;
  onDatesChange: (dates: { from: string; to: string } | null) => void;
  onClear: () => void;
  onRetry: () => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  canEdit: boolean;
  canManage: boolean;
  onAddNew: () => void;
  onRecordUnbooked: () => void;
  onOpen: (b: TripBookingWithDetails) => void;
  onCloseTrip: (b: TripBookingWithDetails) => void;
  onEdit: (b: TripBookingWithDetails) => void;
  onCancelBooking: (b: TripBookingWithDetails) => void;
}

/** Trips from 768px: a tab for each stage of a trip, and one table under it. */
export function TripBookingsDesktop(props: TripBookingsDesktopProps) {
  const { bookings, fetching, error, summary, summaryLoaded, totals, today, tab, filters, totalRecords, searchText, canEdit, canManage } = props;
  const [datesOpen, setDatesOpen] = useState(false);
  const hasDates = Boolean(filters.daysFrom || filters.daysTo);
  const narrowed = hasDates || Boolean(filters.search);

  const count = (n: number) => (summaryLoaded ? n : undefined);
  const items = [
    { key: "to_close", label: "To close", badge: count(summary.overdueCount), badgeTone: summary.overdueCount > 0 ? ("danger" as const) : undefined },
    { key: "upcoming", label: "Upcoming", badge: count(summary.upcomingCount) },
    { key: "completed", label: "Completed", badge: count(summary.completedCount) },
    { key: "cancelled", label: "Cancelled", badge: count(summary.cancelledCount) },
    { key: "all", label: "All" },
  ];

  const oneDate = tab === "completed" || tab === "cancelled";
  const columns: ColumnDef<TripBookingWithDetails>[] = [
    {
      key: "customer",
      header: "Customer",
      width: 190,
      cell: (b) => (
        <TwoLine
          top={
            <NameLink onClick={() => props.onOpen(b)} data-testid={`trip-open-${b.id}`}>
              {b.customer_name}
            </NameLink>
          }
          sub={b.customer_phone}
        />
      ),
    },
    { key: "route", header: "Trip", width: 210, cell: (b) => <Route>{[b.from_location, b.to_location].filter(Boolean).join("\u00a0→ ") || "—"}</Route> },
    {
      key: "dates",
      header: oneDate ? "Date" : "Dates",
      width: 180,
      cell: (b) => {
        const note = dateNote(b, today);
        return <TwoLine top={shortSpan(b.start_date, b.end_date, today, oneDate)} sub={note?.text} subTone={note?.tone} />;
      },
    },
    {
      key: "vehicle",
      header: "Vehicle and driver",
      width: 180,
      cell: (b) => (
        <TwoLine
          top={
            b.vehicles
              ? plateText(b.vehicles.vehicle_number)
              : `${getVehicleTypeLabel(b.vehicle_type)}${b.seating_capacity ? `, ${b.seating_capacity} seats` : ""}`
          }
          sub={[b.vehicles ? null : "No vehicle yet", b.drivers?.name ?? (b.status === "confirmed" ? "No driver yet" : "No driver")].filter(Boolean).join(" · ")}
          subTone={b.status === "confirmed" && (!b.vehicles || !b.drivers) ? "warning" : undefined}
        />
      ),
    },
  ];

  if (tab === "to_close" || tab === "upcoming") {
    columns.push({
      key: "collect",
      header: "To collect",
      align: "right",
      width: 120,
      cell: (b) => {
        const due = balanceDue(b);
        if (due == null) return <TwoLine align="right" top="—" sub={b.advance_amount ? `${formatCurrency(b.advance_amount)} advance` : "No price yet"} />;
        return <TwoLine align="right" strong top={formatCurrency(due)} sub={`of ${formatCurrency(b.quoted_amount ?? 0)}`} />;
      },
    });
  } else if (tab === "completed") {
    columns.push(
      { key: "received", header: "Received", align: "right", width: 110, cell: (b) => formatCurrency(b.amount_received ?? 0) },
      { key: "profit", header: "Profit", align: "right", width: 110, cell: (b) => <ProfitCell trip={b} /> },
    );
  } else if (tab === "cancelled") {
    columns.push({
      key: "advance",
      header: "Advance",
      align: "right",
      width: 190,
      cell: (b) =>
        b.advance_amount > 0 ? <TwoLine align="right" strong top={formatCurrency(b.advance_amount)} sub="settle with the customer" /> : <TwoLine align="right" top="None" />,
    });
  } else {
    columns.push(
      {
        key: "money",
        header: "Money",
        align: "right",
        width: 140,
        cell: (b) =>
          b.status === "completed" ? (
            <TwoLine align="right" top={formatCurrency(b.amount_received ?? 0)} sub="received" />
          ) : (
            <TwoLine align="right" top={b.quoted_amount != null ? formatCurrency(b.quoted_amount) : "—"} sub={`${formatCurrency(b.advance_amount || 0)} advance`} />
          ),
      },
      {
        key: "status",
        header: "Status",
        width: 120,
        cell: (b) => {
          const { label, variant } = desktopPhase(tripPhase(b, today));
          return <Badge variant={variant}>{label}</Badge>;
        },
      },
    );
  }

  if (canEdit) {
    columns.push({
      key: "actions",
      header: "",
      align: "right",
      width: tab === "to_close" || tab === "upcoming" ? 176 : 72,
      cell: (b) => (
        <RowEnd>
          {(tab === "to_close" || tab === "upcoming") && b.status === "confirmed" && (
            <Button variant={tab === "to_close" ? "default" : "outline"} onClick={() => props.onCloseTrip(b)} data-testid={`trip-bookings-complete-btn-${b.id}`}>
              Close trip
            </Button>
          )}
          <RowMenu
            name={b.customer_name}
            data-testid={`trip-bookings-more-${b.id}`}
            items={[
              canManage &&
                b.status !== "cancelled" && {
                  key: "edit",
                  label: b.status === "completed" ? "Correct the amounts" : "Edit booking",
                  icon: <PencilIcon size={16} />,
                  onSelect: () => props.onEdit(b),
                  "data-testid": `trip-bookings-edit-btn-${b.id}`,
                },
              tab === "all" &&
                b.status === "confirmed" && {
                  key: "close",
                  label: "Close trip",
                  icon: <CalendarIcon size={16} />,
                  onSelect: () => props.onCloseTrip(b),
                  "data-testid": `trip-bookings-complete-btn-${b.id}`,
                },
              canManage &&
                b.status === "confirmed" && {
                  key: "cancel",
                  label: "Cancel booking",
                  icon: <XIcon size={16} />,
                  tone: "danger" as const,
                  onSelect: () => props.onCancelBooking(b),
                  "data-testid": `trip-bookings-cancel-btn-${b.id}`,
                },
            ]}
          />
        </RowEnd>
      ),
    });
  }

  const [emptyTitle, emptyText] = EMPTY[tab];
  const foot =
    bookings.length === 0
      ? null
      : tab === "to_close"
        ? "Close a trip to record its costs and see the profit."
        : tab === "completed" && totals
          ? `${totalRecords} ${totalRecords === 1 ? "trip" : "trips"} · received ${formatCurrency(totals.received)} · ${totals.profit < 0 ? "loss" : "profit"} ${formatCurrency(Math.abs(totals.profit))}`
          : null;

  return (
    <Page>
      <PageHeader
        title="Trips"
        actions={
          canEdit ? (
            <Button variant="outline" onClick={props.onRecordUnbooked} data-testid="trip-bookings-record-btn">
              Record a completed trip
            </Button>
          ) : undefined
        }
        primaryAction={canEdit ? { label: "Book a trip", testId: "trip-bookings-add-btn", onClick: props.onAddNew } : undefined}
      />

      <ListCard>
        <ListBar
          tabs
          tools={
            <>
              <ListSearch>
                <Input
                  type="search"
                  data-testid="trip-bookings-search-input"
                  aria-label="Search customer, place or phone"
                  placeholder="Customer, place or phone"
                  value={searchText}
                  onChange={(e) => props.onSearchChange(e.target.value)}
                  clearable
                  clearLabel="Clear search"
                  onClear={() => props.onSearchNow("")}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") props.onSearchNow((e.target as HTMLInputElement).value);
                  }}
                  icon={<SearchIcon size={16} />}
                />
              </ListSearch>
              <Button variant="outline" icon={<CalendarIcon size={16} />} onClick={() => setDatesOpen(true)} data-testid="trip-bookings-dates-btn">
                {hasDates ? datesLabel(filters, today) : "Dates"}
              </Button>
            </>
          }
        >
          <Tabs items={items} value={tab} onValueChange={(key) => props.onTabChange(key as DesktopTripTab)} idPrefix="trips" divider={false} />
        </ListBar>

        <Box {...tabPanelProps(tab, "trips")}>
          {error ? (
            <ErrorState onRetry={props.onRetry} retrying={fetching} />
          ) : !fetching && bookings.length === 0 ? (
            narrowed ? (
              <EmptyState
                title={filters.search ? `No trips match “${filters.search}”` : "No trips between these dates"}
                description={hasDates ? "Try other dates or clear them." : "Try fewer letters, or look under All."}
                actionLabel={filters.search && !hasDates ? "Clear search" : "Clear all"}
                onAction={props.onClear}
              />
            ) : (
              <EmptyState title={emptyTitle} description={emptyText} actionLabel={canEdit && (tab === "upcoming" || tab === "all") ? "Book a trip" : undefined} onAction={props.onAddNew} />
            )
          ) : (
            <ListTable caption={CAPTION[tab]} columns={columns} data={bookings} rowKey={(b) => String(b.id)} loading={fetching} showActions={false} />
          )}
        </Box>
        {foot && <ListFoot data-testid="trip-bookings-foot">{foot}</ListFoot>}
        <ListPager total={totalRecords}>
          <Pagination
            page={filters.page}
            totalCount={totalRecords}
            pageSize={filters.pageSize}
            loading={fetching}
            onPageChange={props.onPageChange}
            onPageSizeChange={props.onPageSizeChange}
          />
        </ListPager>
      </ListCard>

      {datesOpen && (
        <TripDates
          from={filters.daysFrom ?? ""}
          to={filters.daysTo ?? ""}
          today={today}
          onClose={() => setDatesOpen(false)}
          onApply={(dates) => {
            setDatesOpen(false);
            props.onDatesChange(dates);
          }}
        />
      )}
    </Page>
  );
}

function datesLabel(f: TripBookingFilters, today: string): string {
  if (f.daysFrom && f.daysTo) return shortSpan(f.daysFrom, f.daysTo, today);
  return f.daysFrom ? `From ${shortSpan(f.daysFrom, null, today)}` : `Until ${shortSpan(f.daysTo ?? today, null, today)}`;
}

function ProfitCell({ trip }: { trip: TripBookingWithDetails }) {
  const profit = (trip.amount_received ?? 0) - (trip.total_cost ?? 0);
  return <TwoLine align="right" strong tone={profit < 0 ? "danger" : "success"} top={profit < 0 ? `− ${formatCurrency(-profit)}` : formatCurrency(profit)} />;
}

function TripDates({ from, to, today, onClose, onApply }: { from: string; to: string; today: string; onClose: () => void; onApply: (dates: { from: string; to: string } | null) => void }) {
  const [start, setStart] = useState(from);
  const [end, setEnd] = useState(to);
  const choice = quickChoiceOf(start, end, today);
  const backwards = Boolean(start && end && end < start);

  return (
    <FilterDrawer
      open
      title="Trips between two dates"
      onClose={onClose}
      onClear={() => onApply(null)}
      clearDisabled={!from && !to && !start && !end}
      onApply={() => {
        if (!backwards) onApply(start || end ? { from: start, to: end } : null);
      }}
    >
      <Full>
      <FormField label="Quick choice" htmlFor="trip-quick-dates">
        <SegmentedControl
          aria-label="Quick choice"
          fullWidth
          value={choice}
          onValueChange={(key) => {
            if (key === "choose") {
              setStart("");
              setEnd("");
              return;
            }
            const range = quickRange(key as Exclude<QuickDates, "choose">, today);
            setStart(range.from);
            setEnd(range.to);
          }}
          items={[
            { key: "week", label: "This week" },
            { key: "month", label: "This month" },
            { key: "last_month", label: "Last month" },
            { key: "choose", label: "Choose dates" },
          ]}
        />
      </FormField>
      </Full>
      <DateFields>
        <FormField label="From" htmlFor="booking-filter-from-date">
          <DatePicker id="booking-filter-from-date" today={today} clearable placeholder="Choose a date" value={start || null} onValueChange={(v) => setStart(v ?? "")} />
        </FormField>
        <FormField label="To" htmlFor="booking-filter-to-date" error={backwards ? "This is before the first date" : undefined}>
          <DatePicker id="booking-filter-to-date" today={today} clearable placeholder="Choose a date" value={end || null} onValueChange={(v) => setEnd(v ?? "")} invalid={backwards} />
        </FormField>
      </DateFields>
      <Quiet>A trip shows when any of its days fall in between.</Quiet>
    </FilterDrawer>
  );
}
