"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { Badge } from "@ui/components/badge";
import { Box } from "@ui/components/box";
import { FloatingActionButton } from "@ui/components/floatingActionButton";
import { Money } from "@ui/components/money";
import { NumberPlate } from "@ui/components/numberPlate";
import { Tabs, tabPanelProps } from "@ui/components/tabs";
import { StatCard } from "@ui/patterns/statCard";
import { CalendarIcon, FileTextIcon, FuelIcon, LandmarkIcon, RouteIcon, ShieldCheckIcon, WrenchIcon } from "@ui/icons";
import { RowsSkeleton } from "@/components/rowsSkeleton";
import { Head, HeadRow, Name, Page, Panel, Sub, TabBody, Tiles } from "@/components/phoneDetail";
import { PartIcon } from "@/components/phoneList";
import { ListRow } from "@ui/mobile/listRow";
import { repairTitle } from "@/components/repairRecordsPage/repairPhoneRow";
import { formatCurrency, labelFromCode } from "@/lib/format";
import { todayInIndia } from "@/lib/dateOnly";
import type { Vehicle } from "@/components/vehiclesPage/vehiclesPage.types";
import type { DieselRecord } from "@/app/admin/diesel-records/dieselRecords.types";
import type { RepairRecordWithVehicle } from "@/components/repairRecordsPage/repairRecordsPage.types";
import type { Loan } from "@/components/loansPage/loansPage.types";
import type { TripBookingWithDetails } from "@/components/tripBookingsPage/tripBookingsPage.types";
import { expiryTile, shortDay, vehiclePapers, vehicleSubLine } from "./vehicleDetailPhone.utils";
import { Count, Empty, PapersHead, PapersTitle, RowLink, Rows } from "./vehicleDetailPhone.styled";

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
 * One vehicle on a phone: its plate and make, four tiles (FC, insurance,
 * mileage, repair spend), its papers, then its diesel, repairs, trips and
 * loans one tab at a time.
 */
export function VehicleDetailPhone({ vehicle: v, loading, diesel, repairs, trips, loans, seesMoney, onEdit }: VehicleDetailPhoneProps) {
  const today = todayInIndia();
  const [tab, setTab] = useState("diesel");
  const lastKml = diesel.data?.data?.find((r) => r.kml != null)?.kml;
  const repairSummary = repairs.data?.summary;
  const fc = expiryTile(v?.fc_status, v?.fc_end_date, today);
  const insurance = expiryTile(v?.insurance_status, v?.insurance_end_date, today);
  const papers = v ? vehiclePapers(v) : null;
  const id = v?.id;

  const tabs = [
    { key: "diesel", label: "Diesel", badge: diesel.data?.total },
    { key: "repairs", label: "Repairs", badge: repairs.data?.total },
    { key: "trips", label: "Trips", badge: trips.data?.total },
    ...(seesMoney ? [{ key: "loans", label: "Loans", badge: loans.data?.total }] : []),
  ];

  return (
    <Page data-testid="vehicle-phone" aria-busy={loading}>
      {onEdit && v && <FloatingActionButton label="Edit" icon={null} onClick={onEdit} testId="vehicle-edit" />}

      <Head>
        <HeadRow>
          {v ? <NumberPlate size="lg">{v.vehicle_number}</NumberPlate> : null}
          {v && <Badge variant={v.status === "Active" ? "success-subtle" : "secondary"}>{v.status === "Maintenance" ? "In repair" : v.status}</Badge>}
        </HeadRow>
        {v && <Name level={2}>{[v.company, v.model].filter(Boolean).join(" ") || "Vehicle"}</Name>}
        {v && <Sub>{vehicleSubLine(v)}</Sub>}
      </Head>

      <Tiles>
        <StatCard title="FC valid until" loading={loading} {...fc} icon={<CalendarIcon size={18} />} />
        <StatCard title="Insurance until" loading={loading} {...insurance} icon={<ShieldCheckIcon size={18} />} />
        <StatCard
          title="Last mileage"
          loading={loading || diesel.loading}
          value={lastKml != null ? `${lastKml} km/L` : "—"}
          subtext={v?.expected_kml ? `expected ${v.expected_kml}` : undefined}
          tone={lastKml != null && v?.expected_kml && lastKml < v.expected_kml * 0.9 ? "warning" : "neutral"}
          icon={<FuelIcon size={18} />}
        />
        <StatCard
          title="Repair spend"
          loading={loading || repairs.loading}
          value={<Money value={repairSummary?.totalCost ?? 0} />}
          subtext={typeof repairs.data?.total === "number" ? `${repairs.data.total} ${repairs.data.total === 1 ? "repair" : "repairs"}` : undefined}
          icon={<WrenchIcon size={18} />}
        />
      </Tiles>

      {papers && (
        <Panel data-testid="vehicle-papers">
          <PapersHead>
            <PapersTitle level={2}>Papers</PapersTitle>
            <Count>
              {papers.uploaded} of {papers.total} uploaded
            </Count>
          </PapersHead>
          <Rows>
            {papers.papers.map((p) => (
              <ListRow
                variant="bare"
                key={p.key}
                testId={`vehicle-paper-${p.key}`}
                icon={<FileTextIcon size={20} />}
                tone={p.tone}
                title={p.title}
                lines={[p.line]}
                badge={p.badge}
              />
            ))}
          </Rows>
        </Panel>
      )}

      <Tabs idPrefix="vehicle-phone" items={tabs} value={tab} onValueChange={setTab} />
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
                tone={r.kml != null && r.expected_kml && r.kml < r.expected_kml * 0.9 ? "warning" : "neutral"}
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
            row={(t) => (
              <ListRow
                variant="bare"
                icon={<RouteIcon size={20} />}
                tone={t.status === "completed" ? "neutral" : t.status === "cancelled" ? "neutral" : "primary"}
                title={[t.from_location, t.to_location].filter(Boolean).join(" to ")}
                lines={[[shortDay(t.start_date, today), t.customer_name].filter(Boolean).join(" · ")]}
                badge={{ label: labelFromCode(t.status.toUpperCase()), variant: t.status === "confirmed" ? "info-subtle" : "secondary" }}
              />
            )}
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
    </Page>
  );
}
