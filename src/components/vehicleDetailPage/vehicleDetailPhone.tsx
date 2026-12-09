"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { Badge } from "@ui/components/badge";
import { Box } from "@ui/components/box";
import { FloatingActionButton } from "@ui/components/floatingActionButton";
import { Money } from "@ui/components/money";
import { tabPanelProps } from "@ui/components/tabs";
import { SegmentedControl } from "@ui/components/segmentedControl";
import { Button } from "@ui/components/button";
import { ActionBar } from "@ui/mobile/actionBar";
import { FactTile, FactTiles } from "@ui/mobile/factTiles";
import { AlertTriangleIcon, CheckIcon, FuelIcon, LandmarkIcon, RouteIcon, UploadCloudIcon } from "@ui/icons";
import { RowsSkeleton } from "@/components/rowsSkeleton";
import { Head, HeadRow, Page, Panel, TabBody } from "@/components/phoneDetail";
import { PartIcon } from "@/components/phoneList";
import { ListRow } from "@ui/mobile/listRow";
import { repairTitle } from "@/components/repairRecordsPage/repairPhoneRow";
import { formatCurrency, formatDate, labelFromCode } from "@/lib/format";
import { spacedPlate, tripDays } from "@/components/tripBookingsPage/tripBookingsPhone.utils";
import { vehicleStatusBadge } from "@/components/vehiclesPage/vehiclePhoneRow.utils";
import { todayInIndia } from "@/lib/dateOnly";
import type { Vehicle } from "@/components/vehiclesPage/vehiclesPage.types";
import type { DieselRecord } from "@/app/admin/diesel-records/dieselRecords.types";
import type { RepairRecordWithVehicle } from "@/components/repairRecordsPage/repairRecordsPage.types";
import type { Loan } from "@/components/loansPage/loansPage.types";
import type { TripBookingWithDetails } from "@/components/tripBookingsPage/tripBookingsPage.types";
import { daysUntil, ownerLine, paperTiles, shortDay, timeLeft, URGENT_DAYS, vehicleSpecLong } from "./vehicleDetailPhone.utils";
import type { Vehicle as VehicleRecord } from "@/components/vehiclesPage/vehiclesPage.types";
import { Card, CardHead, CardLinks, SeeAll, CardTitle, Empty, OkMark, Owner, PaperGrid, PaperLine, PaperName, PaperTile, Plate, RowLink, Rows, Spec, ToFix } from "./vehicleDetailPhone.styled";

/** "18 Dec", or "15–16 Nov" for a trip over more than one day. */
function tripDates(start: string, end: string | null, today: string): string {
  if (!end || end === start || tripDays(start, end) <= 1) return shortDay(start, today);
  return start.slice(0, 7) === end.slice(0, 7)
    ? `${Number(start.slice(8, 10))}–${shortDay(end, today)}`
    : `${shortDay(start, today)} – ${shortDay(end, today)}`;
}

type Listed<T> = { data: T[]; total: number };
type List<T> = { data?: Listed<T>; loading: boolean; error: string | null };

export interface VehicleDetailPhoneProps {
  vehicle: Vehicle | undefined;
  loading: boolean;
  diesel: List<DieselRecord>;
  repairs: List<RepairRecordWithVehicle> & { data?: { summary?: { totalCost: number; openCount: number } } };
  trips: List<TripBookingWithDetails>;
  loans: List<Loan>;
  seesMoney: boolean;
  onEdit?: () => void;
  /** Opens one paper's sheet (its `*_url` key). Omitted for roles that may not upload. */
  onOpenPaper?: (key: string) => void;
  /** Opens all six papers in one sheet ("See all"). Omitted for roles that may not upload. */
  onOpenPapers?: () => void;
  /** Opens the diesel form for this vehicle. Omitted for roles that may not add one. */
  onAddDiesel?: () => void;
}

function TabList<T extends { id: number }>({
  list,
  empty,
  row,
  more,
}: {
  list: List<T>;
  empty: string;
  row: (item: T) => ReactNode;
  more: { href: string; label: string };
}) {
  const items = list.data?.data ?? [];
  if (list.loading && items.length === 0) return <RowsSkeleton rows={3} />;
  if (list.error) return <Empty>{list.error}</Empty>;
  if (items.length === 0) return <Empty>{empty}</Empty>;
  return (
    <Panel>
      <Rows>
        {items.map((item) => (
          <Box key={item.id}>{row(item)}</Box>
        ))}
      </Rows>
      {(list.data?.total ?? 0) > items.length && (
        <Empty>
          <Link href={more.href}>{more.label}</Link>
        </Empty>
      )}
    </Panel>
  );
}

/**
 * One vehicle on a phone (the v2 design): its plate and what it is, four
 * tiles (insurance, FC, mileage, repairs this year), the six papers as tiles
 * that open their sheet, then its trips, diesel, repairs and loan one tab at
 * a time, and the two things most often done next at the foot.
 */
