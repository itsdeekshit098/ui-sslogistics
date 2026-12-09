"use client";

import { spacedPlate } from "@/components/tripBookingsPage/tripBookingsPhone.utils";
import { SlidersHorizontalIcon } from "@ui/icons";
import { PhoneBarButton } from "@ui/components/floatingActionButton";
import { PhoneSearch } from "@ui/mobile/phoneSearch";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { Alert } from "@ui/components/alert";
import { PageHeader } from "@ui/patterns/pageHeader";
import { Button } from "@ui/components/button";
import { VehicleTypeIcon } from "@/components/vehicleTypeIcon";
import { Card } from "@ui/components/card";
import { SearchIcon, TruckIcon, FolderOpenIcon, GridIcon, Trash2Icon, PencilIcon, XIcon, FileTextIcon } from "@ui/icons";
import { useRouter, useSearchParams } from "next/navigation";
import { usePrefetchRoutes } from "@/hooks/usePrefetchRoutes";
import { lazyModal } from "@/lib/lazyModal";
import { useState, useEffect, useCallback, useRef } from "react";
import { callApi } from "@/lib/callApi";
import { useAuth } from "@/context/AuthContext";
import { useAppDispatch } from "@/store/hooks";
import { clearVehicles } from "@/store/vehiclesSlice";
import { canEdit as canEditRole, isAdmin as isAdminRole } from "@/lib/routePermissions";
import { Modal } from "@ui/components/modal";
import { Select, SelectContent, SelectItem, SelectValue } from "@ui/components/select";
import {
  Vehicle,
  VehicleType,
  VEHICLE_TYPES,
  FUEL_TYPES,
  OWNER_TYPES,
  DocExpiryStatus,
  DOC_EXPIRY_STATUS_OPTIONS,
} from "./vehiclesPage.types";
import { useVehicleOwners } from "@/hooks/useVehicleOwners";
import {
  getStatusBadgeVariant,
  getVehicleTypeLabel,
  getVehicleSubDetail,
  getOwnerTypeLabel,
  getDocExpiryBadgeVariant,
  formatDocDate,
} from "./vehiclesPage.utils";
import { Highlight } from "@ui/components/highlight";
import { PageSkeleton } from "@ui/patterns/pageSkeleton";

// Lazy-loaded: only needed once a user opens one of these modals, so they
// shouldn't bloat the initial page chunk that has to load before anything
// (including the skeleton) can paint.
const DocumentModal = lazyModal(() => import("@/components/documentModal").then((m) => m.DocumentModal));
const VehicleImagesModal = lazyModal(() => import("@/components/vehicleImagesModal").then((m) => m.VehicleImagesModal));
const CreateVehicleModal = lazyModal(() =>
    import("@/components/createVehicleModal").then((m) => m.CreateVehicleModal));
const EditVehicleModal = lazyModal(() => import("@/components/editVehicleModal").then((m) => m.EditVehicleModal));
import { ErrorState } from "@ui/patterns/errorState";
import { deleteVehicle } from "@/services/vehiclesService";
import { EmptyState } from "@ui/patterns/emptyState";
import { Pagination } from "@ui/components/pagination";
import { ListTable } from "@ui/patterns/enterpriseTable";
import { TruncatedText } from "@ui/components/truncatedText";
import { Badge } from "@ui/components/badge";
import { VehiclePhoneRow } from "./vehiclePhoneRow";
import { NoticeCard } from "@ui/mobile/noticeCard";
import { useHomeSummary } from "@/hooks/useHomeSummary";
import { FilterDrawer } from "@ui/patterns/filterDrawer";
import { Box } from "@ui/components/box";
import { Input } from "@ui/components/input";
import { Box2, Box3, Box4, Box5, Box6, Heading2, Paragraph2, Paragraph3, Paragraph4, Row, Row2, Row3, Row4, Row5, Stack, Stack2, StyledButton, StyledButton2, StyledButton3, StyledCardContent, StyledCardHeader, StyledCardTitle, StyledModalContent, StyledSelectTrigger, StyledSpinner, StyledTrash2Icon, Text2, Text3, Text4, Text6, Text7, VehiclesFilterClearBtn, Row7, Stack3, StyledLabel, StyledText, Stack4, Text8, PhoneTools } from "./vehiclesPage.styled";

/** Renders one document type's expiry badge + validity date range (used per-column on desktop, stacked on mobile). */
function DocExpiryCell({
  label,
  status,
  start,
  end,
}: {
  label: string;
  status: DocExpiryStatus | null | undefined;
  start: string | null | undefined;
  end: string | null | undefined;
}) {
  if (!start && !end) return <Text2>—</Text2>;

  return (
    <Row>
      {status && (
        <Badge variant={getDocExpiryBadgeVariant(status) ?? "outline"}>{label}</Badge>
      )}
      <Text3>
        {start ? formatDocDate(start) : "No Start Date"} –{" "}
        {end ? formatDocDate(end) : "No End Date"}
      </Text3>
    </Row>
  );
}

