"use client";

import Link from "next/link";
import { getVehicleTypeLabel } from "@/components/vehiclesPage/vehiclesPage.utils";
import { formatCurrency } from "@/lib/format";
import { Alert } from "@ui/components/alert";
import { Badge } from "@ui/components/badge";
import { Button } from "@ui/components/button";
import { CopyButton } from "@ui/components/copyButton";
import { Modal } from "@ui/components/modal";
import { NameLink } from "@ui/components/twoLine";
import { FactList, FactRow, FigureBox } from "@ui/patterns/recordParts";
import { BusIcon, CalendarIcon, FileTextIcon, UserCogIcon, UserIcon } from "@ui/icons";
import { plateText } from "@ui/utils/spacedPlate";
import type { TripBookingWithDetails } from "./tripBookingsPage.types";
import { balanceDue, noDriverHint, shortDay, statusLine, tripDays, tripPhase } from "./tripBookingsPhone.utils";
import { desktopPhase } from "./tripBookingsDesktop.utils";
import { DangerButton, GrowButton, PanelBody, PanelFoot, PhaseLine } from "./tripBookingsDesktop.styled";

const TRIP_TYPE: Record<string, string> = { company_oncall: "Company on-call", external_user: "External customer" };

export interface TripPanelProps {
  booking: TripBookingWithDetails | null;
  today: string;
  onClose: () => void;
  canEdit: boolean;
  canManage: boolean;
  onCloseTrip: (b: TripBookingWithDetails) => void;
  onEdit: (b: TripBookingWithDetails) => void;
  onCancelBooking: (b: TripBookingWithDetails) => void;
  onBookAgain: (b: TripBookingWithDetails) => void;
}

