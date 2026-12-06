"use client";

import { getVehicleTypeLabel } from "@/components/vehiclesPage/vehiclesPage.utils";
import { formatCurrency, formatDate } from "@/lib/format";
import { Badge, type BadgeProps } from "@ui/components/badge";
import { BottomSheet } from "@ui/components/bottomSheet";
import { Button } from "@ui/components/button";
import { NumberPlate } from "@ui/components/numberPlate";
import { Text } from "@ui/components/text";
import { AlertTriangleIcon, ChevronRightIcon, PhoneIcon, UserIcon } from "@ui/icons";
import type { TripBookingWithDetails } from "./tripBookingsPage.types";
import { PHASE_LABEL, balanceDue, dateRange, shortDay, telHref, tripPhase, type TripPhase } from "./tripBookingsPhone.utils";
import { CallLink, Chip, DueBar, DueFill, RouteArrow } from "./tripBookingsPhone.styled";
import {
  Body,
  CancelLink,
  Heading,
  HeadRow,
  Lead,
  MoneyFigure,
  MoneyRow,
  Note,
  Person,
  PersonName,
  PersonSub,
  PersonText,
  Section,
  SectionTitle,
  Step,
  StepDot,
  StepLabel,
  StepSub,
  Steps,
  Sub,
  VehicleRow,
} from "./tripDetailSheet.styled";

const PHASE_BADGE: Record<TripPhase, BadgeProps["variant"]> = {
  booked: "secondary",
  on_road: "info-subtle",
  ended: "warning-subtle",
  completed: "success-subtle",
  cancelled: "destructive-subtle",
};

// Paise show when there are any, so the figures on a card add up.
const rupees = (v: number) => formatCurrency(v);

export interface TripDetailSheetProps {
  booking: TripBookingWithDetails | null;
  today: string;
  onClose: () => void;
  canEdit: boolean;
  canManage: boolean;
  onCloseTrip: (b: TripBookingWithDetails) => void;
  onEdit: (b: TripBookingWithDetails) => void;
  onCancelBooking: (b: TripBookingWithDetails) => void;
}

/**
 * One trip on a phone: where it stands (Booked → On the road → Ends →
 * Closed), who to call, the vehicle and driver, the money, and the next
 * step as the one button at the bottom.
 */
