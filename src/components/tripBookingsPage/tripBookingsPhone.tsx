"use client";

import { useState } from "react";
import { getVehicleTypeLabel } from "@/components/vehiclesPage/vehiclesPage.utils";
import { formatCurrency, formatDate } from "@/lib/format";
import { Badge, type BadgeProps } from "@ui/components/badge";
import { Button } from "@ui/components/button";
import { FilterButton } from "@ui/patterns/filterButton";
import { Input } from "@ui/components/input";
import { NumberPlate } from "@ui/components/numberPlate";
import { Pagination } from "@ui/components/pagination";
import { RefreshRail } from "@ui/components/refreshRail";
import { Skeleton } from "@ui/components/skeleton";
import { Tabs } from "@ui/components/tabs";
import { EmptyState } from "@ui/patterns/emptyState";
import { ErrorState } from "@ui/patterns/errorState";
import { AlertTriangleIcon, ChevronRightIcon, ClockIcon, PhoneIcon, PlusIcon, SearchIcon, UserIcon } from "@ui/icons";
import { TripDetailSheet } from "./tripDetailSheet";
import type { TripBookingSummary, TripBookingWithDetails } from "./tripBookingsPage.types";
import {
  PHASE_LABEL,
  balanceDue,
  dateRange,
  dayHeading,
  groupByDay,
  telHref,
  tripPhase,
  type TripPhase,
  type TripTab,
} from "./tripBookingsPhone.utils";
import {
  Actions,
  AttentionCard,
  CallLink,
  AttentionIcon,
  AttentionSub,
  AttentionText,
  AttentionTitle,
  Card,
  CardMain,
  CardTop,
  Chip,
  Chips,
  Customer,
  DayLabel,
  DueAmount,
  DueBar,
  DueFill,
  DueText,
  List,
  Money,
  Profit,
  Root,
  Route,
  RouteArrow,
  SkeletonCard,
  SkeletonRow,
  StickyTop,
  Sub,
  Tools,
} from "./tripBookingsPhone.styled";

const PHASE_BADGE: Record<TripPhase, BadgeProps["variant"]> = {
  booked: "secondary",
  on_road: "info-subtle",
  ended: "warning-subtle",
  completed: "success-subtle",
  cancelled: "destructive-subtle",
};

// Paise show when there are any, so the figures on a card add up.
const rupees = (v: number) => formatCurrency(v);

export interface TripBookingsPhoneProps {
  bookings: TripBookingWithDetails[];
  /** A request is in flight (first load or a refresh). */
  fetching: boolean;
  /** Another tab was tapped and its list is loading: show placeholders, not the old list. */
  switchingTab?: boolean;
  error: string | null;
  summary: TripBookingSummary;
  summaryLoaded: boolean;
  today: string;
  /** The tab the list was loaded for; null when Filters chose something else (Cancelled). */
  tab: TripTab | null;
  onTabChange: (tab: TripTab) => void;
  searchText: string;
  onSearchChange: (text: string) => void;
  onSearchClear: () => void;
  onOpenFilters: () => void;
  activeFilterCount: number;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
  onRetry: () => void;
  page: number;
  pageSize: number;
  totalRecords: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  canEdit: boolean;
  canManage: boolean;
  onAddNew: () => void;
  /** Records a trip that was never booked (straight to costs and profit). */
  onRecordUnbooked: () => void;
  /** Opens the close-trip form (costs, money received, profit). */
  onCloseTrip: (b: TripBookingWithDetails) => void;
  /** Opens the booking form; also how a driver or vehicle is assigned. */
  onEdit: (b: TripBookingWithDetails) => void;
  onCancelBooking: (b: TripBookingWithDetails) => void;
}

/**
 * The phone Trips screen: Upcoming / To close / Completed, each trip a card
 * grouped under its start day. The card shows what a dispatcher checks at a
 * glance — route, customer, vehicle, driver, money still to collect — and
 * the one action that trip needs next (call, assign a driver, close it).
 * Tapping a card opens the trip in a sheet.
 */