/** One trip beside the list on a desktop: who, when, which vehicle and driver, the money, and what to do next. */
export function TripPanel({ booking: b, today, onClose, canEdit, canManage, onCloseTrip, onEdit, onCancelBooking, onBookAgain }: TripPanelProps) {
  if (!b) return null;
  const phase = tripPhase(b, today);
  const { label, variant } = desktopPhase(phase);
  const open = b.status === "confirmed";
  const due = balanceDue(b);
  const days = tripDays(b.start_date, b.end_date);
  const last = b.end_date && b.end_date > b.start_date ? b.end_date : null;
  const profit = b.status === "completed" && b.amount_received != null && b.total_cost != null ? b.amount_received - b.total_cost : null;
  const costs = b.cost_items ?? [];

  const buttons = open ? (
    <>
      {canEdit && (
        <GrowButton onClick={() => onCloseTrip(b)} data-testid={`trip-panel-close-${b.id}`}>
          Close trip
        </GrowButton>
      )}
      {canManage && (
        <Button variant="outline" onClick={() => onEdit(b)} data-testid={`trip-panel-edit-${b.id}`}>
          Edit
        </Button>
      )}
      {canManage && (
        <DangerButton variant="outline" onClick={() => onCancelBooking(b)} data-testid={`trip-panel-cancel-${b.id}`}>
          Cancel booking
        </DangerButton>
      )}
    </>
  ) : b.status === "completed" ? (
    canManage && (
      <Button variant="outline" onClick={() => onEdit(b)} data-testid={`trip-panel-edit-${b.id}`}>
        Correct the amounts
      </Button>
    )
  ) : (
    canEdit && (
      <Button variant="outline" onClick={() => onBookAgain(b)} data-testid={`trip-panel-again-${b.id}`}>
        Book it again
      </Button>
    )
  );

  return (
    <Modal
      open
      onOpenChange={(next) => !next && onClose()}
      placement="right"
      width={480}
      title={`${b.from_location} → ${b.to_location}`}
      description={
        <PhaseLine>
          <Badge variant={variant}>{label}</Badge>
          {open && phase !== "booked" && statusLine(b, today).text !== label ? statusLine(b, today).text : null}
          {phase === "booked" ? statusLine(b, today).text : null}
        </PhaseLine>
      }
      footer={buttons ? <PanelFoot>{buttons}</PanelFoot> : undefined}
    >
      <PanelBody data-testid={`trip-panel-${b.id}`}>
        <FactList>
          <FactRow
            icon={<UserIcon />}
            title={b.customer_name}
            sub={b.customer_phone ?? "No phone number"}
            action={b.customer_phone ? <CopyButton value={b.customer_phone} label={`Copy ${b.customer_name}'s number`} /> : undefined}
          />
          <FactRow
            icon={<CalendarIcon />}
            title={last ? `${shortDay(b.start_date)} – ${shortDay(last)}` : shortDay(b.start_date)}
            sub={days === 1 ? "1 day" : `${days} days`}
          />
          <FactRow
            icon={<BusIcon />}
            title={
              b.vehicles?.vehicle_number ? (
                <NameLink href={`/admin/vehicles/${b.vehicle_id}`} linkAs={Link}>
                  {plateText(b.vehicles.vehicle_number)}
                </NameLink>
              ) : phase === "booked" ? (
                "No vehicle yet"
              ) : (
                "No vehicle"
              )
            }
            sub={[getVehicleTypeLabel(b.vehicle_type), b.seating_capacity ? `${b.seating_capacity} seats` : null, b.trip_type ? TRIP_TYPE[b.trip_type] : null].filter(Boolean).join(", ")}
            action={
              !b.vehicle_id && open && canManage ? (
                <Button variant="outline" size="sm" aria-label="Assign a vehicle" onClick={() => onEdit(b)}>
                  Assign
                </Button>
              ) : undefined
            }
          />
          <FactRow
            icon={<UserCogIcon />}
            title={b.drivers?.name ?? (phase === "booked" ? "No driver yet" : "No driver")}
            sub={b.drivers?.name ? (b.drivers.phone ?? "No phone number") : open ? noDriverHint(phase) : undefined}
            subTone={!b.drivers?.name && open ? "warning" : undefined}
            action={
              b.drivers?.phone ? (
                <CopyButton value={b.drivers.phone} label={`Copy ${b.drivers.name}'s number`} />
              ) : !b.drivers?.name && open && canManage ? (
                <Button variant="outline" size="sm" aria-label="Assign a driver" onClick={() => onEdit(b)}>
                  Assign
                </Button>
              ) : undefined
            }
          />
          {b.notes && <FactRow icon={<FileTextIcon />} title="Notes" sub={b.notes} />}
        </FactList>

        {profit != null ? (
          <FigureBox
            data-testid="trip-panel-money"
            lines={[
              { label: "Received", value: formatCurrency(b.amount_received ?? 0) },
              ...costs.map((c) => ({ label: c.label, value: `− ${formatCurrency(c.amount)}` })),
              costs.length === 0 && { label: "Costs", value: `− ${formatCurrency(b.total_cost ?? 0)}` },
              { label: profit < 0 ? "Loss" : "Profit", value: formatCurrency(Math.abs(profit)), tone: profit < 0 ? "danger" : "success", total: true },
            ]}
          />
        ) : open ? (
          <FigureBox
            data-testid="trip-panel-money"
            lines={[
              { label: "Price agreed", value: b.quoted_amount != null ? formatCurrency(b.quoted_amount) : "Not set" },
              { label: "Advance received", value: b.advance_amount ? formatCurrency(b.advance_amount) : "None" },
              due != null && { label: "Still to collect", value: formatCurrency(due), tone: due > 0 ? "danger" : undefined },
            ]}
          />
        ) : b.status === "cancelled" && b.advance_amount > 0 ? (
          <Alert tone="warning">You hold {formatCurrency(b.advance_amount)} as advance. Settle it with the customer.</Alert>
        ) : null}
      </PanelBody>
    </Modal>
  );
}
