"use client";

import { deleteWords } from "@/lib/confirmWords";
import { spacedPlate } from "@/components/tripBookingsPage/tripBookingsPhone.utils";
import { useOpenFromLink } from "@/hooks/useOpenFromLink";
import { formatAmount, formatCurrency } from "@/lib/format";
import { TruncatedText } from "@ui/components/truncatedText";
import { useOptionalToast } from "@ui/components/toast";
import { PageHeader } from "@ui/patterns/pageHeader";
import { Card } from "@ui/components/card";
import { Trash2Icon, PencilIcon, RefreshCwIcon } from "@ui/icons";
import { PhoneSearch } from "@ui/mobile/phoneSearch";
import { useState, useEffect, useCallback } from "react";
import { useChangeData } from "@/hooks/useChangeData";
import { useLoadData } from "@/hooks/useLoadData";
import { useSearchParams, useRouter } from "next/navigation";
import { lazyModal } from "@/lib/lazyModal";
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
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { RefreshRail } from "@ui/components/refreshRail";
import { DieselPhoneList, DieselPhoneSkeleton } from "@/components/dieselPhoneList";
import { todayInIndia } from "@/lib/dateOnly";
import { Paragraph } from "@ui/components/text";
import { Box10, Box11, Box12, Box2, Box3, Box4, Box5, Box6, Box7, Box8, Box9, DieselRecordsVehicleTypeahead, Grid, PhoneList, VehicleLink, Row, Row2, Row3, Row4, Row5, Row6, Row7, Stack, Stack2, StyledAlertTriangleIcon, StyledAlertTriangleIcon2, StyledAlertTriangleIcon3, StyledBadge, StyledBadge2, StyledBadge3, StyledBadge4, StyledButton, StyledButton2, StyledCardContent, StyledCardHeader, StyledCardTitle, Text2, Text3, Text4, Text5, Text6, Text7, Text8, Text9 } from "./page.styled";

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
                getOptionLabel={(vehicle) =>
                  vehicleLabel(vehicle)
                }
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

            {!vehiclesError && !isMobile && (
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
                                    Previous odometer:
                                  </Text3>{" "}
                                  {displayVal(record.prev_odo, " km")}
                                </Box>
                                <Box>
                                  <Text3>
                                    Odometer:
                                  </Text3>{" "}
                                  {record.current_odo} km
                                </Box>
                                <Box>
                                  <Text3>
                                    Distance:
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
                                    Cycle distance:
                                  </Text3>{" "}
                                  {displayVal(record.cycle_distance, " km")}
                                </Box>
                                <Box>
                                  <Text3>
                                    Cycle fuel:
                                  </Text3>{" "}
                                  {displayVal(record.cycle_fuel, " L")}
                                </Box>
                                <Box>
                                  <Text3>
                                    Amount:
                                  </Text3>{" "}
                                  {formatAmount(record.amount)}
                                </Box>
                                <Box>
                                  <Text3>
                                    Expected:
                                  </Text3>{" "}
                                  {displayVal(record.expected_kml, " km/L")}
                                </Box>
                                <Box6
                                  $recordDevPct={Boolean(record.dev_pct !== null && record.dev_pct !== undefined)}
                                  $recordDevPct2={Boolean((record.dev_pct !== null && record.dev_pct !== undefined) && (record.dev_pct < 0))}
                                >
                                  <Text3>
                                    Vs expected:
                                  </Text3>{" "}
                                  {displayVal(record.dev_pct, "%")}
                                </Box6>
                                <Box>
                                  <Text3>
                                    Cost per km:
                                  </Text3>{" "}
                                  {formatAmount(record.cost_per_km)}
                                </Box>
                                <Box>
                                  <Text3>
                                    Cycle no.:
                                  </Text3>{" "}
                                  {record.cycle_id}
                                </Box>
                                <Box>
                                  <Text3>
                                    Price per litre:
                                  </Text3>{" "}
                                  {formatAmount(record.price_per_l)}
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
                          // Related figures share a column, so the table fits a laptop screen.
                          {
                            key: "driver_name",
                            header: "Driver",
                            cell: (row) => (
                              <Stack2>
                                <TruncatedText text={row.driver_name || "—"} maxWidth="11rem" />
                                <Text6>
                                  <TruncatedText
                                    text={[row.station, row.payment_method, row.receipt_number, row.verified_by && `✓ ${row.verified_by}`].filter(Boolean).join(" · ")}
                                    maxWidth="11rem"
                                  />
                                </Text6>
                              </Stack2>
                            ),
                          },
                          {
                            key: "distance",
                            header: "Distance",
                            cell: (row) => (
                              <Stack2>
                                <Text5>{displayVal(row.distance, " km")}</Text5>
                                <Text6>
                                  {row.prev_odo == null ? `at ${row.current_odo}` : `${row.prev_odo} → ${row.current_odo}`}
                                </Text6>
                              </Stack2>
                            ),
                          },
                          {
                            key: "fuel_litres",
                            header: "Fuel",
                            cell: (row) => (
                              <Stack2>
                                <Text5>{row.fuel_litres} L</Text5>
                                <Text6>{row.fill_type === "full" ? "Full tank" : "Partial"}</Text6>
                              </Stack2>
                            ),
                          },
                          {
                            key: "amount",
                            header: "Amount",
                            cell: (row) => (
                              <Stack2>
                                <Text5>{formatAmount(row.amount)}</Text5>
                                {row.price_per_l != null && <Text6>{formatAmount(row.price_per_l)}/L</Text6>}
                                {row.cost_per_km != null && <Text6>{formatAmount(row.cost_per_km)}/km</Text6>}
                              </Stack2>
                            ),
                          },
                          {
                            key: "kml",
                            header: "Mileage",
                            cell: (row) => (
                              <Stack2>
                                <Text7
                                  $rowKml={Boolean(row.kml !== null && row.kml !== undefined)}
                                  $rowExpectedKml={Boolean((row.kml !== null && row.kml !== undefined) && (row.expected_kml))}
                                  $rowExpectedKml2={Boolean((row.kml !== null && row.kml !== undefined) && (row.expected_kml) && (row.kml >= row.expected_kml))}
                                >
                                  {displayVal(row.kml, " km/L")}
                                </Text7>
                                {row.expected_kml != null && <Text6>expected {row.expected_kml}</Text6>}
                                {row.dev_pct != null && (
                                  <Text8
                                    $rowDevPct
                                    $rowDevPct2={row.dev_pct < 0}
                                  >
                                    {row.dev_pct}%
                                  </Text8>
                                )}
                              </Stack2>
                            ),
                          },
                          {
                            key: "cycle_status",
                            header: "Cycle",
                            cell: (row) => (
                              <Stack2>
                                <StyledBadge4
                                  variant={row.cycle_status === "closed" ? "success" : "warning"}
                                >
                                  {row.cycle_status === "closed" ? "● Closed" : "● Open"}
                                </StyledBadge4>
                                <Text6>
                                  no. {row.cycle_id}
                                  {row.cycle_distance != null && ` · ${row.cycle_distance} km`}
                                  {row.cycle_fuel != null && ` · ${row.cycle_fuel} L`}
                                </Text6>
                              </Stack2>
                            ),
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
          phone={
            deleteTarget && {
              ...deleteWords("diesel fill", {
                name: `${deleteTarget.vehicles?.vehicle_number ? `${spacedPlate(deleteTarget.vehicles.vehicle_number)} · ` : ""}${formatCurrency(deleteTarget.amount)}`,
                lines: [`${formatDate(deleteTarget.fill_date).date} · ${deleteTarget.driver_name}`, `${deleteTarget.fuel_litres} L at ${deleteTarget.current_odo} km`],
                text: "The mileage of the next full tank is worked out again without it.",
              }),
              icon: <FuelIcon size={20} />,
              tone: "orange",
            }
          }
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