export function TripBookingsPhone(props: TripBookingsPhoneProps) {
  const {
    bookings,
    fetching,
    switchingTab = false,
    error,
    summary,
    summaryLoaded,
    today,
    tab,
    onTabChange,
    canEdit,
    canManage,
  } = props;
  const [openId, setOpenId] = useState<number | null>(null);
  const open = bookings.find((b) => b.id === openId) ?? null;
  const firstLoad = fetching && (bookings.length === 0 || switchingTab);

  const count = (n: number) => (summaryLoaded ? n : undefined);
  const tabs = [
    { key: "upcoming", label: "Upcoming", badge: count(summary.upcomingCount) },
    {
      key: "to_close",
      label: "To close",
      badge: count(summary.overdueCount),
      badgeTone: summary.overdueCount > 0 ? ("warning" as const) : undefined,
    },
    { key: "completed", label: "Completed" },
  ];

  return (
    <Root data-testid="trip-bookings-phone">
      <StickyTop>
        <Tabs
          items={tabs}
          value={tab ?? ""}
          onValueChange={(v) => onTabChange(v as TripTab)}
          idPrefix="trips-phone"
          fullWidth
        />
        <RefreshRail active={fetching && !firstLoad} label="Refreshing trips" />
      </StickyTop>

      {tab === "upcoming" && summaryLoaded && summary.overdueCount > 0 && (
        <AttentionCard>
          <AttentionIcon>
            <AlertTriangleIcon size={20} />
          </AttentionIcon>
          <AttentionText>
            <AttentionTitle>
              {summary.overdueCount} {summary.overdueCount === 1 ? "trip" : "trips"} to close
            </AttentionTitle>
            <AttentionSub>Record the costs and money received.</AttentionSub>
          </AttentionText>
          <Button size="sm" variant="outline" onClick={() => onTabChange("to_close")}>
            Show
          </Button>
        </AttentionCard>
      )}

      <Tools>
        <Input
          data-testid="trip-bookings-search-input"
          placeholder="Search customer or phone"
          value={props.searchText}
          onChange={(e) => props.onSearchChange(e.target.value)}
          clearable
          clearLabel="Clear search"
          onClear={props.onSearchClear}
          icon={<SearchIcon size={16} />}
          aria-label="Search customer or phone"
        />
        <FilterButton onClick={props.onOpenFilters} count={props.activeFilterCount} showLabel="never" />
      </Tools>

      {tab === "completed" && canEdit && (
        <Button variant="outline" onClick={props.onRecordUnbooked} icon={<PlusIcon size={16} />}>
          Record a trip that wasn&apos;t booked
        </Button>
      )}

      {error && bookings.length === 0 && !fetching ? (
        <ErrorState title="Couldn't load trips" description={error} onRetry={props.onRetry} />
      ) : firstLoad ? (
        <List aria-busy="true" aria-label="Loading trips">
          <Skeleton width="7.5rem" height="0.8125rem" />
          {[0, 1, 2].map((i) => (
            <SkeletonCard key={i} aria-hidden="true">
              <SkeletonRow>
                <Skeleton width="9.5rem" height="0.8125rem" />
                <Skeleton width="5rem" height="1.375rem" borderRadius="0.25rem" />
              </SkeletonRow>
              <Skeleton width="13rem" height="1.25rem" />
              <Skeleton width="10rem" height="0.8125rem" />
              <SkeletonRow>
                <Skeleton width="6.5rem" height="1.5rem" borderRadius="0.25rem" />
                <Skeleton width="8rem" height="1.5rem" borderRadius="0.25rem" />
              </SkeletonRow>
              <Skeleton width="100%" height="0.375rem" borderRadius="0.1875rem" />
            </SkeletonCard>
          ))}
        </List>
      ) : bookings.length === 0 ? (
        <EmptyState
          title={
            props.hasActiveFilters
              ? "No trips match"
              : tab === "to_close"
                ? "Nothing to close"
                : tab === "completed"
                  ? "No completed trips yet"
                  : "No upcoming trips"
          }
          description={
            props.hasActiveFilters
              ? "Try another search or clear the filters."
              : tab === "to_close"
                ? "Every trip that has ended is closed."
                : tab === "upcoming"
                  ? "Book a trip when a customer pays the advance, so it isn't forgotten."
                  : undefined
          }
          actionLabel={props.hasActiveFilters ? "Clear filters" : tab === "upcoming" && canEdit ? "New booking" : undefined}
          onAction={props.hasActiveFilters ? props.onClearFilters : tab === "upcoming" && canEdit ? props.onAddNew : undefined}
          icon={ClockIcon}
        />
      ) : (
        <List>
          {groupByDay(bookings).map((group) => (
            <List key={group.date} forwardedAs="section" aria-label={dayHeading(group.date, today)}>
              <DayLabel>{dayHeading(group.date, today)}</DayLabel>
              {group.rows.map((b) => (
                <TripCard
                  key={b.id}
                  booking={b}
                  today={today}
                  canEdit={canEdit}
                  canManage={canManage}
                  onOpen={() => setOpenId(b.id)}
                  onCloseTrip={() => props.onCloseTrip(b)}
                  onAssign={() => props.onEdit(b)}
                />
              ))}
            </List>
          ))}
          {props.totalRecords > props.pageSize && (
            <Pagination
              page={props.page}
              totalCount={props.totalRecords}
              pageSize={props.pageSize}
              loading={fetching}
              onPageChange={props.onPageChange}
              onPageSizeChange={props.onPageSizeChange}
            />
          )}
        </List>
      )}

      <TripDetailSheet
        booking={open}
        today={today}
        onClose={() => setOpenId(null)}
        canEdit={canEdit}
        canManage={canManage}
        onCloseTrip={(b) => {
          setOpenId(null);
          props.onCloseTrip(b);
        }}
        onEdit={(b) => {
          setOpenId(null);
          props.onEdit(b);
        }}
        onCancelBooking={(b) => {
          setOpenId(null);
          props.onCancelBooking(b);
        }}
      />
    </Root>
  );
}

