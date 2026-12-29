"use client";

import Link from "next/link";
import { getVehicleTypeLabel } from "@/components/vehiclesPage/vehiclesPage.utils";
import { formatCurrency, telHref } from "@/lib/format";
import { Badge, type BadgeProps } from "@ui/components/badge";
import { BottomSheet } from "@ui/components/bottomSheet";
import { Button } from "@ui/components/button";
import { Anchor } from "@ui/components/anchor";
import { Text } from "@ui/components/text";
import { ListRow } from "@ui/mobile/listRow";
import { BusIcon, CheckIcon, UserIcon } from "@ui/icons";
import type { TripBookingWithDetails } from "./tripBookingsPage.types";
import { statusLabel } from "@/lib/statusLabels";
import { spacedPlate } from "@ui/utils/spacedPlate";
import { PHASE_LABEL, balanceDue, noDriverHint, shortDay, tripDays, tripPhase, type TripPhase } from "./tripBookingsPhone.utils";
import { Bar, BarFill } from "./tripBookingsPhone.styled";
import {
  Body,
  CancelLink,
  Figure,
  Head,
  HeadRow,
  Heading,
  MoneyRow,
  Note,
  Panel,
  PanelTitle,
  Step,
  StepDot,
  StepLabel,
  StepSub,
  Steps,
  Sub,
} from "./tripDetailSheet.styled";

const PHASE_BADGE: Record<TripPhase, BadgeProps["variant"]> = {
  booked: statusLabel("trip", "upcoming", { phone: true }).variant,
  on_road: statusLabel("trip", "on_road", { phone: true }).variant,
  ended: statusLabel("trip", "to_close", { phone: true }).variant,
  completed: statusLabel("trip", "completed", { phone: true }).variant,
  cancelled: statusLabel("trip", "cancelled", { phone: true }).variant,
};

const PHASE_WORD: Record<TripPhase, string> = { ...PHASE_LABEL, booked: "Booked", completed: "Closed" };

const TRIP_TYPE: Record<string, string> = { company_oncall: "on-call trip", external_user: "private trip" };

export interface TripDetailSheetProps {
  booking: TripBookingWithDetails | null;
  today: string;
  onClose: () => void;
  canEdit: boolean;
  canManage: boolean;
  onCloseTrip: (b: TripBookingWithDetails) => void;
  onEdit: (b: TripBookingWithDetails) => void;
  onAssignDriver: (b: TripBookingWithDetails) => void;
  onAssignVehicle: (b: TripBookingWithDetails) => void;
  onCancelBooking: (b: TripBookingWithDetails) => void;
}

/**
 * One trip on a phone: where it stands (Booked → On road → Ends → Closed),
 * the customer, vehicle and driver as one card of rows with call buttons,
 * the money, the notes, and the next step at the bottom.
 */
