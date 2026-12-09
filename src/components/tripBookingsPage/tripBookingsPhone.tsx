"use client";

import { keepParts } from "@ui/utils/keepParts";
import { PhoneSearch } from "@ui/mobile/phoneSearch";
import { useState } from "react";
import { getVehicleTypeLabel } from "@/components/vehiclesPage/vehiclesPage.utils";
import { formatCurrency } from "@/lib/format";
import { PhoneBarButton } from "@ui/components/floatingActionButton";
import { Input } from "@ui/components/input";
import { Pagination } from "@ui/components/pagination";
import { RefreshRail } from "@ui/components/refreshRail";
import { SegmentedControl } from "@ui/components/segmentedControl";
import { Skeleton } from "@ui/components/skeleton";
import { EmptyState } from "@ui/patterns/emptyState";
import { ErrorState } from "@ui/patterns/errorState";
import { DateTile } from "@ui/mobile/dateTile";
import { IconTile } from "@ui/mobile/iconTile";
import { AlertTriangleIcon, CheckIcon, ChevronRightIcon, ClockIcon, PhoneIcon, PlusIcon, SearchIcon, SlidersHorizontalIcon } from "@ui/icons";
import { TripDetailSheet } from "./tripDetailSheet";
import type { TripBookingSummary, TripBookingWithDetails } from "./tripBookingsPage.types";
import {
  balanceDue,
  groupTrips,
  spacedPlate,
  statusLine,
  telHref,
  tripDays,
  tripPhase,
  type TripTab,
} from "./tripBookingsPhone.utils";
import {
  ActionButton,
  Amount,
  AmountWord,
  Arrow,
  AttentionCard,
  AttentionSub,
  AttentionText,
  AttentionTitle,
  Bar,
  BarFill,
  CallButton,
  Card,
  CardMain,
  Chevron,
  Customer,
  Fact,
  FactLabel,
  FactSub,
  FactValue,
  Facts,
  GroupLabel,
  Head,
  List,
  MoneyBox,
  MoneyLine,
  MoneySub,
  PaidInFull,
  RecordCard,
  RecordSub,
  RecordText,
  RecordTitle,
  Root,
  Route,
  ShowButton,
  SkeletonCard,
  SkeletonLines,
  SkeletonRow,
  Status,
  Tools,
} from "./tripBookingsPhone.styled";