interface TripCardProps {
  booking: TripBookingWithDetails;
  today: string;
  canEdit: boolean;
  canManage: boolean;
  onOpen: () => void;
  onCloseTrip: () => void;
  onAssign: () => void;
}

function TripCard({ booking: b, today, canEdit, canManage, onOpen, onCloseTrip, onAssign }: TripCardProps) {
  const phase = tripPhase(b, today);
  const open = phase === "booked" || phase === "on_road" || phase === "ended";
  const due = balanceDue(b);
  const tel = telHref(b.customer_phone);
  const typeLabel = `${getVehicleTypeLabel(b.vehicle_type)}${b.seating_capacity ? ` · ${b.seating_capacity} seats` : ""}`;
  const profit =
    b.status === "completed" && b.amount_received != null && b.total_cost != null
      ? b.amount_received - b.total_cost
      : null;
  const needsDriver = open && !b.driver_id;
  const needsVehicle = open && !b.vehicle_id;

  return (
    <Card forwardedAs="article" data-testid={`trip-card-${b.id}`}>
      <CardMain type="button" onClick={onOpen} aria-label={`${b.from_location} to ${b.to_location}, ${b.customer_name}. Open trip`}>
        <CardTop>
          <Sub>{dateRange(b.start_date, b.end_date)}</Sub>
          {profit != null ? (
            <Profit $loss={profit < 0}>{profit < 0 ? `− ${rupees(-profit)}` : `+ ${rupees(profit)}`}</Profit>
          ) : (
            <Badge variant={PHASE_BADGE[phase]}>{PHASE_LABEL[phase]}</Badge>
          )}
        </CardTop>
        <Route>
          {b.from_location}
          <RouteArrow as={ChevronRightIcon} size={16} aria-hidden="true" />
          {b.to_location}
        </Route>
        <Customer>{b.customer_name}</Customer>
        <Chips>
          {b.vehicles?.vehicle_number && <NumberPlate>{b.vehicles.vehicle_number}</NumberPlate>}
          <Chip>{typeLabel}</Chip>
          {b.drivers?.name && (
            <Chip>
              <UserIcon size={13} />
              {b.drivers.name}
            </Chip>
          )}
          {needsVehicle && (
            <Chip $warn>
              <AlertTriangleIcon size={13} />
              No vehicle yet
            </Chip>
          )}
          {needsDriver && (
            <Chip $warn>
              <AlertTriangleIcon size={13} />
              No driver yet
            </Chip>
          )}
        </Chips>
        {open && due != null && b.quoted_amount ? (
          <Money>
            <DueBar aria-hidden="true">
              <DueFill $paid={Math.min(1, (b.quoted_amount - due) / b.quoted_amount)} />
            </DueBar>
            <DueText>
              <DueAmount>{rupees(due)}</DueAmount> due of {rupees(b.quoted_amount)}
            </DueText>
          </Money>
        ) : profit != null ? (
          <DueText>
            Received {rupees(b.amount_received ?? 0)} · costs {rupees(b.total_cost ?? 0)}
            {b.completed_at ? ` · closed ${formatDate(b.completed_at.slice(0, 10))}` : ""}
          </DueText>
        ) : null}
      </CardMain>
      {open && (tel || (canEdit && phase === "ended") || (canManage && (needsDriver || needsVehicle))) && (
        <Actions>
          {canEdit && phase === "ended" && (
            <Button size="sm" onClick={onCloseTrip} data-testid={`trip-bookings-card-complete-${b.id}`}>
              Close trip
            </Button>
          )}
          {canManage && phase !== "ended" && (needsDriver || needsVehicle) && (
            <Button size="sm" onClick={onAssign} data-testid={`trip-card-assign-${b.id}`}>
              {needsDriver ? "Assign driver" : "Assign vehicle"}
            </Button>
          )}
          {tel && (
            <Button size="sm" variant="outline" asChild>
              <CallLink href={tel} aria-label={`Call ${b.customer_name}`}>
                <PhoneIcon size={16} />
                Call
              </CallLink>
            </Button>
          )}
        </Actions>
      )}
    </Card>
  );
}
