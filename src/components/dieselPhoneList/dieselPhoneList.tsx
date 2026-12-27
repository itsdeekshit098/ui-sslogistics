"use client";

import { useState } from "react";
import type { DieselRecordWithVehicle } from "@/app/admin/diesel-records/dieselRecords.types";
import { spacedPlate } from "@ui/utils/spacedPlate";
import { dayHeading, shortDay } from "@/components/tripBookingsPage/tripBookingsPhone.utils";
import { formatCurrency, formatCurrencyPrecise } from "@/lib/format";
import { SpokenOnly } from "@/components/phoneList";
import { ListRow } from "@ui/mobile/listRow";
import { BottomSheet } from "@ui/components/bottomSheet";
import { Box } from "@ui/components/box";
import { Button } from "@ui/components/button";
import { NumberPlate } from "@ui/components/numberPlate";
import { Skeleton } from "@ui/components/skeleton";
import { AlertTriangleIcon, FuelIcon, PencilIcon, Trash2Icon } from "@ui/icons";
import { fillBadge, fillDateTime, fillWhoLine, groupByFillDay, mileageTone } from "./dieselPhoneList.utils";
import {
  DayLabel,
  Detail,
  DetailGrid,
  DetailLabel,
  DetailValue,
  Group,
  Hint,
  Main,
  Note,
  Right,
  Row,
  Rows,
  SheetHead,
  SheetTitle,
  SkeletonRow,
  Sub,
  Warning,
} from "./dieselPhoneList.styled";

export interface DieselPhoneListProps {
  records: DieselRecordWithVehicle[];
  today: string;
  /** Every vehicle is listed (show each fill's plate) or one was chosen. */
  allVehicles: boolean;
  canManage: boolean;
  getWarnings: (r: DieselRecordWithVehicle) => string[];
  onEdit: (r: DieselRecordWithVehicle) => void;
  onDelete: (r: DieselRecordWithVehicle) => void;
  onPickVehicle: (vehicleId: number) => void;
}


/**
 * Diesel fills on a phone: one compact row each under its day, with the
 * vehicle's plate, litres, full or partial, driver, time, amount and the
 * cycle's mileage (red when more than 10% under what the vehicle should do).
 * A row opens the whole record in a sheet, with Edit and Delete.
 */
export function DieselPhoneList({ records, today, allVehicles, canManage, getWarnings, onEdit, onDelete, onPickVehicle }: DieselPhoneListProps) {
  const [openId, setOpenId] = useState<number | null>(null);
  const open = records.find((r) => r.id === openId) ?? null;

  return (
    <>
      {groupByFillDay(records).map((group) => (
        <Group key={group.date} forwardedAs="section" aria-label={dayHeading(group.date, today)}>
          <DayLabel>{dayHeading(group.date, today)}</DayLabel>
          <Rows>
            {group.rows.map((r) => {
              const { time } = fillDateTime(r.fill_date);
              const warnings = getWarnings(r);
              const tone = mileageTone(r);
              return (
                <Row key={r.id}>
                  <ListRow
                    testId={`diesel-row-${r.id}`}
                    onClick={() => setOpenId(r.id)}
                    chevron={false}
                    icon={<FuelIcon size={20} />}
                    tone="orange"
                    title={allVehicles && r.vehicles?.vehicle_number ? spacedPlate(r.vehicles.vehicle_number) : time}
                    lines={[
                      fillWhoLine(r),
                      `${r.fuel_litres} L × ${formatCurrencyPrecise(r.price_per_l)}`,
                      ...warnings.map((w) => ({ content: w, tone: "danger" as const })),
                    ]}
                    amount={formatCurrency(r.amount)}
                    badge={
                      fillBadge(r) === "not-full"
                        ? { label: "Not full", variant: "secondary" }
                        : fillBadge(r) === "mileage"
                          ? {
                              label: (
                                <>
                                  {r.kml} km/L
                                  {tone === "low" && <SpokenOnly> · low</SpokenOnly>}
                                </>
                              ),
                              variant: tone === "low" ? "destructive-subtle" : "success-subtle",
                            }
                          : null
                    }
                  />
                </Row>
              );
            })}
          </Rows>
        </Group>
      ))}

      <BottomSheet
        open={!!open}
        onClose={() => setOpenId(null)}
        title="Diesel fill"
        footer={
          open && canManage ? (
            <>
              <Button
                variant="outline"
                size="lg"
                onClick={() => {
                  setOpenId(null);
                  onDelete(open);
                }}
                icon={<Trash2Icon size={16} />}
                data-testid={`admin-diesel-mobile-delete-${open.id}`}
              >
                Delete
              </Button>
              <Button
                size="lg"
                fullWidth
                onClick={() => {
                  setOpenId(null);
                  onEdit(open);
                }}
                icon={<PencilIcon size={16} />}
                data-testid={`admin-diesel-mobile-edit-${open.id}`}
              >
                Edit
              </Button>
            </>
          ) : undefined
        }
      >
        {open && <FillDetail r={open} warnings={getWarnings(open)} onPickVehicle={(id) => { setOpenId(null); onPickVehicle(id); }} />}
      </BottomSheet>
    </>
  );
}