// Paise show when there are any, so the figures on a card add up.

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

  const count = (n: number) => (summaryLoaded && n > 0 ? n : undefined);
  const tabs = [
    { key: "upcoming", label: "Upcoming", count: count(summary.upcomingCount) },
    { key: "to_close", label: "To close", count: count(summary.overdueCount) },
    { key: "completed", label: "Done" },
  ];

  return (
    <Root data-testid="trip-bookings-phone">
      <SegmentedControl
        items={tabs}
        value={tab ?? ""}
        onValueChange={(v) => onTabChange(v as TripTab)}
        idPrefix="trips-phone"
        aria-label="Show"
        fullWidth
      />
      <RefreshRail active={fetching && !firstLoad} label="Refreshing trips" />

      {tab === "upcoming" && summaryLoaded && summary.overdueCount > 0 && (
        <AttentionCard>
          <AlertTriangleIcon size={20} />
          <AttentionText>
            <AttentionTitle>
              {summary.overdueCount} {summary.overdueCount === 1 ? "trip" : "trips"} to close
            </AttentionTitle>
            <AttentionSub>Add its costs and money received</AttentionSub>
          </AttentionText>
          <ShowButton type="button" onClick={() => onTabChange("to_close")}>
            Show
          </ShowButton>
        </AttentionCard>
      )}

      {tab === "completed" && canEdit && (
        <RecordCard type="button" onClick={props.onRecordUnbooked} data-testid="trip-bookings-record-unbooked">
          <IconTile icon={<PlusIcon size={20} />} tone="success" />
          <RecordText>
            <RecordTitle>Record a completed trip</RecordTitle>
            <RecordSub>For a trip that was never booked</RecordSub>
          </RecordText>
          <Chevron>
            <ChevronRightIcon size={18} />
          </Chevron>
        </RecordCard>
      )}

      <PhoneBarButton
        label={props.activeFilterCount > 0 ? `Filters, ${props.activeFilterCount} on` : "Filters"}
        icon={<SlidersHorizontalIcon size={22} />}
        count={props.activeFilterCount}
        onClick={props.onOpenFilters}
        testId="trip-bookings-filters-phone"
      />
      <Tools>
        <PhoneSearch label="Search trips" active={props.searchText !== ""} onCancel={props.onSearchClear} testId="trip-bookings-search-phone">
        <Input
          data-testid="trip-bookings-search-input"
          placeholder="Search customer"
          value={props.searchText}
          onChange={(e) => props.onSearchChange(e.target.value)}
          clearable
          clearLabel="Clear search"
          onClear={props.onSearchClear}
          icon={<SearchIcon size={16} />}
          aria-label="Search customer or phone"
        />
        </PhoneSearch>
      </Tools>

      {error && bookings.length === 0 && !fetching ? (
        <ErrorState title="Couldn't load trips" description={error} onRetry={props.onRetry} />
      ) : firstLoad ? (
        <List aria-busy="true" aria-label="Loading trips">
          <Skeleton width="6rem" height="0.875rem" />
          {[0, 1, 2].map((i) => (
            <SkeletonCard key={i} aria-hidden="true">
              <SkeletonRow>
                <Skeleton width="3.25rem" height="3.625rem" borderRadius="var(--m-radius-icon)" />
                <SkeletonLines>
                  <Skeleton width="45%" height="0.8125rem" />
                  <Skeleton width="80%" height="1.125rem" />
                  <Skeleton width="55%" height="0.875rem" />
                </SkeletonLines>
              </SkeletonRow>
              <SkeletonRow>
                <SkeletonLines>
                  <Skeleton width="60%" height="0.75rem" />
                  <Skeleton width="80%" height="1rem" />
                </SkeletonLines>
                <SkeletonLines>
                  <Skeleton width="60%" height="0.75rem" />
                  <Skeleton width="80%" height="1rem" />
                </SkeletonLines>
              </SkeletonRow>
              <Skeleton width="100%" height="3.5rem" borderRadius="var(--m-radius-icon)" />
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
          {groupTrips(bookings, today, tab).map((group) => (
            <List key={group.heading} forwardedAs="section" aria-label={group.heading}>
              <GroupLabel>{group.heading}</GroupLabel>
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

/**
 * One trip: a calendar leaf, what happens next in colour, the route and the
 * customer (call beside them), vehicle and driver side by side, the money
 * box, and the one action the trip needs, only when it needs it.
 */
export function TripCard({ booking: b, today, canEdit, canManage, onOpen, onCloseTrip, onAssign }: TripCardProps) {
  const phase = tripPhase(b, today);
  const open = phase === "booked" || phase === "on_road" || phase === "ended";
  const status = statusLine(b, today);
  const due = balanceDue(b);
  const tel = open ? telHref(b.customer_phone) : null;
  const days = tripDays(b.start_date, b.end_date);
  const typeLabel = `${getVehicleTypeLabel(b.vehicle_type)}${b.seating_capacity ? ` · ${b.seating_capacity} seats` : ""}`;
  const profit =
    b.status === "completed" && b.amount_received != null && b.total_cost != null ? b.amount_received - b.total_cost : null;
  const needsDriver = open && !b.driver_id;
  const needsVehicle = open && !b.vehicle_id;
  const tileTone = phase === "booked" && b.start_date === today ? "success" : status.tone;

  return (
    <Card forwardedAs="article" data-testid={`trip-card-${b.id}`} $quiet={phase === "cancelled"}>
      <CardMain type="button" $call={!!tel} onClick={onOpen} aria-label={`${b.from_location} to ${b.to_location}, ${b.customer_name}. Open trip`}>
        <DateTile date={b.start_date} tone={tileTone} />
        <Head>
          <Status $tone={status.tone}>{status.text}</Status>
          <Route>
            {b.from_location}
            <Arrow aria-hidden="true">→</Arrow>
            {b.to_location}
          </Route>
          <Customer>
            {keepParts(`${b.customer_name} · ${days} ${days === 1 ? "day" : "days"}`)}
          </Customer>
        </Head>
      </CardMain>
      {tel && (
        <CallButton href={tel} aria-label={`Call ${b.customer_name}`} data-testid={`trip-card-call-${b.id}`}>
          <PhoneIcon size={20} />
        </CallButton>
      )}

      <Facts>
        <Fact>
          <FactLabel>Vehicle</FactLabel>
          {b.vehicles?.vehicle_number ? (
            <FactValue>{spacedPlate(b.vehicles.vehicle_number)}</FactValue>
          ) : (
            <FactValue $warn={needsVehicle}>Not assigned</FactValue>
          )}
          <FactSub>{typeLabel}</FactSub>
        </Fact>
        <Fact>
          <FactLabel>Driver</FactLabel>
          {b.drivers?.name ? (
            <FactValue>{b.drivers.name}</FactValue>
          ) : (
            <>
              <FactValue $warn={needsDriver}>Not assigned</FactValue>
              {needsDriver && <FactSub>Assign before the trip</FactSub>}
            </>
          )}
        </Fact>
      </Facts>

      {profit != null ? (
        <MoneyBox>
          <MoneyLine>
            <Amount $tone={profit < 0 ? "danger" : "success"}>
              {profit < 0 ? `− ${formatCurrency(-profit)}` : `+ ${formatCurrency(profit)}`}
              <AmountWord>{profit < 0 ? "loss" : "profit"}</AmountWord>
            </Amount>
            <MoneySub>
              Got {formatCurrency(b.amount_received ?? 0)} · spent {formatCurrency(b.total_cost ?? 0)}
            </MoneySub>
          </MoneyLine>
        </MoneyBox>
      ) : open && due != null && b.quoted_amount ? (
        due === 0 ? (
          <MoneyBox>
            <MoneyLine>
              <PaidInFull>
                <CheckIcon size={16} />
                Paid in full
              </PaidInFull>
              <Amount>{formatCurrency(b.quoted_amount)}</Amount>
            </MoneyLine>
          </MoneyBox>
        ) : (
          <MoneyBox>
            <MoneyLine>
              <Amount>
                {formatCurrency(due)}
                <AmountWord>to collect</AmountWord>
              </Amount>
              <MoneySub>
                {b.advance_amount ? `${formatCurrency(b.advance_amount)} advance` : "No advance"} · of {formatCurrency(b.quoted_amount)}
              </MoneySub>
            </MoneyLine>
            <Bar aria-hidden="true">
              <BarFill $paid={Math.min(1, (b.quoted_amount - due) / b.quoted_amount)} />
            </Bar>
          </MoneyBox>
        )
      ) : null}

      {canEdit && phase === "ended" ? (
        <ActionButton type="button" $tone="primary" onClick={onCloseTrip} data-testid={`trip-bookings-card-complete-${b.id}`}>
          Close trip · add costs
        </ActionButton>
      ) : canManage && open && (needsDriver || needsVehicle) ? (
        <ActionButton type="button" $tone="warning" onClick={onAssign} data-testid={`trip-card-assign-${b.id}`}>
          {needsDriver ? "Assign a driver" : "Assign a vehicle"}
        </ActionButton>
      ) : null}
    </Card>
  );
}
