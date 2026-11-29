"use client";

import { TruncatedText } from "@ui/components/truncatedText";
import { useOptionalToast } from "@ui/components/toast";
import { css } from "styled-components";
import { PageHeader } from "@ui/patterns/pageHeader";
import { Card } from "@ui/components/card";
import { Trash2Icon, PencilIcon, RefreshCwIcon, ArrowLeftIcon } from "@ui/icons";
import { useState, useEffect, useCallback } from "react";
import { useChangeData } from "@/hooks/useChangeData";
import { useLoadData } from "@/hooks/useLoadData";
import { useSearchParams, useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { Tooltip } from "@ui/components/tooltip";
import { Spinner } from "@ui/components/spinner";
import { CardListSkeleton } from "@ui/patterns/cardListSkeleton";
import { PageSkeleton } from "@ui/patterns/pageSkeleton";
import { Pagination } from "@ui/components/pagination";
import { useAuth } from "@/context/AuthContext";
import { useVehicleEmptyMessage, useVehicles } from "@/hooks/useVehicles";
import { isAdmin as isAdminRole } from "@/lib/routePermissions";
import type { DieselRecordWithVehicle } from "./dieselRecords.types";
import { FuelIcon } from "@ui/icons";
import { ListTable } from "@ui/patterns/enterpriseTable";
import { ErrorState } from "@ui/patterns/errorState";
import { EmptyState } from "@ui/patterns/emptyState";
import { vehicleLabel, vehicleKeywords } from "@/lib/vehicleLabel";
import { Box } from "@ui/components/box";
import { Paragraph } from "@ui/components/text";
import { Box10, Box11, Box12, Box2, Box3, Box4, Box5, Box6, Box7, Box8, Box9, DieselBackBtn, DieselRecordsVehicleTypeahead, Grid, VehicleLink, Row, Row2, Row3, Row4, Row5, Row6, Row7, Stack, Stack2, StyledAlertTriangleIcon, StyledAlertTriangleIcon2, StyledAlertTriangleIcon3, StyledBadge, StyledBadge2, StyledBadge3, StyledBadge4, StyledButton, StyledButton2, StyledCardContent, StyledCardHeader, StyledCardTitle, Text2, Text3, Text4, Text5, Text6, Text7, Text8, Text9 } from "./page.styled";

// Lazy-loaded: only needed once a user opens one of these modals, so they
// shouldn't bloat the initial page chunk that has to load before anything
// (including the skeleton) can paint.
const CreateDieselModal = dynamic(
  () => import("@/components/createDieselModal").then((m) => m.CreateDieselModal),
  { ssr: false },
);
const EditDieselModal = dynamic(
  () => import("@/components/editDieselModal").then((m) => m.EditDieselModal),
  { ssr: false },
);
const ConfirmModal = dynamic(
  () => import("@ui/patterns/confirmModal").then((m) => m.ConfirmModal),
  { ssr: false },
);

export default function DieselRecordsPage() {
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
  const { userRole, loading: authLoading } = useAuth();
  const canManage = isAdminRole(userRole);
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
  const recordList = useLoadData<{ data: DieselRecordWithVehicle[]; total: number }>(
    `/api/diesel-records?${selectedVehicleId ? `vehicle_id=${selectedVehicleId}&` : ""}page=${page}&pageSize=${pageSize}`,
  );
  const records = recordList.data?.data ?? [];
  const totalRecords = recordList.data?.total ?? 0;
  const allVehicles = !selectedVehicleId;
  const selectedVehicle = vehicles.find((v) => v.id.toString() === selectedVehicleId);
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
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      time: d.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
  };

  const displayVal = (val: number | null | undefined, suffix = "") =>
    val !== null && val !== undefined ? `${val}${suffix}` : "—";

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

  return (
    <Box2>
        <DieselBackBtn
          data-testid="diesel-back-btn"
          variant="ghost"
          onClick={() => router.back()}
          icon={<ArrowLeftIcon size={16} />}
        >
          Back
        </DieselBackBtn>
        <PageHeader
          title="Diesel Records"
          description="Track fuel consumption, cycles, and efficiency for all vehicles."
          primaryAction={{
            label: vehiclesLoading ? "Loading Vehicles..." : "Add Diesel Entry",
            testId: "admin-diesel-add-btn",
            onClick: () => setIsCreateOpen(true),
            disabled: vehiclesLoading || !!vehiclesError,
            icon: vehiclesLoading ? <Spinner size="sm" /> : undefined,
          }}
        />

        <>
            <Row>
              <DieselRecordsVehicleTypeahead
                id="diesel-records-vehicle"
                data-testid="diesel-records-vehicle-typeahead"
                options={vehicles}
                value={selectedVehicleId}
                onValueChange={handleVehicleChange}
                getOptionValue={(vehicle) => vehicle.id.toString()}
                getOptionLabel={(vehicle) =>
                  vehicleLabel(vehicle)
                }
                getOptionKeywords={vehicleKeywords}
                placeholder={
                  vehiclesLoading ? "Loading vehicles..." : "Search vehicle..."
                }
                emptyMessage={vehicleEmptyMessage}
                disabled={vehiclesLoading || Boolean(vehiclesError)}
              />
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


            {!vehiclesError && (
                <Card className="ss-panel">
                  <StyledCardHeader>
                    <Stack>
                      <StyledCardTitle>
                        {allVehicles
                          ? "Latest fills, all vehicles"
                          : `Records for ${selectedVehicle?.vehicle_number ?? "this vehicle"}`}
                      </StyledCardTitle>
                    </Stack>
                  </StyledCardHeader>
                  <StyledCardContent>
                    {/* Mobile Card View */}
                    <Box3>
                      {loading && records.length === 0 ? (
                        <CardListSkeleton count={5} lines={4} />
                      ) : recordsError ? (
                        <ErrorState
                          title="Couldn’t load records"
                          description={recordsError}
                          onRetry={fetchRecords}
                        />
                      ) : records.length === 0 ? (
                        <EmptyState
                          icon={FuelIcon}
                          title="No Diesel Records"
                          description={
                            allVehicles
                              ? "No diesel entries have been recorded yet."
                              : "No diesel entries recorded for this vehicle yet."
                          }
                          actionLabel="Add Diesel Entry"
                          onAction={() => setIsCreateOpen(true)}
                        />
                      ) : (
                        records.map((record) => {
                          const { date, time } = formatDate(record.fill_date);
                          return (
                            <Box4
                              key={record.id}
                            >
                              {allVehicles && record.vehicles?.vehicle_number && (
                                <VehicleLink
                                  data-testid={`diesel-vehicle-filter-${record.id}`}
                                  onClick={() => handleVehicleChange(String(record.vehicle_id))}
                                >
                                  {record.vehicles.vehicle_number}
                                </VehicleLink>
                              )}
                              <Row2>
                                <Text2>
                                  {date}
                                </Text2>
                                <Row3>
                                  {record.kml !== null &&
                                  record.kml !== undefined ? (
                                    <StyledBadge
                                      variant="default"
                                      $recordExpectedKml={Boolean(record.expected_kml)}
                                      $recordExpectedKml2={Boolean((record.expected_kml) && (record.kml >= record.expected_kml))}
                                    >
                                      {record.kml} Km/L
                                    </StyledBadge>
                                  ) : (
                                    <StyledBadge2
                                      variant="outline"
                                    >
                                      No mileage
                                    </StyledBadge2>
                                  )}
                                  <StyledBadge3
                                    variant={
                                      record.fill_type === "full"
                                        ? "info"
                                        : "secondary"
                                    }
                                  >
                                    {record.fill_type === "full"
                                      ? "Full"
                                      : "Partial"}
                                  </StyledBadge3>
                                  <StyledBadge3
                                    variant={
                                      record.cycle_status === "closed"
                                        ? "success"
                                        : "warning"
                                    }
                                  >
                                    {record.cycle_status === "closed"
                                      ? "● Closed"
                                      : "● Open"}
                                  </StyledBadge3>
                                </Row3>
                              </Row2>
                              <Box5>
                                {time} · Driver: {record.driver_name}
                              </Box5>
                              <Grid>
                                <Box>
                                  <Text3>
                                    Prev Odo:
                                  </Text3>{" "}
                                  {displayVal(record.prev_odo, " km")}
                                </Box>
                                <Box>
                                  <Text3>
                                    Curr Odo:
                                  </Text3>{" "}
                                  {record.current_odo} km
                                </Box>
                                <Box>
                                  <Text3>
                                    Dist:
                                  </Text3>{" "}
                                  {displayVal(record.distance, " km")}
                                </Box>
                                <Box>
                                  <Text3>
                                    Fuel:
                                  </Text3>{" "}
                                  {record.fuel_litres}L
                                </Box>
                                <Box>
                                  <Text3>
                                    C.Dist:
                                  </Text3>{" "}
                                  {displayVal(record.cycle_distance, " km")}
                                </Box>
                                <Box>
                                  <Text3>
                                    C.Fuel:
                                  </Text3>{" "}
                                  {displayVal(record.cycle_fuel, " L")}
                                </Box>
                                <Box>
                                  <Text3>
                                    Amount:
                                  </Text3>{" "}
                                  ₹{record.amount}
                                </Box>
                                <Box>
                                  <Text3>
                                    Exp:
                                  </Text3>{" "}
                                  {displayVal(record.expected_kml, " km/L")}
                                </Box>
                                <Box6
                                  $recordDevPct={Boolean(record.dev_pct !== null && record.dev_pct !== undefined)}
                                  $recordDevPct2={Boolean((record.dev_pct !== null && record.dev_pct !== undefined) && (record.dev_pct < 0))}
                                >
                                  <Text3>
                                    Dev:
                                  </Text3>{" "}
                                  {displayVal(record.dev_pct, "%")}
                                </Box6>
                                <Box>
                                  <Text3>
                                    ₹/km:
                                  </Text3>{" "}
                                  {displayVal(record.cost_per_km)}
                                </Box>
                                <Box>
                                  <Text3>
                                    Cycle #:
                                  </Text3>{" "}
                                  {record.cycle_id}
                                </Box>
                                <Box>
                                  <Text3>
                                    ₹/L:
                                  </Text3>{" "}
                                  {record.price_per_l != null
                                    ? `₹${record.price_per_l}`
                                    : "—"}
                                </Box>
                                <Box>
                                  <Text3>
                                    Station:
                                  </Text3>{" "}
                                  {record.station || "—"}
                                </Box>
                                <Box>
                                  <Text3>
                                    Payment:
                                  </Text3>{" "}
                                  {record.payment_method || "—"}
                                </Box>
                                <Box>
                                  <Text3>
                                    Receipt:
                                  </Text3>{" "}
                                  {record.receipt_number || "—"}
                                </Box>
                              </Grid>
                              {record.notes && (
                                <Box7>
                                  <Text4>
                                    Notes:{" "}
                                  </Text4>
                                  {record.notes}
                                </Box7>
                              )}
                              {record.verified_by && (
                                <Box5>
                                  ✓ {record.verified_by}
                                </Box5>
                              )}
                              {(() => {
                                const warnings = getRecordWarnings(record);
                                if (warnings.length === 0) return null;
                                return (
                                  <Box8>
                                    {warnings.map((w, i) => (
                                      <Row4
                                        key={i}
                                      >
                                        <StyledAlertTriangleIcon
                                          size={14}
                                        />
                                        {w}
                                      </Row4>
                                    ))}
                                  </Box8>
                                );
                              })()}
                              {canManage && (
                                <Row5>
                                  <StyledButton2
                                    data-testid={`admin-diesel-mobile-edit-${record.id}`}
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setEditTarget(record)}
                                    icon={<PencilIcon size={12} />}
                                  >
                                    Edit
                                  </StyledButton2>
                                  <StyledButton2
                                    data-testid={`admin-diesel-mobile-delete-${record.id}`}
                                    variant="destructive"
                                    size="sm"
                                    onClick={() => handleDeleteClick(record)}
                                    icon={<Trash2Icon size={12} />}
                                  >
                                    Delete
                                  </StyledButton2>
                                </Row5>
                              )}
                            </Box4>
                          );
                        })
                      )}
                    </Box3>

                    {/* Desktop Table View */}
                    <Box9>
                      <ListTable<DieselRecordWithVehicle> caption="Diesel records"
                        columns={[
                          ...(allVehicles
                            ? [
                                {
                                  key: "vehicle",
                                  header: "Vehicle",
                                  cell: (row: DieselRecordWithVehicle) =>
                                    row.vehicles?.vehicle_number ? (
                                      <VehicleLink
                                        data-testid={`diesel-vehicle-filter-${row.id}`}
                                        title="Show only this vehicle"
                                        onClick={() => handleVehicleChange(String(row.vehicle_id))}
                                      >
                                        {row.vehicles.vehicle_number}
                                      </VehicleLink>
                                    ) : (
                                      "—"
                                    ),
                                },
                              ]
                            : []),
                          {
                            key: "fill_date",
                            header: "Date & Time",
                            cell: (row) => {
                              const { date, time } = formatDate(row.fill_date);
                              return (
                                <Stack2>
                                  <Text5>
                                    {date}
                                  </Text5>
                                  <Text6>
                                    {time}
                                  </Text6>
                                </Stack2>
                              );
                            },
                          },
                          {
                            key: "driver_name",
                            header: "Driver",
                            cell: (row) => <TruncatedText text={row.driver_name || "—"} maxWidth="14rem" />,
                          },
                          {
                            key: "prev_odo",
                            header: "Prev Odo",
                            cell: (row) => displayVal(row.prev_odo),
                          },
                          {
                            key: "current_odo",
                            header: "Current Odo",
                            cell: (row) => row.current_odo,
                          },
                          {
                            key: "distance",
                            header: "Dist (km)",
                            cell: (row) => displayVal(row.distance),
                          },
                          {
                            key: "fuel_litres",
                            header: "Fuel (L)",
                            cell: (row) => row.fuel_litres,
                          },
                          {
                            key: "cycle_distance",
                            header: "Cycle Dist",
                            cell: (row) => displayVal(row.cycle_distance),
                            css: css`
                              color: var(--muted-foreground);
                            `,
                          },
                          {
                            key: "cycle_fuel",
                            header: "Cycle Fuel",
                            cell: (row) => displayVal(row.cycle_fuel),
                            css: css`
                              color: var(--muted-foreground);
                            `,
                          },
                          {
                            key: "kml",
                            header: "Mileage (Km/L)",
                            cell: (row) => (
                              <Text7
                                $rowKml={Boolean(row.kml !== null && row.kml !== undefined)}
                                $rowExpectedKml={Boolean((row.kml !== null && row.kml !== undefined) && (row.expected_kml))}
                                $rowExpectedKml2={Boolean((row.kml !== null && row.kml !== undefined) && (row.expected_kml) && (row.kml >= row.expected_kml))}
                              >
                                {displayVal(row.kml)}
                              </Text7>
                            ),
                          },
                          {
                            key: "expected_kml",
                            header: "Avg Mileage",
                            cell: (row) => displayVal(row.expected_kml),
                          },
                          {
                            key: "dev_pct",
                            header: "Dev %",
                            cell: (row) => (
                              <Text8
                                $rowDevPct={Boolean(row.dev_pct !== null && row.dev_pct !== undefined)}
                                $rowDevPct2={Boolean((row.dev_pct !== null && row.dev_pct !== undefined) && (row.dev_pct < 0))}
                              >
                                {displayVal(row.dev_pct, "%")}
                              </Text8>
                            ),
                          },
                          {
                            key: "fill_type",
                            header: "Fill Type",
                            cell: (row) => (
                              <StyledBadge3
                                variant={
                                  row.fill_type === "full"
                                    ? "info"
                                    : "secondary"
                                }
                              >
                                {row.fill_type === "full" ? "Full" : "Partial"}
                              </StyledBadge3>
                            ),
                          },
                          {
                            key: "cycle_status",
                            header: "Cycle",
                            cell: (row) => (
                              <StyledBadge4
                                variant={
                                  row.cycle_status === "closed"
                                    ? "success"
                                    : "warning"
                                }
                              >
                                {row.cycle_status === "closed"
                                  ? "● Closed"
                                  : "● Open"}
                              </StyledBadge4>
                            ),
                          },
                          {
                            key: "cycle_id",
                            header: "Cycle ID",
                            cell: (row) => row.cycle_id,
                          },
                          {
                            key: "price_per_l",
                            header: "Price/L",
                            cell: (row) =>
                              row.price_per_l != null ? `₹${row.price_per_l}` : "—",
                          },
                          {
                            key: "amount",
                            header: "Amount (₹)",
                            cell: (row) => `₹${row.amount}`,
                          },
                          {
                            key: "cost_per_km",
                            header: "Cost/km",
                            cell: (row) =>
                              row.cost_per_km !== null &&
                              row.cost_per_km !== undefined
                                ? `₹${row.cost_per_km}`
                                : "—",
                          },
                          {
                            key: "station",
                            header: "Station",
                            cell: (row) => <TruncatedText text={row.station || "—"} maxWidth="14rem" />,
                          },
                          {
                            key: "payment_method",
                            header: "Payment",
                            cell: (row) => row.payment_method || "—",
                          },
                          {
                            key: "receipt_number",
                            header: "Receipt",
                            cell: (row) => <TruncatedText text={row.receipt_number || "—"} maxWidth="14rem" />,
                          },
                          {
                            key: "verified_by",
                            header: "Verified",
                            cell: (row) => <TruncatedText text={row.verified_by || "—"} maxWidth="14rem" />,
                          },
                          {
                            key: "alerts",
                            header: "Alerts",
                            cell: (row) => {
                              const warnings = getRecordWarnings(row);
                              if (warnings.length === 0) return "—";
                              return (
                                <Tooltip
                                  content={
                                    <Box10>
                                      {warnings.map((w, i) => (
                                        <Row6
                                          key={i}
                                        >
                                          <StyledAlertTriangleIcon2
                                            size={14}
                                          />
                                          {w}
                                        </Row6>
                                      ))}
                                    </Box10>
                                  }
                                  position="left"
                                >
                                  <Row7>
                                    <StyledAlertTriangleIcon3
                                      size={16}
                                    />
                                    <Text9>
                                      {warnings.length} issue
                                      {warnings.length > 1 ? "s" : ""}
                                    </Text9>
                                  </Row7>
                                </Tooltip>
                              );
                            },
                          },
                        ]}
                        data={records}
                        rowKey={(row) => row.id.toString()}
                        loading={loading}
                        emptyNode={
                          <EmptyState
                            icon={FuelIcon}
                            title="No Diesel Records"
                            description="No diesel entries recorded for this vehicle yet."
                            actionLabel="Add Diesel Entry"
                            onAction={() => setIsCreateOpen(true)}
                          />
                        }
                        showActions={canManage}
                        rowActions={[
                          {
                            key: "edit",
                            label: "Edit diesel record",
                            icon: <PencilIcon size={14} />,
                            onClick: (row) => setEditTarget(row),
                            hidden: () => !canManage,
                            testId: (row) => `diesel-desktop-edit-btn-${row.id}`,
                          },
                          {
                            key: "delete",
                            label: "Delete diesel record",
                            icon: <Trash2Icon size={14} />,
                            variant: "danger",
                            onClick: (row) => handleDeleteClick(row),
                            hidden: () => !canManage,
                            testId: (row) => `diesel-desktop-delete-btn-${row.id}`,
                          },
                        ]}
                      />
                    </Box9>

                    {/* Pagination */}
                    {totalRecords > 0 && (
                      <Box11>
                        <Pagination
                          page={page}
                          totalCount={totalRecords}
                          pageSize={pageSize}
                          loading={loading}
                          pageSizeOptions={[10, 20, 50, 100]}
                          onPageChange={handlePageChange}
                          onPageSizeChange={handlePageSizeChange}
                        />
                      </Box11>
                    )}
                  </StyledCardContent>
                </Card>
              )}
          </>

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
        >
          {deleteTarget && (
            <Box12>
              <Paragraph>
                <Text3>Date:</Text3>{" "}
                {formatDate(deleteTarget.fill_date).date}
              </Paragraph>
              <Paragraph>
                <Text3>Driver:</Text3>{" "}
                {deleteTarget.driver_name}
              </Paragraph>
              <Paragraph>
                <Text3>Odo:</Text3>{" "}
                {deleteTarget.current_odo} km ·{" "}
                <Text3>Fuel:</Text3>{" "}
                {deleteTarget.fuel_litres}L
              </Paragraph>
            </Box12>
          )}
        </ConfirmModal>
    </Box2>
  );
}
