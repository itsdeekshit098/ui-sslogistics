"use client";

import { useState, type ReactNode } from "react";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { DATED_PAPERS } from "@/lib/datedPapers";
import { lazyModal } from "@/lib/lazyModal";
import { VehicleDetailPhone } from "./vehicleDetailPhone";
import { useAuth } from "@/context/AuthContext";
import { useLoadData } from "@/hooks/useLoadData";
import { canEdit as canEditRole, isAdmin } from "@/lib/routePermissions";
import { useRouter } from "next/navigation";
import { formatAmount, formatDate, labelFromCode } from "@/lib/format";
import { PageHeader } from "@ui/patterns/pageHeader";
import { StatCard } from "@ui/patterns/statCard";
import { ErrorState } from "@ui/patterns/errorState";
import { PageSkeleton } from "@ui/patterns/pageSkeleton";
import { Badge } from "@ui/components/badge";
import Link from "next/link";
import { AlertTriangleIcon, CheckCircleIcon, FuelIcon, WrenchIcon } from "@ui/icons";
import { RowsSkeleton } from "@/components/rowsSkeleton";
import { formatDocDate, getVehicleSubDetail, getVehicleTypeLabel } from "@/components/vehiclesPage/vehiclesPage.utils";
import type { DocExpiryStatus, Vehicle } from "@/components/vehiclesPage/vehiclesPage.types";
import type { DieselRecord } from "@/app/admin/diesel-records/dieselRecords.types";
import type { RepairRecordWithVehicle } from "@/components/repairRecordsPage/repairRecordsPage.types";
import type { Loan } from "@/components/loansPage/loansPage.types";
import type { TripBookingWithDetails } from "@/components/tripBookingsPage/tripBookingsPage.types";
import { Cards, Empty, Item, Main, Page, Section, SectionHead, SectionTitle, Side, Sections, Sub } from "./vehicleDetailPage.styled";

const RECENT = 5;

const DocumentModal = lazyModal(() => import("@/components/documentModal").then((m) => m.DocumentModal));
const EditVehicleModal = lazyModal(() => import("@/components/editVehicleModal").then((m) => m.EditVehicleModal));

type Listed<T> = { data: T[]; total: number };

/** One block of the page: the latest few records of one kind, and a way to the rest. */
function History<T extends { id: number }>({
  title,
  href,
  list,
  empty,
  row,
}: {
  title: string;
  href: string;
  list: { data?: Listed<T>; loading: boolean; error: string | null };
  empty: string;
  row: (item: T) => { main: ReactNode; sub: ReactNode; side: ReactNode };
}) {
  const items = list.data?.data ?? [];
  return (
    <Section className="ss-panel" data-testid={`vehicle-history-${title.toLowerCase()}`}>
      <SectionHead>
        <SectionTitle level={2}>
          {title}
          {list.data && ` (${list.data.total})`}
        </SectionTitle>
        <Link href={href}>All {title.toLowerCase()}</Link>
      </SectionHead>
      {list.loading ? (
        <RowsSkeleton rows={3} />
      ) : list.error ? (
        <Empty>{list.error}</Empty>
      ) : items.length === 0 ? (
        <Empty>{empty}</Empty>
      ) : (
        items.slice(0, RECENT).map((item) => {
          const { main, sub, side } = row(item);
          return (
            <Item key={item.id}>
              <Main>
                {main}
                <Sub>{sub}</Sub>
              </Main>
              <Side>{side}</Side>
            </Item>
          );
        })
      )}
    </Section>
  );
}

const expiry = (status: DocExpiryStatus | null | undefined, end: string | null | undefined) => ({
  value: end ? formatDocDate(end) : "Not set",
  subtext: status === "expired" ? "Expired" : status === "expiring_soon" ? "Expiring soon" : end ? "Valid" : undefined,
  tone: status === "expired" ? ("critical" as const) : status === "expiring_soon" ? ("warning" as const) : ("neutral" as const),
});

const LOADING_LIST = { loading: true, error: null } as const;

