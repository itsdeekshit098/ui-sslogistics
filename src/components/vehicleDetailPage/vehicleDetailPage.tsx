"use client";

import { MarkFixedModal } from "@/components/markFixedModal";
import { useState } from "react";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { lazyModal } from "@/lib/lazyModal";
import { VehicleDetailDesktop } from "./vehicleDetailDesktop";
import { VehicleDetailPhone } from "./vehicleDetailPhone";
import { useAuth } from "@/context/AuthContext";
import { useLinkParam } from "@/hooks/useOpenFromLink";
import { DATED_PAPERS } from "@/lib/datedPapers";
import { useLoadData } from "@/hooks/useLoadData";
import { canEdit as canEditRole, isAdmin } from "@/lib/routePermissions";
import { useRouter } from "next/navigation";
import { ErrorState } from "@ui/patterns/errorState";
import { PageSkeleton } from "@ui/patterns/pageSkeleton";
import type { Vehicle } from "@/components/vehiclesPage/vehiclesPage.types";
import type { DieselRecord } from "@/app/admin/diesel-records/dieselRecords.types";
import type { RepairRecordWithVehicle } from "@/components/repairRecordsPage/repairRecordsPage.types";
import type { Loan } from "@/components/loansPage/loansPage.types";
import type { TripBookingWithDetails } from "@/components/tripBookingsPage/tripBookingsPage.types";

const RECENT = 5;

const DocumentModal = lazyModal(() => import("@/components/documentModal").then((m) => m.DocumentModal));
const VehicleImagesModal = lazyModal(() => import("@/components/vehicleImagesModal").then((m) => m.VehicleImagesModal));
const DeleteVehicleModal = lazyModal(() => import("@/components/vehiclesPage/deleteVehicleModal").then((m) => m.DeleteVehicleModal));
const EditVehicleModal = lazyModal(() => import("@/components/editVehicleModal").then((m) => m.EditVehicleModal));

type Listed<T> = { data: T[]; total: number };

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
  const [fixing, setFixing] = useState<RepairRecordWithVehicle | null>(null);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [photos, setPhotos] = useState(false);
  // The one paper whose sheet is open on a phone (its `*_url` key), and whether it opens on its upload.
  const [paper, setPaper] = useState<{ key: string; upload: boolean } | null>(null);
  /** "See all" on a phone: every paper in one sheet. */
  const [allPapers, setAllPapers] = useState(false);
  const router = useRouter();
  // An alert about a paper opens that paper; "Renew" and "Add new paper" open its upload.
  useLinkParam(
    "paper",
    (value, renew) => {
      const known = DATED_PAPERS.find((p) => p.key === value);
      if (known && canEditRole(userRole)) setPaper({ key: known.url, upload: renew === "1" || !isMobile });
    },
    !!vehicle,
    "renew",
  );

  if (!loadingVehicle && !vehicle) {
    return (
      <ErrorState
        title={found.error ? "Couldn't load the vehicle" : "No such vehicle"}
        description={found.error ?? "It may have been deleted."}
        onRetry={found.reload}
        onBack={() => router.push("/admin/vehicles")}
        backLabel="All vehicles"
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

  const closePapers = () => {
    setPaper(null);
    setAllPapers(false);
  };
  return (
    <>
      <VehicleDetailDesktop
        vehicle={vehicle}
        loading={loadingVehicle}
        diesel={{ ...diesel, loading: authLoading || diesel.loading }}
        repairs={{ ...repairs, loading: authLoading || repairs.loading }}
        trips={{ ...trips, loading: authLoading || trips.loading }}
        loans={{ ...loans, loading: authLoading || loans.loading }}
        seesMoney={seesMoney}
        canEdit={canEditRole(userRole)}
        onPaper={(key) => setPaper({ key, upload: true })}
        onAllPapers={() => setAllPapers(true)}
        onPhotos={() => setPhotos(true)}
        onMarkFixed={seesMoney ? setFixing : undefined}
        onEdit={seesMoney ? () => setEditing(true) : undefined}
        onDelete={seesMoney ? () => setDeleting(true) : undefined}
      />
      <DocumentModal
        isOpen={paper !== null || allPapers}
        only={paper?.key}
        upload={paper?.upload}
        vehicle={paper || allPapers ? (vehicle ?? null) : null}
        onClose={closePapers}
        onUpdate={() => found.reload()}
      />
      <EditVehicleModal isOpen={editing} vehicle={editing ? (vehicle ?? null) : null} onClose={() => setEditing(false)} onSuccess={() => found.reload()} />
      <MarkFixedModal
        repair={fixing}
        onClose={() => setFixing(null)}
        onChanged={() => {
          repairs.reload();
          found.reload();
        }}
      />
      {vehicle && photos && <VehicleImagesModal isOpen onClose={() => setPhotos(false)} vehicleId={vehicle.id} vehicleNumber={vehicle.vehicle_number} canManage={canEditRole(userRole)} />}
      {vehicle && deleting && (
        <DeleteVehicleModal
          vehicle={vehicle}
          onClose={() => setDeleting(false)}
          onDone={(what) => {
            setDeleting(false);
            if (what === "deleted") router.push("/admin/vehicles");
            else found.reload();
          }}
        />
      )}
    </>
  );
}