/** First load: one day's rows in the list's own shape. */
export function DieselPhoneSkeleton() {
  return (
    <Group aria-hidden="true">
      <Skeleton width="7rem" height="0.8125rem" />
      <Rows forwardedAs="div">
        {[0, 1, 2, 3, 4].map((i) => (
          <SkeletonRow key={i}>
            <Main>
              <Skeleton width="7rem" height="1.5rem" borderRadius="0.25rem" />
              <Skeleton width="12rem" height="0.8125rem" />
            </Main>
            <Right>
              <Skeleton width="4.5rem" height="0.9375rem" />
              <Skeleton width="3.5rem" height="0.75rem" />
            </Right>
          </SkeletonRow>
        ))}
      </Rows>
    </Group>
  );
}

function FillDetail({ r, warnings, onPickVehicle }: { r: DieselRecordWithVehicle; warnings: string[]; onPickVehicle: (id: number) => void }) {
  const { date, time } = fillDateTime(r.fill_date);
  const val = (v: number | null | undefined, unit = "") => (v == null ? "—" : `${v.toLocaleString("en-IN")}${unit}`);
  const items: [string, string][] = [
    ["Fuel", `${r.fuel_litres} L at ${formatCurrency(r.price_per_l)}`],
    ["Driver", r.driver_name],
    ["Odometer", val(r.current_odo, " km")],
    ["Distance", val(r.distance, " km")],
    ["Mileage", r.kml == null ? (r.cycle_status === "open" ? "Cycle open" : "—") : `${r.kml} km/L`],
    ["Expected", val(r.expected_kml, " km/L")],
    ["Cycle", `No. ${r.cycle_id} · ${r.cycle_status === "open" ? "open" : "closed"}`],
    ["Cycle total", r.cycle_distance == null ? "—" : `${val(r.cycle_distance, " km")} on ${val(r.cycle_fuel, " L")}`],
    ["Cost per km", r.cost_per_km == null ? "—" : formatCurrency(r.cost_per_km)],
    ["Paid by", r.payment_method || "—"],
    ["Station", r.station || "—"],
    ["Receipt", r.receipt_number || "—"],
  ];
  return (
    <Detail>
      <SheetHead>
        {r.vehicles?.vehicle_number && (
          <Hint type="button" onClick={() => onPickVehicle(r.vehicle_id)} aria-label={`Show only ${r.vehicles.vehicle_number}`}>
            <NumberPlate>{r.vehicles.vehicle_number}</NumberPlate>
          </Hint>
        )}
        <Sub>
          {shortDay(date)} · {time} · {r.fill_type === "full" ? "Full tank" : "Partial"}
        </Sub>
      </SheetHead>
      <SheetTitle>{formatCurrency(r.amount)}</SheetTitle>
      {warnings.map((w) => (
        <Warning key={w}>
          <AlertTriangleIcon size={14} />
          {w}
        </Warning>
      ))}
      <DetailGrid>
        {items.map(([label, value]) => (
          <Box key={label}>
            <DetailLabel>{label}</DetailLabel>
            <DetailValue>{value}</DetailValue>
          </Box>
        ))}
      </DetailGrid>
      {r.notes && (
        <Box>
          <DetailLabel>Notes</DetailLabel>
          <Note>{r.notes}</Note>
        </Box>
      )}
    </Detail>
  );
}