/** An expiry at a glance: what state it is in, and until when. */
function ExpiryStack({
  status,
  start,
  end,
}: {
  status: DocExpiryStatus | null | undefined;
  start: string | null | undefined;
  end: string | null | undefined;
}) {
  if (!start && !end) return <Text2>—</Text2>;
  const label =
    status === "expired" ? "Expired" : status === "expiring_soon" ? "Expiring soon" : status === "active" ? "Valid" : null;
  return (
    <Stack4 title={start ? `From ${formatDocDate(start)}` : undefined}>
      {label && <Badge variant={getDocExpiryBadgeVariant(status) ?? "outline"}>{label}</Badge>}
      <Text8>{end ? formatDocDate(end) : "No end date"}</Text8>
    </Stack4>
  );
}

export function VehiclesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  // Fetched ahead so a tap on a vehicle opens it without a wait.
  usePrefetchRoutes(vehicles.map((v) => `/admin/vehicles/${v.id}`));
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const { userRole, loading: authLoading } = useAuth();
  const dispatch = useAppDispatch();
  // Phones keep one column per field for their cards; desktop groups them to fit.
  const isMobile = useIsMobile();
  const canEdit = canEditRole(userRole);
  // Edit/delete are admin-tier only (staff can add but not modify existing records).
  const canManage = isAdminRole(userRole);

  // ─── Consolidated filter state ───
  const [pageSize, setPageSize] = useState(
    Math.max(10, Number(searchParams.get("pageSize")) || 10),
  );
  const [page, setPage] = useState(
    Math.max(1, Number(searchParams.get("page")) || 1),
  );
  const [total, setTotal] = useState(0);
  // Phones: the papers notice narrows the list to vehicles with papers due.
  // Home's Insurance / FC tile opens it on: ?papers=due.
  const [papersOnly, setPapersOnly] = useState(() => searchParams.get("papers") === "due");
  const { summary } = useHomeSummary();
  const papers = {
    expired: summary?.needs_you.documents_expired ?? 0,
    expiring: summary?.needs_you.documents_expiring ?? 0,
  };
  const papersDue = papers.expired + papers.expiring;
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    maintenance: 0,
    idle: 0,
  });
  const [searchQuery, setSearchQuery] = useState(
    searchParams.get("search") || "",
  );
  const [debouncedQuery, setDebouncedQuery] = useState(
    searchParams.get("search") || "",
  );
  const [typeFilter, setTypeFilter] = useState<VehicleType | "all">(
    (searchParams.get("type") as VehicleType | "all") || "all",
  );
  const [statusFilter, setStatusFilter] = useState<string>(
    searchParams.get("status") || "",
  );
  const [ownerTypeFilter, setOwnerTypeFilter] = useState<string>(
    searchParams.get("ownerType") || "",
  );
  const [ownerNameFilter, setOwnerNameFilter] = useState<string>(
    searchParams.get("ownerName") || "",
  );
  const [fuelTypeFilter, setFuelTypeFilter] = useState<string>(
    searchParams.get("fuelType") || "",
  );
  const [fcStatusFilter, setFcStatusFilter] = useState<string>(
    searchParams.get("fcStatus") || "",
  );
  const [insuranceStatusFilter, setInsuranceStatusFilter] = useState<string>(
    searchParams.get("insuranceStatus") || "",
  );
  const [drawerFilters, setDrawerFilters] = useState<{
    type: VehicleType | "all";
    status: string;
    ownerType: string;
    ownerName: string;
    fuelType: string;
    fcStatus: string;
    insuranceStatus: string;
  }>({
    type: (searchParams.get("type") as VehicleType | "all") || "all",
    status: searchParams.get("status") || "",
    ownerType: searchParams.get("ownerType") || "",
    ownerName: searchParams.get("ownerName") || "",
    fuelType: searchParams.get("fuelType") || "",
    fcStatus: searchParams.get("fcStatus") || "",
    insuranceStatus: searchParams.get("insuranceStatus") || "",
  });
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const { owners } = useVehicleOwners();

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hasActiveFilters =
    searchQuery !== "" ||
    typeFilter !== "all" ||
    statusFilter !== "" ||
    ownerTypeFilter !== "" ||
    ownerNameFilter !== "" ||
    fuelTypeFilter !== "" ||
    fcStatusFilter !== "" ||
    insuranceStatusFilter !== "";

  // ─── URL sync ───
  const syncUrl = useCallback(
    (
      p: number,
      ps: number,
      search: string,
      type: VehicleType | "all",
      status: string,
      ownerType: string,
      ownerName: string,
      fuelType: string,
      fcStatus: string,
      insuranceStatus: string,
    ) => {
      const params = new URLSearchParams();
      if (p > 1) params.set("page", String(p));
      if (ps !== 10) params.set("pageSize", String(ps));
      if (search) params.set("search", search);
      if (type !== "all") params.set("type", type);
      if (status) params.set("status", status);
      if (ownerType) params.set("ownerType", ownerType);
      if (ownerName) params.set("ownerName", ownerName);
      if (fuelType) params.set("fuelType", fuelType);
      if (fcStatus) params.set("fcStatus", fcStatus);
      if (insuranceStatus) params.set("insuranceStatus", insuranceStatus);
      const qs = params.toString();
      router.replace(`/admin/vehicles${qs ? `?${qs}` : ""}`, {
        scroll: false,
      });
    },
    [router],
  );

  // ─── Atomic fetch — accepts explicit params to avoid stale-state cascades ───
  // requestIdRef guards against out-of-order responses: if the user changes
  // page/filters again before an in-flight request resolves, the older
  // response is discarded instead of clobbering the newer one.
  const requestIdRef = useRef(0);
  const fetchVehicles = useCallback(
    async (opts?: {
      overridePage?: number;
      overridePageSize?: number;
      overrideSearch?: string;
      overrideType?: VehicleType | "all";
      overrideStatus?: string;
      overrideOwnerType?: string;
      overrideOwnerName?: string;
      overrideFuelType?: string;
      overrideFcStatus?: string;
      overrideInsuranceStatus?: string;
      overridePapers?: boolean;
    }) => {
      const p = opts?.overridePage ?? page;
      const ps = opts?.overridePageSize ?? pageSize;
      const search = opts?.overrideSearch ?? debouncedQuery;
      const type = opts?.overrideType ?? typeFilter;
      const st = opts?.overrideStatus ?? statusFilter;
      const ot = opts?.overrideOwnerType ?? ownerTypeFilter;
      const on = opts?.overrideOwnerName ?? ownerNameFilter;
      const ft = opts?.overrideFuelType ?? fuelTypeFilter;
      const fcs = opts?.overrideFcStatus ?? fcStatusFilter;
      const ins = opts?.overrideInsuranceStatus ?? insuranceStatusFilter;
      const pd = opts?.overridePapers ?? papersOnly;

      const requestId = ++requestIdRef.current;

      setLoading(true);
      setFetchError(null);
      // Optimistic URL sync
      syncUrl(p, ps, search, type, st, ot, on, ft, fcs, ins);

      const params = new URLSearchParams({
        page: String(p),
        pageSize: String(ps),
      });
      if (search) params.set("search", search);
      if (type !== "all") params.set("type", type);
      if (st) params.set("status", st);
      if (ot) params.set("ownerType", ot);
      if (on) params.set("ownerName", on);
      if (ft) params.set("fuelType", ft);
      if (fcs) params.set("fcStatus", fcs);
      if (ins) params.set("insuranceStatus", ins);
      if (pd) params.set("papers", "due");
      const result = await callApi<{ data: Vehicle[]; total: number; stats?: typeof stats }>(`/api/vehicles?${params}`);
      if (requestIdRef.current !== requestId) return; // superseded by a newer request
      setLoading(false);
      if (!result.ok) {
        setFetchError(
          "We couldn\u2019t load your vehicles. Please check your connection and try again.",
        );
        return;
      }

      setVehicles(result.data.data ?? []);
      setTotal(result.data.total ?? 0);
      if (result.data.stats) setStats(result.data.stats);

      // Sync state on success
      setPage(p);
      setPageSize(ps);
      setDebouncedQuery(search);
      setTypeFilter(type);
      setStatusFilter(st);
      setOwnerTypeFilter(ot);
      setOwnerNameFilter(on);
      setFuelTypeFilter(ft);
      setFcStatusFilter(fcs);
      setInsuranceStatusFilter(ins);
    },
    [
      page,
      pageSize,
      debouncedQuery,
      typeFilter,
      statusFilter,
      ownerTypeFilter,
      ownerNameFilter,
      fuelTypeFilter,
      fcStatusFilter,
      insuranceStatusFilter,
      papersOnly,
      syncUrl,
    ],
  );

  // Initial fetch on mount
  const initialFetchDone = useRef(false);
  useEffect(() => {
    if (!initialFetchDone.current) {
      initialFetchDone.current = true;
      fetchVehicles();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounce search — fires a single atomic fetch with page=1
  useEffect(() => {
    // Skip if search hasn't actually changed from what was fetched
    if (searchQuery === debouncedQuery) return;

    debounceRef.current = setTimeout(() => {
      fetchVehicles({ overrideSearch: searchQuery, overridePage: 1 });
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery]);

  // ─── Filter/page change handlers (all atomic, no cascading effects) ───
  const openDrawer = () => {
    setDrawerFilters({
      type: typeFilter,
      status: statusFilter,
      ownerType: ownerTypeFilter,
      ownerName: ownerNameFilter,
      fuelType: fuelTypeFilter,
      fcStatus: fcStatusFilter,
      insuranceStatus: insuranceStatusFilter,
    });
    setIsDrawerOpen(true);
  };

  const applyDrawerFilters = () => {
    setTypeFilter(drawerFilters.type);
    setStatusFilter(drawerFilters.status);
    setOwnerTypeFilter(drawerFilters.ownerType);
    setOwnerNameFilter(drawerFilters.ownerName);
    setFuelTypeFilter(drawerFilters.fuelType);
    setFcStatusFilter(drawerFilters.fcStatus);
    setInsuranceStatusFilter(drawerFilters.insuranceStatus);
    setPage(1);
    setIsDrawerOpen(false);
    fetchVehicles({
      overrideType: drawerFilters.type,
      overrideStatus: drawerFilters.status,
      overrideOwnerType: drawerFilters.ownerType,
      overrideOwnerName: drawerFilters.ownerName,
      overrideFuelType: drawerFilters.fuelType,
      overrideFcStatus: drawerFilters.fcStatus,
      overrideInsuranceStatus: drawerFilters.insuranceStatus,
      overridePage: 1,
    });
  };

  const resetFilters = useCallback(() => {
    setSearchQuery("");
    setTypeFilter("all");
    setStatusFilter("");
    setOwnerTypeFilter("");
    setOwnerNameFilter("");
    setFuelTypeFilter("");
    setFcStatusFilter("");
    setInsuranceStatusFilter("");
    setDrawerFilters({
      type: "all",
      status: "",
      ownerType: "",
      ownerName: "",
      fuelType: "",
      fcStatus: "",
      insuranceStatus: "",
    });
    setIsDrawerOpen(false);
    setPage(1);
    fetchVehicles({
      overrideSearch: "",
      overrideType: "all",
      overrideStatus: "",
      overrideOwnerType: "",
      overrideOwnerName: "",
      overrideFuelType: "",
      overrideFcStatus: "",
      overrideInsuranceStatus: "",
      overridePapers: false,
      overridePage: 1,
    });
    setPapersOnly(false);
  }, [fetchVehicles]);

  const handlePageChange = (p: number) => {
    setPage(p);
    fetchVehicles({ overridePage: p });
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setPage(1);
    fetchVehicles({ overridePage: 1, overridePageSize: size });
  };

  // Edit Modal State
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);

  // Document Modal State
  const [isDocOpen, setIsDocOpen] = useState(false);
  const [docVehicle, setDocVehicle] = useState<Vehicle | null>(null);
  const [isImagesOpen, setIsImagesOpen] = useState(false);
  const [imagesVehicle, setImagesVehicle] = useState<Vehicle | null>(null);

  // Delete Modal State
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deletingVehicle, setDeletingVehicle] = useState<Vehicle | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Create Modal State
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const fetchVehiclesRefetch = useCallback(() => {
    // Re-fetch current page (used after create/edit/delete), and clear the
    // stored vehicle list so every dropdown loads the change too.
    dispatch(clearVehicles());
    fetchVehicles();
  }, [fetchVehicles, dispatch]);

  const handleEditClick = (vehicle: Vehicle) => {
    setEditingVehicle(vehicle);
    setIsEditOpen(true);
  };

  // Tracks which vehicle the open delete dialog currently targets, independent
  // of React state timing — used to detect if the target changed while a
  // delete request was in flight (see handleDeleteVehicle).
  const activeDeleteIdRef = useRef<number | null>(null);

  const handleDeleteClick = (vehicle: Vehicle) => {
    setDeletingVehicle(vehicle);
    activeDeleteIdRef.current = vehicle.id;
    setDeleteError(null);
    setIsDeleteOpen(true);
  };

  const handleDeleteVehicle = async () => {
    if (!deletingVehicle) return;
    const targetId = deletingVehicle.id;

    setIsDeleting(true);
    setDeleteError(null);

    const result = await deleteVehicle(targetId);

    if (!result.success) {
      setDeleteError(result.error ?? "Unexpected error deleting vehicle.");
      setIsDeleting(false);
      return;
    }

    // Refetch to get fresh data from the server
    dispatch(clearVehicles());
    await fetchVehicles();

    setIsDeleting(false);
    // Only close/clear the dialog if it's still targeting the vehicle we just
    // deleted. The Cancel button and modal dismissal are disabled while
    // isDeleting, so this shouldn't normally trigger — it's a safety net
    // against a stale completion clobbering a dialog reopened for another
    // vehicle.
    if (activeDeleteIdRef.current === targetId) {
      setIsDeleteOpen(false);
      setDeletingVehicle(null);
    }
  };

  if (authLoading) return <PageSkeleton variant="admin" />;
  if (fetchError && vehicles.length === 0)
    return (
      <ErrorState
        title="Error"
        description={fetchError}
        onRetry={() => fetchVehicles()}
      />
    );

  return (
    <Box2>
      <PageHeader
        title="Vehicles"
        description="Manage your fleet of buses, cars, and trucks."
        primaryAction={
          canEdit
            ? { label: "Add Vehicle", phoneLabel: "Add", testId: "vehicles-add-btn", onClick: () => setIsCreateOpen(true) }
            : undefined
        }
      />

      <Card className="ss-panel">
        <StyledCardHeader>
          <Stack>
            {/* The phone top bar already says "Vehicles", so the panel
                heading would only repeat it. */}
            {!isMobile && (
              <StyledCardTitle>
                Vehicle List
                {!loading && hasActiveFilters && (
                  <Text4>
                    ({total} of {stats.total})
                  </Text4>
                )}
              </StyledCardTitle>
            )}
            <Row2>
              <PhoneSearch label="Search vehicles" active={searchQuery !== ""} onCancel={() => { setSearchQuery(""); fetchVehicles({ overrideSearch: "", overridePage: 1 }); }}>
                <Box3>
                  <Input
                    data-testid="vehicles-search-input"
                    placeholder={isMobile ? "Search vehicle number" : "Search vehicle number..."}
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                    }}
                    icon={<SearchIcon size={16} />}
                    clearable
                    clearLabel="Clear search"
                    clearTestId="vehicles-search-clear-btn"
                    onClear={() => {
                      setSearchQuery("");
                      fetchVehicles({ overrideSearch: "", overridePage: 1 });
                    }}
                  />
                </Box3>
              </PhoneSearch>
              {!isMobile && (
                <StyledButton
                  onClick={openDrawer}
                  showLabel="desktop"
                  count={
                    (typeFilter !== "all" ? 1 : 0) +
                    (statusFilter !== "" ? 1 : 0) +
                    (ownerTypeFilter !== "" ? 1 : 0) +
                    (ownerNameFilter !== "" ? 1 : 0) +
                    (fuelTypeFilter !== "" ? 1 : 0) +
                    (fcStatusFilter !== "" ? 1 : 0) +
                    (insuranceStatusFilter !== "" ? 1 : 0)
                  }
                />
              )}
              <PhoneBarButton
                label="Filters"
                icon={<SlidersHorizontalIcon size={22} />}
                count={(typeFilter !== "all" ? 1 : 0) +
                  (statusFilter !== "" ? 1 : 0) +
                  (ownerTypeFilter !== "" ? 1 : 0) +
                  (ownerNameFilter !== "" ? 1 : 0) +
                  (fuelTypeFilter !== "" ? 1 : 0) +
                  (fcStatusFilter !== "" ? 1 : 0) +
                  (insuranceStatusFilter !== "" ? 1 : 0)}
                onClick={openDrawer}
                testId="vehicles-filters-phone"
              />
              {/* On a phone the Filters count says filters are on, and the sheet clears them. */}
              {hasActiveFilters && !isMobile && (
                <VehiclesFilterClearBtn
                  data-testid="vehicles-filter-clear-btn"
                  variant="ghost"
                  size="sm"
                  onClick={resetFilters}
                  icon={<XIcon size={14} />}
                >
                  Clear
                </VehiclesFilterClearBtn>
              )}
            </Row2>
          </Stack>
          {isMobile && (
            <PhoneTools>
              {(papersDue > 0 || papersOnly) && (
                <NoticeCard
                  testId="vehicles-papers-notice"
                  icon={<FileTextIcon size={20} />}
                  title={`${papersDue} ${papersDue === 1 ? "paper needs" : "papers need"} attention`}
                  description={
                    papersOnly
                      ? "Showing only these · tap to show all"
                      : [
                          papers.expired ? `${papers.expired} expired` : null,
                          papers.expiring ? `${papers.expiring} ending soon` : null,
                        ]
                          .filter(Boolean)
                          .join(" · ")
                  }
                  pressed={papersOnly}
                  onClick={() => {
                    const next = !papersOnly;
                    setPapersOnly(next);
                    setPage(1);
                    fetchVehicles({ overridePapers: next, overridePage: 1 });
                  }}
                />
              )}
            </PhoneTools>
          )}
        </StyledCardHeader>
        <StyledCardContent>

          {fetchError && !loading && (
            <Alert
              tone="danger"
              size="sm"
              action={
                <Button variant="outline" size="sm" onClick={() => void fetchVehicles()}>
                  Try again
                </Button>
              }
            >
              {fetchError}
            </Alert>
          )}

          {/* Table — ListTable renders it as cards below md */}
          <ListTable<Vehicle> caption="Vehicles"
            rowClickable
            onRowClick={(row) => router.push(`/admin/vehicles/${row.id}`)}
            mobileCard={(row) => <VehiclePhoneRow vehicle={row} query={debouncedQuery} />}
            columns={isMobile ? [
              {
                key: "vehicle_number",
                header: "Vehicle No.",
                width: 140,
                // Also the title of the row's action sheet: spaced as the plate is.
                cell: (row) => (
                  <Text6>
                    {debouncedQuery ? (
                      <Highlight text={row.vehicle_number} query={debouncedQuery} />
                    ) : (
                      spacedPlate(row.vehicle_number)
                    )}
                  </Text6>
                ),
              },
              {
                key: "vehicle_type",
                header: "Type",
                width: 175,
                mobile: "subtitle",
                cell: (row) => (
                  <Row7>
                    <VehicleTypeIcon vehicleType={row.vehicle_type} truckType={row.truck_type} />
                    <StyledText>
                      <TruncatedText text={getVehicleTypeLabel(row.vehicle_type)} />
                    </StyledText>
                  </Row7>
                ),
              },
              {
                key: "documents",
                header: "Documents",
                width: 250,
                mobile: "hidden",
                cell: (row) => (
                  <Row3>
                    <Button
                      data-testid={`desktop-doc-btn-${row.id}`}
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setDocVehicle(row);
                        setIsDocOpen(true);
                      }}
                      icon={<FolderOpenIcon size={16} />}
                    >
                      Manage Docs
                    </Button>
                    <Button
                      data-testid={`desktop-images-btn-${row.id}`}
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setImagesVehicle(row);
                        setIsImagesOpen(true);
                      }}
                    >
                      Images
                    </Button>
                  </Row3>
                ),
              },
              {
                key: "model",
                header: "Model",
                width: 180,
                mobile: "subtitle",
                cell: (row) => (
                  <TruncatedText text={[row.company, row.model].filter(Boolean).join(" ") || "—"} />
                ),
              },
              {
                key: "owner_type",
                header: "Owner Type",
                width: 140,
                mobile: "hidden",
                cell: (row) => getOwnerTypeLabel(row.owner_type),
              },
              {
                key: "owner_name",
                header: "Owner Name",
                width: 180,
                cell: (row) => <TruncatedText text={row.owner_name || "—"} />,
              },
              {
                key: "details",
                header: "Details",
                width: 150,
                cell: (row) => <TruncatedText text={getVehicleSubDetail(row)} />,
              },
              {
                key: "status",
                header: "Status",
                width: 120,
                mobile: "trailing",
                cell: (row) => (
                  <Badge
                    variant={
                      getStatusBadgeVariant(row.status) as
                        | "default"
                        | "destructive"
                        | "secondary"
                        | "outline"
                    }
                  >
                    {row.status}
                  </Badge>
                ),
              },
              {
                key: "last_service_date",
                header: "Last Service",
                width: 130,
                cell: (row) => (row.last_service_date ? formatDocDate(row.last_service_date) : "N/A"),
              },
              {
                key: "fc_status",
                header: "FC",
                width: 290,
                cell: (row) => (
                  <DocExpiryCell
                    label="FC"
                    status={row.fc_status}
                    start={row.fc_start_date}
                    end={row.fc_end_date}
                  />
                ),
              },
              {
                key: "insurance_status",
                header: "Insurance",
                width: 290,
                cell: (row) => (
                  <DocExpiryCell
                    label="Insurance"
                    status={row.insurance_status}
                    start={row.insurance_start_date}
                    end={row.insurance_end_date}
                  />
                ),
              },
            ] : [
              {
                key: "vehicle_number",
                header: "Vehicle",
                cell: (row) => (
                  <Stack4>
                    <Text6>
                      <Highlight text={row.vehicle_number} query={debouncedQuery} />
                    </Text6>
                    <Text8>
                      <TruncatedText text={[row.company, row.model].filter(Boolean).join(" ") || "—"} maxWidth="9rem" />
                    </Text8>
                  </Stack4>
                ),
              },
              {
                key: "vehicle_type",
                header: "Type",
                cell: (row) => (
                  <Stack4>
                    <Row7>
                      <VehicleTypeIcon vehicleType={row.vehicle_type} truckType={row.truck_type} />
                      <StyledText>{getVehicleTypeLabel(row.vehicle_type)}</StyledText>
                    </Row7>
                    <Text8>
                      <TruncatedText text={getVehicleSubDetail(row)} maxWidth="10rem" />
                    </Text8>
                  </Stack4>
                ),
              },
              {
                key: "status",
                header: "Status",
                cell: (row) => (
                  <Badge
                    variant={
                      getStatusBadgeVariant(row.status) as
                        | "default"
                        | "destructive"
                        | "secondary"
                        | "outline"
                    }
                  >
                    {row.status}
                  </Badge>
                ),
              },
              {
                key: "fc_status",
                header: "FC expiry",
                cell: (row) => <ExpiryStack status={row.fc_status} start={row.fc_start_date} end={row.fc_end_date} />,
              },
              {
                key: "insurance_status",
                header: "Insurance expiry",
                cell: (row) => <ExpiryStack status={row.insurance_status} start={row.insurance_start_date} end={row.insurance_end_date} />,
              },
              {
                key: "owner_name",
                header: "Owner",
                cell: (row) => (
                  <Stack4>
                    <TruncatedText text={row.owner_name || "—"} maxWidth="8rem" />
                    <Text8>{getOwnerTypeLabel(row.owner_type)}</Text8>
                  </Stack4>
                ),
              },
              {
                key: "documents",
                header: "Files",
                cell: (row) => (
                  <Row3>
                    <Button
                      data-testid={`desktop-doc-btn-${row.id}`}
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setDocVehicle(row);
                        setIsDocOpen(true);
                      }}
                      aria-label="Manage Docs"
                    >
                      Docs
                    </Button>
                    <Button
                      data-testid={`desktop-images-btn-${row.id}`}
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setImagesVehicle(row);
                        setIsImagesOpen(true);
                      }}
                    >
                      Images
                    </Button>
                  </Row3>
                ),
              },
            ]}
            data={vehicles}
            rowKey={(row) => row.id.toString()}
            loading={loading}
            emptyNode={
              hasActiveFilters ? (
                <EmptyState
                  icon={SearchIcon}
                  title="No Matches Found"
                  description="No vehicles match your current search or filter. Try adjusting your criteria."
                  actionLabel="Clear Filters"
                  onAction={resetFilters}
                />
              ) : (
                <EmptyState
                  icon={TruckIcon}
                  title="No Vehicles Found"
                  description="You haven’t added any vehicles yet. Add your first vehicle to get started."
                  actionLabel="Add Vehicle"
                  onAction={() => setIsCreateOpen(true)}
                />
              )
            }
            rowActions={[
              // Desktop has these as buttons in the Documents column;
              // on phones they join the card's "⋯" sheet.
              {
                key: "documents",
                label: "Documents",
                icon: <FolderOpenIcon size={14} />,
                onClick: (row) => {
                  setDocVehicle(row);
                  setIsDocOpen(true);
                },
                mobileOnly: true,
              },
              {
                key: "images",
                label: "Images",
                icon: <GridIcon size={14} />,
                onClick: (row) => {
                  setImagesVehicle(row);
                  setIsImagesOpen(true);
                },
                mobileOnly: true,
              },
              ...(canManage
                ? [
                    {
                      key: "edit",
                      label: "Edit vehicle",
                      icon: <PencilIcon size={14} />,
                      onClick: (row: Vehicle) => handleEditClick(row),
                    },
                    {
                      key: "delete",
                      label: "Delete vehicle",
                      icon: <Trash2Icon size={14} />,
                      variant: "danger" as const,
                      onClick: (row: Vehicle) => handleDeleteClick(row),
                    },
                  ]
                : []),
            ]}
          />
        

          {total > 0 && (
            <Box4>
              <Pagination
                page={page}
                totalCount={total}
                pageSize={pageSize}
                loading={loading}
                onPageChange={handlePageChange}
                onPageSizeChange={handlePageSizeChange}
              />
            </Box4>
          )}
        </StyledCardContent>
      </Card>

      {/* Edit Vehicle Modal */}
      <EditVehicleModal
        isOpen={isEditOpen}
        vehicle={editingVehicle}
        onClose={() => setIsEditOpen(false)}
        onSuccess={fetchVehiclesRefetch}
      />

      {/* Delete Confirmation Modal */}
      <Modal
        open={isDeleteOpen}
        onOpenChange={(open) => {
          if (!isDeleting) setIsDeleteOpen(open);
        }}
      >
        <StyledModalContent>
          <Stack2>
            <Box5>
              <StyledTrash2Icon size={24} />
            </Box5>
            <Box>
              <Heading2 level={3}>
                Delete Vehicle
              </Heading2>
              <Paragraph2>
                Are you sure you want to delete this vehicle? This action cannot
                be undone.
              </Paragraph2>
            </Box>
            {deletingVehicle && (
              <Box6>
                <Paragraph3>{deletingVehicle.vehicle_number}</Paragraph3>
                <Paragraph4>
                  {deletingVehicle.company} {deletingVehicle.model}
                </Paragraph4>
              </Box6>
            )}
            {deleteError && (
              <Row4>
                <Text7>{deleteError}</Text7>
                <StyledButton2
                  variant="ghost"
                  size="icon"
                  type="button"
                  onClick={() => setDeleteError(null)}
                >
                  <XIcon size={16} />
                </StyledButton2>
              </Row4>
            )}
            <Row5>
              <StyledButton3
                variant="outline"
                onClick={() => setIsDeleteOpen(false)}
                disabled={isDeleting}
              >
                Cancel
              </StyledButton3>
              <StyledButton3
                data-testid="vehicles-delete-confirm-btn"
                variant="destructive"
                onClick={handleDeleteVehicle}
                disabled={isDeleting}
              >
                {isDeleting && <StyledSpinner size="sm" />}
                {isDeleting ? "Deleting..." : "Delete Vehicle"}
              </StyledButton3>
            </Row5>
          </Stack2>
        </StyledModalContent>
      </Modal>

      {/* Document Management Modal */}
      <DocumentModal
        isOpen={isDocOpen}
        onClose={() => setIsDocOpen(false)}
        vehicle={docVehicle}
        onUpdate={(documentType, newUrl) => {
          // fc_status/insurance_status are computed server-side from these
          // date columns — a local patch can't refresh them, so refetch.
          const isExpiryDateField =
            documentType === "fc_start_date" ||
            documentType === "fc_end_date" ||
            documentType === "insurance_start_date" ||
            documentType === "insurance_end_date";

          if (documentType && docVehicle) {
            const value = newUrl || null;
            setVehicles((prev) =>
              prev.map((v) =>
                v.id === docVehicle.id ? { ...v, [documentType]: value } : v,
              ),
            );
            setDocVehicle((prev) =>
              prev ? { ...prev, [documentType]: value } : null,
            );
          }
          // Statuses are computed server-side, so a date change still needs
          // the refetch on top of the local patch above (which keeps the open
          // dialog from re-syncing to the old dates).
          if (isExpiryDateField || !docVehicle) {
            fetchVehiclesRefetch();
          }
        }}
      />

      {/* Vehicle Images Modal */}
      {imagesVehicle && (
        <VehicleImagesModal
          isOpen={isImagesOpen}
          onClose={() => setIsImagesOpen(false)}
          vehicleId={imagesVehicle.id}
          vehicleNumber={imagesVehicle.vehicle_number}
          canManage={canManage}
        />
      )}

      {/* Create Vehicle Modal */}
      <CreateVehicleModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSuccess={fetchVehiclesRefetch}
      />
      {/* ── Filter Drawer ── */}
      <FilterDrawer
        open={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onApply={applyDrawerFilters}
        onClear={() => {
          resetFilters();
          setIsDrawerOpen(false);
        }}
      >
        <Stack3>
          <StyledLabel>Type of Vehicle</StyledLabel>
          <Select
            value={drawerFilters.type}
            onValueChange={(v) =>
              setDrawerFilters((p) => ({
                ...p,
                type: v as VehicleType | "all",
              }))
            }
          >
            <StyledSelectTrigger>
              <SelectValue placeholder="All Types" />
            </StyledSelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              {VEHICLE_TYPES.map((t) => (
                <SelectItem key={t.value} value={t.value}>
                  {t.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Stack3>

        <Stack3>
          <StyledLabel>Status</StyledLabel>
          <Select
            value={drawerFilters.status || "all"}
            onValueChange={(v) =>
              setDrawerFilters((p) => ({
                ...p,
                status: v === "all" ? "" : v,
              }))
            }
          >
            <StyledSelectTrigger>
              <SelectValue placeholder="All Statuses" />
            </StyledSelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="Active">Active</SelectItem>
              <SelectItem value="Maintenance">Maintenance</SelectItem>
              <SelectItem value="Idle">Idle</SelectItem>
            </SelectContent>
          </Select>
        </Stack3>

        <Stack3>
          <StyledLabel>Fuel</StyledLabel>
          <Select
            value={drawerFilters.fuelType || "all"}
            onValueChange={(v) =>
              setDrawerFilters((p) => ({
                ...p,
                fuelType: v === "all" ? "" : v,
              }))
            }
          >
            <StyledSelectTrigger>
              <SelectValue placeholder="All Fuel Types" />
            </StyledSelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Fuel Types</SelectItem>
              {FUEL_TYPES.map((f) => (
                <SelectItem key={f.value} value={f.value}>
                  {f.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Stack3>

        <Stack3>
          <StyledLabel>FC Status</StyledLabel>
          <Select
            value={drawerFilters.fcStatus || "all"}
            onValueChange={(v) =>
              setDrawerFilters((p) => ({
                ...p,
                fcStatus: v === "all" ? "" : v,
              }))
            }
          >
            <StyledSelectTrigger>
              <SelectValue placeholder="All" />
            </StyledSelectTrigger>
            <SelectContent>
              {DOC_EXPIRY_STATUS_OPTIONS.map((o) => (
                <SelectItem key={o.value || "all"} value={o.value || "all"}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Stack3>

        <Stack3>
          <StyledLabel>Insurance Status</StyledLabel>
          <Select
            value={drawerFilters.insuranceStatus || "all"}
            onValueChange={(v) =>
              setDrawerFilters((p) => ({
                ...p,
                insuranceStatus: v === "all" ? "" : v,
              }))
            }
          >
            <StyledSelectTrigger>
              <SelectValue placeholder="All" />
            </StyledSelectTrigger>
            <SelectContent>
              {DOC_EXPIRY_STATUS_OPTIONS.map((o) => (
                <SelectItem key={o.value || "all"} value={o.value || "all"}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Stack3>

        <Stack3>
          <StyledLabel>Owner Type</StyledLabel>
          <Select
            value={drawerFilters.ownerType || "all"}
            onValueChange={(v) =>
              setDrawerFilters((p) => ({
                ...p,
                ownerType: v === "all" ? "" : v,
                // Clear a name that no longer belongs to the newly chosen type.
                ownerName:
                  v === "all"
                    ? p.ownerName
                    : owners.find((o) => o.name === p.ownerName)
                          ?.owner_type === v
                      ? p.ownerName
                      : "",
              }))
            }
          >
            <StyledSelectTrigger>
              <SelectValue placeholder="All Owner Types" />
            </StyledSelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Owner Types</SelectItem>
              {OWNER_TYPES.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Stack3>

        <Stack3>
          <StyledLabel>Owner Name</StyledLabel>
          <Select
            value={drawerFilters.ownerName || "all"}
            onValueChange={(v) =>
              setDrawerFilters((p) => ({
                ...p,
                ownerName: v === "all" ? "" : v,
              }))
            }
          >
            <StyledSelectTrigger>
              <SelectValue placeholder="All Owners" />
            </StyledSelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Owners</SelectItem>
              {owners
                .filter(
                  (o) =>
                    drawerFilters.ownerType === "" ||
                    o.owner_type === drawerFilters.ownerType,
                )
                .map((o) => (
                  <SelectItem key={o.id} value={o.name}>
                    {o.name}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </Stack3>
      </FilterDrawer>
    </Box2>
  );
}
