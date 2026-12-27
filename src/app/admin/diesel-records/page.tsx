"use client";

import { deleteWords } from "@/lib/confirmWords";
import { spacedPlate } from "@ui/utils/spacedPlate";
import { useOpenFromLink } from "@/hooks/useOpenFromLink";
import { formatCurrency } from "@/lib/format";
import { useOptionalToast } from "@ui/components/toast";
import { PageHeader } from "@ui/patterns/pageHeader";
import { RefreshCwIcon } from "@ui/icons";
import { PhoneSearch } from "@ui/mobile/phoneSearch";
import { useState, useEffect, useCallback } from "react";
import { useChangeData } from "@/hooks/useChangeData";
import { useLoadData } from "@/hooks/useLoadData";
import { useSearchParams, useRouter } from "next/navigation";
import { lazyModal } from "@/lib/lazyModal";
import { Spinner } from "@ui/components/spinner";
import { PageSkeleton } from "@ui/patterns/pageSkeleton";
import { Pagination } from "@ui/components/pagination";
import { useAuth } from "@/context/AuthContext";
import { useVehicleEmptyMessage, useVehicles } from "@/hooks/useVehicles";
import { canEdit as canEditRole, isAdmin as isAdminRole } from "@/lib/routePermissions";
import type { DieselRecordWithVehicle } from "./dieselRecords.types";
import { FuelIcon } from "@ui/icons";
import { ErrorState } from "@ui/patterns/errorState";
import { EmptyState } from "@ui/patterns/emptyState";
import { useVehicleLabel } from "@/hooks/useVehicleLabel";
import { vehicleKeywords } from "@/lib/vehicleLabel";
import { DieselRecordsDesktop } from "@/components/dieselRecordsDesktop";
import { downloadFile } from "@/lib/callApi";
import type { VehicleDieselTotals } from "@/app/api/diesel-records/diesel.totals";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { RefreshRail } from "@ui/components/refreshRail";
import { DieselPhoneList, DieselPhoneSkeleton } from "@/components/dieselPhoneList";
import { todayInIndia } from "@/lib/dateOnly";
import { Box2, DieselRecordsVehicleTypeahead, PhoneList, Row, StyledButton } from "./page.styled";

// Lazy-loaded: only needed once a user opens one of these modals, so they
// shouldn't bloat the initial page chunk that has to load before anything
// (including the skeleton) can paint.
const CreateDieselModal = lazyModal(() => import("@/components/createDieselModal").then((m) => m.CreateDieselModal));
const EditDieselModal = lazyModal(
  () => import("@/components/editDieselModal").then((m) => m.EditDieselModal),
  ({ record }) => record != null,
);
const ConfirmModal = lazyModal(() => import("@ui/patterns/confirmModal").then((m) => m.ConfirmModal));