/**
 * The vehicle page's shapes while the route loads, so a tap on a vehicle
 * shows them at once. On a phone it is the page itself with nothing loaded.
 */
export function VehicleDetailSkeleton() {
  const { userRole } = useAuth();
  const isMobile = useIsMobile();
  if (!isMobile) return <PageSkeleton variant="admin" />;
  return (
    <VehicleDetailPhone
      vehicle={undefined}
      loading
      diesel={LOADING_LIST}
      repairs={LOADING_LIST}
      trips={LOADING_LIST}
      loans={LOADING_LIST}
      seesMoney={isAdmin(userRole)}
    />
  );
}

/**
 * Everything about one vehicle on one screen: its documents' expiry, then the
 * latest diesel, repairs, trips and (for admins) loans. Each section reads the
 * same route as its own screen, filtered to this vehicle.
 */
export function VehicleDetailPage({ vehicleId }: { vehicleId: string }) {
  const { userRole, loading: authLoading } = useAuth();
  const seesMoney = isAdmin(userRole);
  const url = (path: string) => (authLoading ? null : path);
  const id = encodeURIComponent(vehicleId);

  const found = useLoadData<Listed<Vehicle>>(url(`/api/vehicles?id=${id}`), { fallbackError: "Failed to load the vehicle" });
  const diesel = useLoadData<Listed<DieselRecord>>(url(`/api/diesel-records?vehicle_id=${id}&pageSize=${RECENT}`));
  const repairs = useLoadData<Listed<RepairRecordWithVehicle> & { summary?: { totalCost: number; openCount: number } }>(
    url(`/api/repair-records?vehicle_id=${id}&pageSize=${RECENT}`),
  );
  const trips = useLoadData<Listed<TripBookingWithDetails>>(url(`/api/trip-bookings?vehicle_id=${id}&page_size=${RECENT}`));
  const loans = useLoadData<Listed<Loan>>(authLoading || !seesMoney ? null : `/api/loans?vehicle_id=${id}&page_size=${RECENT}`);

  const vehicle = found.data?.data?.[0];
  const loadingVehicle = authLoading || found.loading;
  const isMobile = useIsMobile();
  const [editing, setEditing] = useState(false);
  // The one paper whose sheet is open on a phone (its `*_url` key), and whether it opens on its upload.
  const [paper, setPaper] = useState<{ key: string; upload: boolean } | null>(null);
  /** "See all" on a phone: every paper in one sheet. */
  const [allPapers, setAllPapers] = useState(false);
  const router = useRouter();

  if (!loadingVehicle && !vehicle) {
    return (
      <ErrorState
        title={found.error ? "Couldn't load the vehicle" : "No such vehicle"}
        description={found.error ?? "It may have been deleted."}
        onRetry={found.reload}
      />
    );
  }

  if (isMobile) {
    return (
      <>
        <VehicleDetailPhone
          vehicle={vehicle}
          loading={loadingVehicle}
          diesel={diesel}
          repairs={repairs}
          trips={trips}
          loans={loans}
          seesMoney={seesMoney}
          onEdit={seesMoney ? () => setEditing(true) : undefined}
          onOpenPaper={canEditRole(userRole) ? (key) => setPaper({ key, upload: false }) : undefined}
          onUploadPaper={canEditRole(userRole) ? (key) => setPaper({ key, upload: true }) : undefined}
          onOpenPapers={canEditRole(userRole) ? () => setAllPapers(true) : undefined}
          onLogRepair={
            vehicle && canEditRole(userRole)
              ? () => router.push(`/admin/repair-records?vehicle_id=${vehicle.id}&new=repair`)
              : undefined
          }
          onAddDiesel={
            vehicle && canEditRole(userRole)
              ? () => router.push(`/admin/diesel-records?vehicle_id=${vehicle.id}&new=fill`)
              : undefined
          }
        />
        <DocumentModal
          isOpen={paper !== null || allPapers}
          only={paper?.key}
          upload={paper?.upload}
          vehicle={paper || allPapers ? (vehicle ?? null) : null}
          onClose={() => {
            setPaper(null);
            setAllPapers(false);
          }}
          onUpdate={() => found.reload()}
        />
        <EditVehicleModal
          isOpen={editing}
          vehicle={editing ? (vehicle ?? null) : null}
          onClose={() => setEditing(false)}
          onSuccess={() => found.reload()}
        />
      </>
    );
  }

  return (
    <Page aria-busy={loadingVehicle}>
      <PageHeader
        backHref="/admin/vehicles"
        backLabel="Back to vehicles"
        title={vehicle?.vehicle_number ?? "Vehicle"}
        badge={vehicle ? <Badge variant="secondary">{vehicle.status}</Badge> : undefined}
        description={
          vehicle
            ? [
                getVehicleTypeLabel(vehicle.vehicle_type),
                getVehicleSubDetail(vehicle),
                [vehicle.company, vehicle.model].filter(Boolean).join(" "),
                vehicle.owner_name,
              ]
                .filter(Boolean)
                .join(" · ")
            : undefined
        }
      />

      <Cards>
        {DATED_PAPERS.map((p) => {
          const state = expiry(vehicle?.[p.status], vehicle?.[p.end]);
          return (
            <StatCard
              key={p.key}
              title={`${p.name} valid until`}
              loading={loadingVehicle}
              {...state}
              icon={state.tone === "neutral" ? <CheckCircleIcon size={18} /> : <AlertTriangleIcon size={18} />}
            />
          );
        })}
        <StatCard
          title="Last mileage"
          loading={authLoading || diesel.loading}
          value={diesel.data?.data?.find((r) => r.kml != null)?.kml ?? "—"}
          subtext={vehicle?.expected_kml ? `Expected ${vehicle.expected_kml} km/L` : "km per litre"}
          icon={<FuelIcon size={18} />}
        />
        <StatCard
          title="Repair spend"
          loading={authLoading || repairs.loading}
          value={formatAmount(repairs.data?.summary?.totalCost ?? 0)}
          subtext={repairs.data?.summary ? `${repairs.data.summary.openCount} open` : undefined}
          icon={<WrenchIcon size={18} />}
        />
      </Cards>

      <Sections>
        <History
          title="Diesel"
          href={`/admin/diesel-records?vehicle_id=${id}`}
          list={diesel}
          empty="No fills recorded."
          row={(r) => ({
            main: `${r.fuel_litres} L · ${formatAmount(r.amount)}`,
            sub: `${formatDate(r.fill_date)} · ${r.current_odo} km`,
            side: r.kml != null ? `${r.kml} km/L` : "—",
          })}
        />
        <History
          title="Repairs"
          href="/admin/repair-records"
          list={repairs}
          empty="No repairs recorded."
          row={(r) => ({
            main: r.issues.join(", ") || labelFromCode(r.category),
            sub: `${formatDate(r.repair_date)} · ${r.status}`,
            side: formatAmount(r.cost),
          })}
        />
        <History
          title="Trips"
          href="/admin/trip-bookings"
          list={trips}
          empty="No trips with this vehicle."
          row={(t) => ({
            main: t.customer_name,
            sub: `${formatDate(t.start_date)} · ${[t.from_location, t.to_location].filter(Boolean).join(" → ")}`,
            side: labelFromCode(t.status.toUpperCase()),
          })}
        />
        {seesMoney && (
          <History
            title="Loans"
            href="/admin/loans"
            list={loans}
            empty="No loan against this vehicle."
            row={(l) => ({
              main: <Link href={`/admin/loans/${l.id}`}>{l.lenders?.name ?? labelFromCode(l.loan_type)}</Link>,
              sub: `EMI ${formatAmount(l.emi_amount)}${l.balance.overdue_count > 0 ? ` · ${l.balance.overdue_count} overdue` : ""}`,
              side: formatAmount(l.balance.outstanding),
            })}
          />
        )}
      </Sections>
    </Page>
  );
}