export function TripDetailSheet({ booking: b, today, onClose, canEdit, canManage, onCloseTrip, onEdit, onAssignDriver, onAssignVehicle, onCancelBooking }: TripDetailSheetProps) {
  if (!b) return null;
  const phase = tripPhase(b, today);
  const open = phase === "booked" || phase === "on_road" || phase === "ended";
  const due = balanceDue(b);
  const customerTel = telHref(b.customer_phone);
  const driverTel = telHref(b.drivers?.phone);
  const booked = b.created_at ? b.created_at.slice(0, 10) : null;
  const end = b.end_date && b.end_date > b.start_date ? b.end_date : b.start_date;
  const days = tripDays(b.start_date, b.end_date);
  const closedOn = b.completed_at?.slice(0, 10) ?? null;
  const profit =
    b.status === "completed" && b.amount_received != null && b.total_cost != null ? b.amount_received - b.total_cost : null;

  const steps: { key: string; label: string; sub: string; state: "done" | "now" | "todo" }[] = [
    { key: "booked", label: "Booked", sub: booked ? shortDay(booked).replace(/^\w+ /, "") : "", state: "done" },
    { key: "road", label: "On road", sub: shortDay(b.start_date).replace(/^\w+ /, ""), state: phase === "booked" ? "todo" : phase === "on_road" ? "now" : "done" },
    { key: "ends", label: "Ends", sub: shortDay(end).replace(/^\w+ /, ""), state: phase === "ended" ? "now" : phase === "completed" ? "done" : "todo" },
    { key: "closed", label: "Closed", sub: closedOn ? shortDay(closedOn).replace(/^\w+ /, "") : "", state: phase === "completed" ? "done" : "todo" },
  ];

  const callButton = customerTel && open && (
    <Button variant="secondary" size="lg" fullWidth asChild>
      <Anchor href={customerTel} aria-label={`Call ${b.customer_name}`}>
        Call
      </Anchor>
    </Button>
  );
  const footer =
    open && (canEdit || canManage) ? (
      <>
        {callButton}
        {canEdit && phase === "ended" ? (
          <Button size="lg" fullWidth onClick={() => onCloseTrip(b)} data-testid={`trip-sheet-close-${b.id}`}>
            Close trip
          </Button>
        ) : canManage ? (
          <Button size="lg" fullWidth onClick={() => onEdit(b)} data-testid={`trip-sheet-edit-${b.id}`}>
            Edit booking
          </Button>
        ) : canEdit ? (
          <Button size="lg" fullWidth onClick={() => onCloseTrip(b)} data-testid={`trip-sheet-close-${b.id}`}>
            Close trip
          </Button>
        ) : null}
      </>
    ) : phase === "completed" && canManage ? (
      <Button variant="secondary" size="lg" fullWidth onClick={() => onEdit(b)} data-testid={`trip-sheet-edit-${b.id}`}>
        Edit costs and money
      </Button>
    ) : callButton || undefined;

  return (
    <BottomSheet open onClose={onClose} title="Trip" footer={footer}>
      <Body data-testid={`trip-sheet-${b.id}`}>
        <Head>
          <HeadRow>
            <Text>
              {shortDay(b.start_date)}
              {end !== b.start_date ? ` – ${shortDay(end)}` : ""} · {days === 1 ? "one day" : `${days} days`}
            </Text>
            <Badge variant={PHASE_BADGE[phase]}>{PHASE_WORD[phase]}</Badge>
          </HeadRow>
          <Heading level={2}>
            {b.from_location} → {b.to_location}
          </Heading>
          <Sub>
            {[
              getVehicleTypeLabel(b.vehicle_type),
              b.seating_capacity ? `${b.seating_capacity} seats` : null,
              b.trip_type ? TRIP_TYPE[b.trip_type] : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </Sub>
        </Head>

        {phase !== "cancelled" && (
          <Panel>
            <Steps aria-label="Trip progress">
              {steps.map((s, i) => (
                <Step
                  key={s.key}
                  $state={s.state}
                  $first={i === 0}
                  $doneBefore={s.state !== "todo"}
                  aria-current={s.state === "now" ? "step" : undefined}
                >
                  <StepDot $state={s.state}>{s.state === "done" && <CheckIcon size={14} />}</StepDot>
                  <StepLabel>{s.label}</StepLabel>
                  {s.sub && <StepSub>{s.sub}</StepSub>}
                </Step>
              ))}
            </Steps>
          </Panel>
        )}

        <Panel $flush>
          <ListRow
            initials={b.customer_name}
            tone="violet"
            title={b.customer_name}
            lines={[`Customer${b.customer_phone ? ` · ${b.customer_phone}` : ""}`]}
            callHref={customerTel}
            callLabel={b.customer_name}
          />
          <ListRow
            icon={<BusIcon size={20} />}
            tone="primary"
            title={b.vehicles?.vehicle_number ? spacedPlate(b.vehicles.vehicle_number) : phase === "booked" ? "No vehicle yet" : "No vehicle"}
            lines={[
              [b.vehicles ? [b.vehicles.company, b.vehicles.model].filter(Boolean).join(" ") : getVehicleTypeLabel(b.vehicle_type), b.seating_capacity ? `${b.seating_capacity} seats` : null]
                .filter(Boolean)
                .join(" · "),
            ]}
            href={b.vehicle_id ? `/admin/vehicles/${b.vehicle_id}` : undefined}
            linkAs={Link}
            actions={
              !b.vehicle_id && open && canManage ? (
                <Button variant="tonal" size="sm" aria-label="Assign a vehicle" data-testid="trip-sheet-assign-vehicle" onClick={() => onAssignVehicle(b)}>
                  Assign
                </Button>
              ) : undefined
            }
          />
          <ListRow
            initials={b.drivers?.name ?? undefined}
            icon={b.drivers?.name ? undefined : <UserIcon size={20} />}
            tone={b.drivers?.name ? "success" : "warning"}
            title={b.drivers?.name ?? (phase === "booked" ? "No driver yet" : "No driver")}
            lines={[b.drivers?.name ? "Driver" : open ? { content: noDriverHint(phase), tone: "warning" } : null]}
            callHref={driverTel}
            callLabel={b.drivers?.name ?? "driver"}
            actions={
              !b.drivers?.name && open && canManage ? (
                <Button variant="tonal" size="sm" aria-label="Assign a driver" onClick={() => onAssignDriver(b)}>
                  Assign
                </Button>
              ) : undefined
            }
          />
        </Panel>

        {profit != null ? (
          <Panel>
            <PanelTitle>Money</PanelTitle>
            <MoneyRow>
              <Text>Received</Text>
              <Text>{formatCurrency(b.amount_received ?? 0)}</Text>
            </MoneyRow>
            <MoneyRow>
              <Text>Costs</Text>
              <Figure $tone="danger">− {formatCurrency(b.total_cost ?? 0)}</Figure>
            </MoneyRow>
            <MoneyRow $total>
              <Text>{profit < 0 ? "Loss" : "Profit"}</Text>
              <Figure $tone={profit < 0 ? "danger" : "success"}>
                {profit < 0 ? `− ${formatCurrency(-profit)}` : `+ ${formatCurrency(profit)}`}
              </Figure>
            </MoneyRow>
          </Panel>
        ) : open && due != null && b.quoted_amount ? (
          <Panel>
            <PanelTitle>Money</PanelTitle>
            <MoneyRow>
              <Text>Price agreed</Text>
              <Text>{formatCurrency(b.quoted_amount)}</Text>
            </MoneyRow>
            <MoneyRow>
              <Text>Advance received</Text>
              <Figure $tone={b.advance_amount ? "success" : undefined}>
                {b.advance_amount ? `− ${formatCurrency(b.advance_amount)}` : "None"}
              </Figure>
            </MoneyRow>
            <MoneyRow $total>
              <Text>To collect</Text>
              <Text>{formatCurrency(due)}</Text>
            </MoneyRow>
            <Bar aria-hidden="true">
              <BarFill $paid={Math.min(1, (b.quoted_amount - due) / b.quoted_amount)} />
            </Bar>
          </Panel>
        ) : null}

        {b.notes && (
          <Panel>
            <PanelTitle>Notes</PanelTitle>
            <Note>{b.notes}</Note>
          </Panel>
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