export function TripDetailSheet({ booking: b, today, onClose, canEdit, canManage, onCloseTrip, onEdit, onCancelBooking }: TripDetailSheetProps) {
  if (!b) return null;
  const phase = tripPhase(b, today);
  const open = phase === "booked" || phase === "on_road" || phase === "ended";
  const due = balanceDue(b);
  const customerTel = telHref(b.customer_phone);
  const driverTel = telHref(b.drivers?.phone);
  const booked = b.created_at ? b.created_at.slice(0, 10) : null;
  const end = b.end_date && b.end_date > b.start_date ? b.end_date : b.start_date;
  const profit =
    b.status === "completed" && b.amount_received != null && b.total_cost != null ? b.amount_received - b.total_cost : null;

  const steps = [
    { key: "booked", label: "Booked", sub: booked ? shortDay(booked) : "", state: "done" },
    {
      key: "road",
      label: "On the road",
      sub: phase === "booked" ? shortDay(b.start_date) : b.start_date === today ? "since today" : `from ${shortDay(b.start_date)}`,
      state: phase === "booked" ? "todo" : phase === "on_road" ? "now" : "done",
    },
    { key: "ends", label: "Ends", sub: shortDay(end), state: phase === "ended" ? "now" : phase === "completed" ? "done" : "todo" },
    { key: "closed", label: "Closed", sub: "costs and profit", state: phase === "completed" ? "done" : "todo" },
  ] as const;

  const footer =
    open && (canEdit || canManage) ? (
      <>
        {canManage && (
          <Button variant="outline" size="lg" onClick={() => onEdit(b)} data-testid={`trip-sheet-edit-${b.id}`}>
            Edit
          </Button>
        )}
        {canEdit && (
          <Button size="lg" fullWidth onClick={() => onCloseTrip(b)} data-testid={`trip-sheet-close-${b.id}`}>
            Close trip
          </Button>
        )}
      </>
    ) : phase === "completed" && canManage ? (
      <Button variant="outline" size="lg" fullWidth onClick={() => onEdit(b)} data-testid={`trip-sheet-edit-${b.id}`}>
        Edit costs and money
      </Button>
    ) : undefined;

  return (
    <BottomSheet open onClose={onClose} title="Trip" footer={footer}>
      <Body data-testid={`trip-sheet-${b.id}`}>
        <HeadRow>
          <Badge variant={PHASE_BADGE[phase]}>{PHASE_LABEL[phase]}</Badge>
          {booked && <Sub>Booked on {formatDate(booked)}</Sub>}
        </HeadRow>
        <Heading level={2}>
          {b.from_location}
          <RouteArrow as={ChevronRightIcon} size={20} aria-hidden="true" />
          {b.to_location}
        </Heading>
        <Sub>{dateRange(b.start_date, b.end_date)}</Sub>

        {phase !== "cancelled" && (
          <Steps aria-label="Trip progress">
            {steps.map((s) => (
              <Step key={s.key} $state={s.state} aria-current={s.state === "now" ? "step" : undefined}>
                <StepDot $state={s.state} />
                <StepLabel>{s.label}</StepLabel>
                <StepSub>{s.sub}</StepSub>
              </Step>
            ))}
          </Steps>
        )}

        <Section>
          <SectionTitle>Customer</SectionTitle>
          <Person>
            <Lead>
              <UserIcon size={18} />
            </Lead>
            <PersonText>
              <PersonName>{b.customer_name}</PersonName>
              {b.customer_phone && <PersonSub>{b.customer_phone}</PersonSub>}
            </PersonText>
            {customerTel && (
              <Button variant="outline" size="sm" asChild>
                <CallLink href={customerTel} aria-label={`Call ${b.customer_name}`}>
                  <PhoneIcon size={16} />
                  Call
                </CallLink>
              </Button>
            )}
          </Person>
        </Section>

        <Section>
          <SectionTitle>Vehicle and driver</SectionTitle>
          <VehicleRow>
            {b.vehicles?.vehicle_number ? (
              <NumberPlate>{b.vehicles.vehicle_number}</NumberPlate>
            ) : open ? (
              <Chip $warn>
                <AlertTriangleIcon size={13} />
                No vehicle yet
              </Chip>
            ) : null}
            <Sub>
              {b.vehicles ? `${[b.vehicles.company, b.vehicles.model].filter(Boolean).join(" ")} · ` : ""}
              {getVehicleTypeLabel(b.vehicle_type)}
              {b.seating_capacity ? ` · ${b.seating_capacity} seats` : ""}
            </Sub>
          </VehicleRow>
          <Person>
            <Lead>
              <UserIcon size={18} />
            </Lead>
            <PersonText>
              {b.drivers?.name ? (
                <>
                  <PersonName>{b.drivers.name}</PersonName>
                  <PersonSub>Driver{b.drivers.phone ? ` · ${b.drivers.phone}` : ""}</PersonSub>
                </>
              ) : (
                <PersonName $muted>{open ? "No driver yet" : "No driver"}</PersonName>
              )}
            </PersonText>
            {driverTel ? (
              <Button variant="ghost" size="icon" asChild>
                <CallLink href={driverTel} aria-label={`Call ${b.drivers?.name ?? "driver"}`}>
                  <PhoneIcon size={18} />
                </CallLink>
              </Button>
            ) : open && canManage ? (
              <Button variant="ghost" size="sm" onClick={() => onEdit(b)}>
                Assign
              </Button>
            ) : null}
          </Person>
        </Section>

        {profit != null ? (
          <Section>
            <SectionTitle>Money</SectionTitle>
            <MoneyRow>
              <Text>Received</Text>
              <Text>{rupees(b.amount_received ?? 0)}</Text>
            </MoneyRow>
            <MoneyRow>
              <Text>Costs</Text>
              <Text>− {rupees(b.total_cost ?? 0)}</Text>
            </MoneyRow>
            <MoneyRow $total>
              <Text>Profit</Text>
              <MoneyFigure $loss={profit < 0}>{profit < 0 ? `− ${rupees(-profit)}` : rupees(profit)}</MoneyFigure>
            </MoneyRow>
          </Section>
        ) : open && due != null && b.quoted_amount ? (
          <Section>
            <MoneyRow>
              <Text>To collect</Text>
              <Text>quoted {rupees(b.quoted_amount)}</Text>
            </MoneyRow>
            <MoneyFigure $big>{rupees(due)}</MoneyFigure>
            <DueBar aria-hidden="true">
              <DueFill $paid={Math.min(1, (b.quoted_amount - due) / b.quoted_amount)} />
            </DueBar>
            <Sub>{rupees(b.advance_amount || 0)} advance received</Sub>
          </Section>
        ) : null}

        {b.notes && (
          <Section>
            <SectionTitle>Notes</SectionTitle>
            <Note>{b.notes}</Note>
          </Section>
        )}

        {open && canManage && (
          <CancelLink type="button" onClick={() => onCancelBooking(b)} data-testid={`trip-sheet-cancel-${b.id}`}>
            Cancel this booking
          </CancelLink>
        )}
      </Body>
    </BottomSheet>
  );
}