export default function DieselRecordsPage() {
  const labelVehicle = useVehicleLabel();
  const vehicleEmptyMessage = useVehicleEmptyMessage();
  const { toast } = useOptionalToast();
  const router = useRouter();
  const searchParams = useSearchParams();

  // Initialise from URL params
  const {
    vehicles,
    loading: vehiclesLoading,
    error: vehiclesFailed,
    reload: fetchVehicles,
  } = useVehicles();
  const vehiclesError = vehiclesFailed ? "Failed to load vehicles. Please try again." : null;
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(
    searchParams.get("vehicle_id") || "",
  );

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  // The phone's Add new sheet links here with ?new=fill.
  useOpenFromLink({ fill: () => setIsCreateOpen(true) });
  const { userRole, loading: authLoading } = useAuth();
  const canManage = isAdminRole(userRole);
  const isMobile = useIsMobile();
  const [deleteTarget, setDeleteTarget] =
    useState<DieselRecordWithVehicle | null>(null);
  const remove = useChangeData();
  const [editTarget, setEditTarget] = useState<DieselRecordWithVehicle | null>(
    null,
  );
  const [page, setPage] = useState(Number(searchParams.get("page")) || 1);
  const [pageSize, setPageSize] = useState(
    Number(searchParams.get("pageSize")) || 10,
  );

  // The latest fills across every vehicle, or one vehicle's when one is chosen.
  const recordList = useLoadData<{ data: DieselRecordWithVehicle[]; total: number; totals?: VehicleDieselTotals }>(
    `/api/diesel-records?${selectedVehicleId ? `vehicle_id=${selectedVehicleId}&${isMobile ? "" : "include_totals=true&"}` : ""}page=${page}&pageSize=${pageSize}`,
  );
  const records = recordList.data?.data ?? [];
  const totalRecords = recordList.data?.total ?? 0;
  const allVehicles = !selectedVehicleId;
  const { loading, reload: fetchRecords } = recordList;
  const recordsError = !recordList.error
    ? null
    : recordList.error === "Network error"
      ? "Network error loading records. Please check your connection and try again."
      : "Failed to load diesel records. Please try again.";

  // Re-sync selected vehicle when the URL's vehicle_id changes externally
  // (e.g. clicking another notification while already on this page, which
  // updates searchParams without remounting the component).
  useEffect(() => {
    const urlVehicleId = searchParams.get("vehicle_id") || "";
    // Follows the address when it changes from outside. Older code, left as is.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelectedVehicleId((current) =>
      current === urlVehicleId ? current : urlVehicleId,
    );
    setPage(Number(searchParams.get("page")) || 1);
  }, [searchParams]);

  // Sync state to URL
  const updateUrl = useCallback(
    (vehicleId: string, p: number, ps: number) => {
      const params = new URLSearchParams();
      if (vehicleId) params.set("vehicle_id", vehicleId);
      if (p > 1) params.set("page", String(p));
      if (ps !== 10) params.set("pageSize", String(ps));
      const qs = params.toString();
      router.replace(`/admin/diesel-records${qs ? `?${qs}` : ""}`, {
        scroll: false,
      });
    },
    [router],
  );

  // Update URL whenever vehicle/page/pageSize changes
  useEffect(() => {
    updateUrl(selectedVehicleId, page, pageSize);
  }, [selectedVehicleId, page, pageSize, updateUrl]);

  const handleDeleteClick = (record: DieselRecordWithVehicle) => {
    setDeleteTarget(record);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    const result = await remove.send(`/api/diesel-records?id=${deleteTarget.id}`, {
      method: "DELETE",
      fallbackError: "Failed to delete record",
    });
    if (!result.ok) return;
    toast({ title: "Diesel record deleted", tone: "success" });
    setDeleteTarget(null);
    fetchRecords();
  };

  const handleVehicleChange = (id: string) => {
    setSelectedVehicleId(id);
    setPage(1); // Reset to page 1 on vehicle change
  };

  const [exporting, setExporting] = useState(false);
  const handleExport = async () => {
    setExporting(true);
    const result = await downloadFile(`/api/diesel-records/export${selectedVehicleId ? `?vehicle_id=${selectedVehicleId}` : ""}`, "diesel_records.csv");
    setExporting(false);
    toast(result.ok ? { title: "Diesel downloaded", tone: "success" } : { title: "The file did not download", description: result.error, tone: "danger" });
  };

  const handlePageChange = (p: number) => {
    setPage(p);
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setPage(1); // Reset to page 1 on page size change
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return {
      date: d.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
      time: d.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
  };

  const getRecordWarnings = (record: DieselRecordWithVehicle): string[] => {
    const w: string[] = [];
    const tank = record.vehicles?.tank_capacity;
    if (tank && record.fuel_litres > tank) {
      w.push(`Fuel (${record.fuel_litres}L) exceeds tank capacity (${tank}L)`);
    }
    if (
      record.fill_type === "full" &&
      tank &&
      record.fuel_litres < tank * 0.3 &&
      record.fuel_litres > 0
    ) {
      w.push(`Only ${record.fuel_litres}L for a full fill? Tank is ${tank}L`);
    }
    return w;
  };

  if (authLoading) return <PageSkeleton variant="admin" />;
  if (vehiclesError && vehicles.length === 0)
    return (
      <ErrorState
        title="Error"
        description={vehiclesError}
        onRetry={fetchVehicles}
      />
    );

  const overlays = (
    <>
        <CreateDieselModal
          isOpen={isCreateOpen}
          onClose={() => setIsCreateOpen(false)}
          onSuccess={fetchRecords}
          vehicles={vehicles}
          defaultVehicleId={selectedVehicleId || undefined}
        />

        <EditDieselModal
          record={editTarget}
          onClose={() => setEditTarget(null)}
          onSuccess={fetchRecords}
        />

        <ConfirmModal
          isOpen={!!deleteTarget}
          onClose={() => {
            setDeleteTarget(null);
            remove.clearError();
          }}
          onConfirm={handleDeleteConfirm}
          title="Delete Diesel Record"
          description="Are you sure? This action cannot be undone."
          confirmText="Delete"
          isLoading={remove.loading}
          error={remove.error}
          phone={
            deleteTarget && {
              ...deleteWords("diesel fill", {
                name: `${deleteTarget.vehicles?.vehicle_number ? `${spacedPlate(deleteTarget.vehicles.vehicle_number)} · ` : ""}${formatCurrency(deleteTarget.amount)}`,
                lines: [`${formatDate(deleteTarget.fill_date).date} · ${deleteTarget.driver_name}`, `${deleteTarget.fuel_litres} L at ${isMobile ? deleteTarget.current_odo : Number(deleteTarget.current_odo).toLocaleString("en-IN")} km`],
                text: "The mileage of the next full tank is worked out again without it.",
              }),
              icon: <FuelIcon size={20} />,
              tone: "orange",
            }
          }
        />
    </>
  );

  if (!isMobile) {
    return (
      <>
        <DieselRecordsDesktop
          vehicles={vehicles}
          vehiclesLoading={vehiclesLoading}
          vehicleEmptyMessage={vehicleEmptyMessage}
          vehicleId={selectedVehicleId}
          onVehicle={handleVehicleChange}
          records={records}
          totals={recordList.data?.totals}
          loading={loading}
          error={recordsError}
          onRetry={fetchRecords}
          page={page}
          pageSize={pageSize}
          total={totalRecords}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          canManage={canManage}
          canExport={canEditRole(userRole)}
          exporting={exporting}
          onExport={handleExport}
          onAdd={() => setIsCreateOpen(true)}
          onEdit={setEditTarget}
          onDelete={setDeleteTarget}
        />
        {overlays}
      </>
    );
  }

  return (
    <Box2>
        <PageHeader
          title="Diesel Records"
          description="Track fuel consumption, cycles, and efficiency for all vehicles."
          primaryAction={{
            label: vehiclesLoading ? "Loading Vehicles..." : isMobile ? "Add fill" : "Add Diesel Entry",
            testId: "admin-diesel-add-btn",
            onClick: () => setIsCreateOpen(true),
            disabled: vehiclesLoading || !!vehiclesError,
            icon: vehiclesLoading ? <Spinner size="sm" /> : undefined,
          }}
        />

        <>
            <Row>
              <PhoneSearch
                label="Search vehicle"
                active={selectedVehicleId !== ""}
                onCancel={() => handleVehicleChange("")}
                testId="diesel-records-search-phone"
              >
              <DieselRecordsVehicleTypeahead
                id="diesel-records-vehicle"
                data-testid="diesel-records-vehicle-typeahead"
                options={vehicles}
                value={selectedVehicleId}
                onValueChange={handleVehicleChange}
                getOptionValue={(vehicle) => vehicle.id.toString()}
                getOptionLabel={labelVehicle}
                getOptionKeywords={vehicleKeywords}
                placeholder={
                  vehiclesLoading ? "Loading vehicles..." : isMobile ? "Search vehicle" : "Search vehicle..."
                }
                emptyMessage={vehicleEmptyMessage}
                disabled={vehiclesLoading || Boolean(vehiclesError)}
              />
              </PhoneSearch>
              {vehiclesError && (
                <StyledButton
                  variant="outline"
                  size="sm"
                  onClick={fetchVehicles}
                  icon={<RefreshCwIcon size={16} />}
                >
                  Retry
                </StyledButton>
              )}
            </Row>
            {vehiclesError && !vehiclesLoading && (
              <ErrorState
                title="Couldn't load vehicles"
                description={vehiclesError}
                onRetry={fetchVehicles}
              />
            )}


            {!vehiclesError && isMobile && (
              <PhoneList>
                <RefreshRail active={loading && records.length > 0} />
                {loading && records.length === 0 ? (
                  <DieselPhoneSkeleton />
                ) : recordsError ? (
                  <ErrorState
                    title="Couldn’t load records"
                    description={recordsError}
                    onRetry={fetchRecords}
                  />
                ) : records.length === 0 ? (
                  <EmptyState
                    icon={FuelIcon}
                    title="No diesel fills"
                    description={
                      allVehicles
                        ? "No fills have been recorded yet."
                        : "No fills recorded for this vehicle yet."
                    }
                    actionLabel="Add fill"
                    onAction={() => setIsCreateOpen(true)}
                  />
                ) : (
                  <DieselPhoneList
                    records={records}
                    today={todayInIndia()}
                    allVehicles={allVehicles}
                    canManage={canManage}
                    getWarnings={getRecordWarnings}
                    onEdit={setEditTarget}
                    onDelete={handleDeleteClick}
                    onPickVehicle={(id) => handleVehicleChange(String(id))}
                  />
                )}
                {totalRecords > pageSize && (
                  <Pagination
                    page={page}
                    totalCount={totalRecords}
                    pageSize={pageSize}
                    loading={loading}
                    pageSizeOptions={[10, 20, 50, 100]}
                    onPageChange={handlePageChange}
                    onPageSizeChange={handlePageSizeChange}
                  />
                )}
              </PhoneList>
            )}

          </>

        {overlays}
    </Box2>
  );
}