export function VehicleDetailPhone({
  vehicle: v,
  loading,
  diesel,
  repairs,
  trips,
  loans,
  seesMoney,
  onEdit,
  onOpenPaper,
  onOpenPapers,
  onAddDiesel,
}: VehicleDetailPhoneProps) {
  const today = todayInIndia();
  const [tab, setTab] = useState("trips");
  const lastKml = diesel.data?.data?.find((r) => r.kml != null)?.kml;
  const repairSummary = repairs.data?.summary;
  const papers = v ? paperTiles(v, today) : null;
  const id = v?.id;
  const insuranceDays = v?.insurance_end_date ? daysUntil(v.insurance_end_date, today) : null;
  const fcDays = v?.fc_end_date ? daysUntil(v.fc_end_date, today) : null;
  const tileTone = (status: VehicleRecord["fc_status"], days: number | null) =>
    status === "expired" || (days !== null && days <= URGENT_DAYS) ? "danger" : status === "expiring_soon" ? "warning" : "default";
  // The paper to renew first: the one ending sooner among those due.
  const renew =
    v && onOpenPaper
      ? [
          { key: "insurance_url", label: "Renew insurance", status: v.insurance_status, days: insuranceDays },
          { key: "fc_url", label: "Renew FC", status: v.fc_status, days: fcDays },
        ]
          .filter((p) => p.status === "expired" || p.status === "expiring_soon")
          .sort((a, b) => (a.days ?? 0) - (b.days ?? 0))[0]
      : undefined;

  const tabs = [
    { key: "trips", label: "Trips" },
    { key: "diesel", label: "Diesel" },
    { key: "repairs", label: "Repairs" },
    ...(seesMoney ? [{ key: "loans", label: "Loan" }] : []),
  ];

  return (
    <Page data-testid="vehicle-phone" aria-busy={loading}>
      {onEdit && v && <FloatingActionButton label="Edit" icon={null} onClick={onEdit} testId="vehicle-edit" />}

      <Head>
        <HeadRow>
          <Plate level={1}>{v ? spacedPlate(v.vehicle_number) : " "}</Plate>
          {v && <Badge variant={vehicleStatusBadge(v).variant}>{vehicleStatusBadge(v).label}</Badge>}
        </HeadRow>
        {v && <Spec>{vehicleSpecLong(v)}</Spec>}
        {v && ownerLine(v) && <Owner>{ownerLine(v)}</Owner>}
      </Head>

      <FactTiles>
        <FactTile
          label="Insurance until"
          loading={loading}
          value={v?.insurance_end_date ? formatDate(v.insurance_end_date) : "Not set"}
          sub={timeLeft(v?.insurance_end_date, today)}
          tone={tileTone(v?.insurance_status, insuranceDays)}
          testId="vehicle-tile-insurance"
        />
        <FactTile
          label="FC valid until"
          loading={loading}
          value={v?.fc_end_date ? formatDate(v.fc_end_date) : "Not set"}
          sub={timeLeft(v?.fc_end_date, today)}
          tone={tileTone(v?.fc_status, fcDays)}
          testId="vehicle-tile-fc"
        />
        <FactTile
          label="Mileage"
          loading={loading || diesel.loading}
          value={lastKml != null ? `${lastKml} km/L` : "—"}
          sub={v?.expected_kml ? `should be ${v.expected_kml}` : lastKml != null ? "last full fill" : "no fills yet"}
          tone={lastKml != null && v?.expected_kml && lastKml < v.expected_kml * 0.9 ? "warning" : "default"}
          testId="vehicle-tile-mileage"
        />
        <FactTile
          label="Repairs"
          loading={loading || repairs.loading}
          value={<Money value={repairSummary?.totalCost ?? 0} />}
          sub={
            typeof repairs.data?.total === "number"
              ? `${repairs.data.total} ${repairs.data.total === 1 ? "job" : "jobs"}`
              : undefined
          }
        />
      </FactTiles>

      {papers && (
        <Card data-testid="vehicle-papers">
          <CardHead>
            <CardTitle level={2}>Papers</CardTitle>
            <CardLinks>
              <ToFix $none={papers.toFix === 0}>{papers.toFix === 0 ? "All in order" : `${papers.toFix} to fix`}</ToFix>
              {onOpenPapers && (
                <SeeAll variant="link" onClick={onOpenPapers} data-testid="vehicle-papers-all">
                  See all
                </SeeAll>
              )}
            </CardLinks>
          </CardHead>
          <PaperGrid>
            {papers.tiles.map((p) => (
              <PaperTile
                key={p.key}
                type="button"
                $state={p.state}
                disabled={!onOpenPaper}
                data-testid={`vehicle-paper-${p.key}`}
                aria-label={`${p.name}: ${p.line}`}
                onClick={() => onOpenPaper?.(p.key)}
              >
                <PaperName>
                  {p.name}
                  {p.state === "ok" ? (
                    <OkMark>
                      <CheckIcon size={16} />
                    </OkMark>
                  ) : p.state === "missing" ? (
                    <UploadCloudIcon size={16} />
                  ) : (
                    <AlertTriangleIcon size={16} />
                  )}
                </PaperName>
                <PaperLine $state={p.state}>{p.line}</PaperLine>
              </PaperTile>
            ))}
          </PaperGrid>
        </Card>
      )}

      <SegmentedControl idPrefix="vehicle-phone" items={tabs} value={tab} onValueChange={setTab} />
      <TabBody {...tabPanelProps(tab, "vehicle-phone")}>
        {tab === "diesel" && (
          <TabList
            list={diesel}
            empty="No fills recorded."
            more={{ href: `/admin/diesel-records?vehicle_id=${id}`, label: "All diesel fills" }}
            row={(r) => (
              <ListRow
                variant="bare"
                icon={<FuelIcon size={20} />}
                tone={r.kml != null && r.expected_kml && r.kml < r.expected_kml * 0.9 ? "warning" : "orange"}
                title={`${r.fuel_litres} L`}
                lines={[[shortDay(r.fill_date, today), r.driver_name].filter(Boolean).join(" · ")]}
                amount={<Money value={r.amount} />}
                badge={r.kml != null ? { label: `${r.kml} km/L`, variant: r.expected_kml && r.kml < r.expected_kml * 0.9 ? "warning-subtle" : "success-subtle" } : null}
              />
            )}
          />
        )}
        {tab === "repairs" && (
          <TabList
            list={repairs}
            empty="No repairs recorded."
            more={{ href: "/admin/repair-records", label: "All repairs" }}
            row={(r) => (
              <ListRow
                variant="bare"
                icon={<PartIcon text={`${r.issues.join(" ")} ${r.category}`} />}
                tone={r.status === "Closed" ? "neutral" : "warning"}
                title={repairTitle(r)}
                lines={[[shortDay(r.repair_date, today), r.technicians?.name].filter(Boolean).join(" · ")]}
                amount={<Money value={r.cost} />}
                badge={r.status === "Closed" ? { label: "Closed", variant: "secondary" } : { label: "Open", variant: "warning-subtle" }}
              />
            )}
          />
        )}
        {tab === "trips" && (
          <TabList
            list={trips}
            empty="No trips with this vehicle."
            more={{ href: "/admin/trip-bookings", label: "All trips" }}
            row={(t) => {
              const done = t.status === "completed";
              const profit = done ? (t.amount_received ?? 0) - (t.total_cost ?? 0) : null;
              return (
                <ListRow
                  variant="bare"
                  icon={<RouteIcon size={20} />}
                  tone={done ? "success" : t.status === "cancelled" ? "neutral" : "orange"}
                  title={[t.from_location, t.to_location].filter(Boolean).join(" → ")}
                  lines={[[tripDates(t.start_date, t.end_date, today), t.customer_name].filter(Boolean).join(" · ")]}
                  amount={
                    profit !== null && seesMoney ? (
                      <>
                        {profit >= 0 ? "+ " : "− "}
                        <Money value={Math.abs(profit)} />
                      </>
                    ) : undefined
                  }
                  amountTone={profit !== null ? (profit >= 0 ? "success" : "danger") : "default"}
                  badge={
                    done
                      ? null
                      : { label: t.status === "cancelled" ? "Cancelled" : "Booked", variant: "secondary" }
                  }
                />
              );
            }}
          />
        )}
        {tab === "loans" && seesMoney && (
          <TabList
            list={loans}
            empty="No loan against this vehicle."
            more={{ href: "/admin/loans", label: "All loans" }}
            row={(l) => (
              <RowLink href={`/admin/loans/${l.id}`}>
                <ListRow
                  variant="bare"
                  icon={<LandmarkIcon size={20} />}
                  tone={l.balance.overdue_count > 0 ? "danger" : "primary"}
                  title={l.lenders?.name ?? labelFromCode(l.loan_type)}
                  lines={[`EMI ${formatCurrency(l.emi_amount)}`]}
                  amount={<Money value={l.balance.outstanding} />}
                  badge={l.balance.overdue_count > 0 ? { label: `${l.balance.overdue_count} overdue`, variant: "destructive-subtle" } : null}
                />
              </RowLink>
            )}
          />
        )}
      </TabBody>

      {v && (onAddDiesel || renew) && (
        <ActionBar testId="vehicle-actions">
          {onAddDiesel && (
            <Button variant="secondary" onClick={onAddDiesel}>
              Add diesel
            </Button>
          )}
          {renew && (
            <Button onClick={() => onOpenPaper?.(renew.key)} data-testid="vehicle-renew">
              {renew.label}
            </Button>
          )}
        </ActionBar>
      )}
    </Page>
  );
}
