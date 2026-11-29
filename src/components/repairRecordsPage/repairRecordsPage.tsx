"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import dynamic from "next/dynamic";
import { Trash2Icon, PencilIcon, SlidersHorizontalIcon, InboxIcon, FolderOpenIcon, CheckCircleIcon, DownloadIcon } from "@ui/icons";
import { PageHeader } from "@ui/patterns/pageHeader";
import { Card } from "@ui/components/card";
import { ListTable } from "@ui/patterns/enterpriseTable";
import { Badge } from "@ui/components/badge";
import { Select, SelectContent, SelectItem, SelectValue } from "@ui/components/select";
import { Spinner } from "@ui/components/spinner";
import { PageSkeleton } from "@ui/patterns/pageSkeleton";
import { ErrorState } from "@ui/patterns/errorState";
import { EmptyState } from "@ui/patterns/emptyState";
import { Pagination } from "@ui/components/pagination";
import { Combobox } from "@ui/components/combobox";
import { FilterDrawer } from "@ui/patterns/filterDrawer";
import { useAuth } from "@/context/AuthContext";
import { canEdit as canEditRole, isAdmin as isAdminRole } from "@/lib/routePermissions";
import { StatCard } from "@ui/patterns/statCard";
import type { Vehicle } from "@/components/vehiclesPage/vehiclesPage.types";
import type {
  Technician,
  SpecializationOption,
} from "@/components/techniciansPage";
import type {
  RepairRecordWithVehicle,
  RepairSummary,
  RepairCategory,
  RepairStatus,
} from "./repairRecordsPage.types";
import { vehicleLabel } from "@/lib/vehicleLabel";
import { Box2, Box3, Box4, Box5, Box6, RepairRecordsExportBtn, Row, Row2, Stack, StyledBadge, StyledButton, StyledButton2, StyledCardContent, StyledCardHeader, StyledCardTitle, StyledInput, StyledSelectTrigger, Text2, Text3, Text4, Row3, Row4, Stack2, Stack3, StyledLabel, StyledSettingsIcon, StyledText, StyledText2, StyledText3, StyledText4, StyledText5, StyledZapIcon, Grid, Row5 } from "./repairRecordsPage.styled";

// Lazy-loaded: only needed once a user opens one of these modals, so they
// shouldn't bloat the initial page chunk that has to load before anything
// (including the skeleton) can paint.
const ConfirmModal = dynamic(
  () => import("@ui/patterns/confirmModal").then((m) => m.ConfirmModal),
  { ssr: false },
);
const RepairModal = dynamic(
  () => import("@/components/repairModal").then((m) => m.RepairModal),
  { ssr: false },
);

const DEFAULT_PAGE_SIZE = 10;

const fmtCurrency = (n: number) =>
  `₹${n.toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

export function RepairRecordsPage() {
  const { userRole, loading: authLoading } = useAuth();
  const canEdit = canEditRole(userRole);
  // Edit/delete are admin-tier only (staff can add but not modify existing records).
  const canManage = isAdminRole(userRole);

  // ─── Data State ───
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [specializations, setSpecializations] = useState<
    SpecializationOption[]
  >([]);
  const [repairOptions, setRepairOptions] = useState<Record<string, string[]>>({
    electrical: [],
    mechanical: [],
  });
  const [records, setRecords] = useState<RepairRecordWithVehicle[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [selectedVehicleId, setSelectedVehicleId] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [category, setCategory] = useState<RepairCategory | "">("");
  const [status, setStatus] = useState<RepairStatus | "">("");
  const [summary, setSummary] = useState<RepairSummary>({
    totalCount: 0,
    totalCost: 0,
    electricalCost: 0,
    mechanicalCost: 0,
    openCount: 0,
    closedCount: 0,
  });

  // ─── Loading / Error ───
  const [vehiclesLoading, setVehiclesLoading] = useState(true);
  const [recordsLoading, setRecordsLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const msgTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (msgTimeoutRef.current) clearTimeout(msgTimeoutRef.current); }, []);

  // Skip summary on page-only changes
  const skipSummaryRef = useRef(false);

  // ─── Drawer State ───
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerFilters, setDrawerFilters] = useState({
    fromDate: "",
    toDate: "",
    category: "" as RepairCategory | "",
    status: "" as RepairStatus | "",
  });

  // ─── Modal State ───
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editRecord, setEditRecord] = useState<RepairRecordWithVehicle | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] =
    useState<RepairRecordWithVehicle | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // ─── Fetch Reference Data ───
  useEffect(() => {
    const fetchReferenceData = async () => {
      try {
        const [vehiclesRes, techRes, specRes, issuesRes] = await Promise.all([
          fetch("/api/vehicles")
            .then((r) => r.json())
            .catch(() => ({ data: { data: [] } })),
          fetch("/api/technicians?include_inactive=true&pageSize=1000")
            .then((r) => r.json())
            .catch(() => ({ data: { data: [] } })),
          fetch("/api/specializations")
            .then((r) => r.json())
            .catch(() => ({ data: [] })),
          fetch("/api/repair-issues")
            .then((r) => r.json())
            .catch(() => ({ data: null })),
        ]);

        setVehicles(vehiclesRes?.data?.data ?? []);
        if (techRes?.data?.data && Array.isArray(techRes.data.data)) {
          setTechnicians(techRes.data.data);
        }
        if (specRes?.data && Array.isArray(specRes.data)) {
          setSpecializations(specRes.data);
        }
        if (issuesRes?.success && issuesRes.data) {
          setRepairOptions(issuesRes.data);
        }
      } catch {
        setError("Failed to load page data");
      } finally {
        setVehiclesLoading(false);
      }
    };
    fetchReferenceData();
  }, []);

  // ─── Callbacks for Inline Data Creation ───
  const handleIssueAdded = useCallback(
    (category: string, issueName: string) => {
      setRepairOptions((prev) => ({
        ...prev,
        [category]: [...(prev[category] || []), issueName],
      }));
    },
    [],
  );

  const handleTechnicianAdded = useCallback((newTech: Technician) => {
    setTechnicians((prev) => [...prev, newTech]);
  }, []);

  const handleSpecializationAdded = useCallback(
    (newSpec: SpecializationOption) => {
      setSpecializations((prev) => [...prev, newSpec]);
    },
    [],
  );

  // ─── Fetch records ───
  const fetchRecords = useCallback(
    async (opts?: {
      overrideVehicleId?: string;
      overridePage?: number;
      overridePageSize?: number;
      overrideFromDate?: string;
      overrideToDate?: string;
      overrideCategory?: RepairCategory | "";
      overrideStatus?: RepairStatus | "";
      skipSummary?: boolean;
    }) => {
      const vid = opts?.overrideVehicleId ?? selectedVehicleId;
      const p = opts?.overridePage ?? page;
      const ps = opts?.overridePageSize ?? pageSize;
      const fd = opts?.overrideFromDate ?? fromDate;
      const td = opts?.overrideToDate ?? toDate;
      const cat = opts?.overrideCategory ?? category;
      const st = opts?.overrideStatus ?? status;
      const includeSummary = !(opts?.skipSummary ?? skipSummaryRef.current);
      skipSummaryRef.current = false;

      // We no longer return early if !vid. An empty vid means "All Vehicles".
      setRecordsLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          page: p.toString(),
          pageSize: ps.toString(),
        });
        if (vid) params.set("vehicle_id", vid);
        if (fd) params.set("from_date", fd);
        if (td) params.set("to_date", td);
        if (cat) params.set("category", cat);
        if (st) params.set("status", st);
        if (!includeSummary) params.set("include_summary", "false");

        const res = await fetch(`/api/repair-records?${params}`);
        if (!res.ok) throw new Error("Failed to fetch repair records");
        const json = await res.json();
        const result = json.data ?? {};
        setRecords(result.data ?? []);
        setTotal(result.total ?? 0);
        if (result.summary) {
          setSummary(result.summary);
        }

        // Sync state on success
        setSelectedVehicleId(vid);
        setPage(p);
        setPageSize(ps);
        setFromDate(fd);
        setToDate(td);
        setCategory(cat);
        setStatus(st);
      } catch {
        setError("Failed to load repair records");
        setRecords([]);
        setTotal(0);
      } finally {
        setRecordsLoading(false);
      }
    },
    [selectedVehicleId, page, pageSize, fromDate, toDate, category, status],
  );

  // Initial fetch
  const initialFetchDone = useRef(false);
  useEffect(() => {
    if (!initialFetchDone.current) {
      initialFetchDone.current = true;
      fetchRecords();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ─── Vehicle select handler ───
  const handleVehicleChange = (id: string) => {
    // Optimistic UI updates
    setSelectedVehicleId(id);
    setPage(1);
    setFromDate("");
    setToDate("");
    setCategory("");
    setStatus("");
    setDrawerFilters({ fromDate: "", toDate: "", category: "", status: "" });
    fetchRecords({
      overrideVehicleId: id,
      overridePage: 1,
      overrideFromDate: "",
      overrideToDate: "",
      overrideCategory: "",
      overrideStatus: "",
    });
  };

  // ─── Drawer handlers ───
  const openDrawer = () => {
    setDrawerFilters({ fromDate, toDate, category, status });
    setDrawerOpen(true);
  };

  const applyDrawerFilters = () => {
    // Optimistic UI updates
    setFromDate(drawerFilters.fromDate);
    setToDate(drawerFilters.toDate);
    setCategory(drawerFilters.category);
    setStatus(drawerFilters.status);
    setPage(1);
    setDrawerOpen(false);
    fetchRecords({
      overridePage: 1,
      overrideFromDate: drawerFilters.fromDate,
      overrideToDate: drawerFilters.toDate,
      overrideCategory: drawerFilters.category,
      overrideStatus: drawerFilters.status,
    });
  };

  const clearAllFilters = () => {
    // Optimistic UI updates
    setFromDate("");
    setToDate("");
    setCategory("");
    setStatus("");
    setPage(1);
    setDrawerFilters({ fromDate: "", toDate: "", category: "", status: "" });
    setDrawerOpen(false);
    fetchRecords({
      overridePage: 1,
      overrideFromDate: "",
      overrideToDate: "",
      overrideCategory: "",
      overrideStatus: "",
    });
  };

  // ─── Export Handler ───
  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      const params = new URLSearchParams();
      if (selectedVehicleId) params.set("vehicle_id", selectedVehicleId);
      if (fromDate) params.set("from_date", fromDate);
      if (toDate) params.set("to_date", toDate);
      if (category) params.set("category", category);
      if (status) params.set("status", status);

      const res = await fetch(`/api/repair-records/export?${params}`);
      if (!res.ok) throw new Error("Export failed");
      
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "repair_records.csv";
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      if (msgTimeoutRef.current) clearTimeout(msgTimeoutRef.current);
      setSuccessMsg("Download completed successfully.");
      msgTimeoutRef.current = setTimeout(() => setSuccessMsg(null), 3000);
    } catch {
      if (msgTimeoutRef.current) clearTimeout(msgTimeoutRef.current);
      setError("Failed to download repair records.");
      msgTimeoutRef.current = setTimeout(() => setError(null), 3000);
    } finally {
      setIsDownloading(false);
    }
  };

  // Page change handlers — set state immediately for visual feedback
  const handlePageChange = (p: number) => {
    setPage(p);
    fetchRecords({ overridePage: p, skipSummary: true });
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setPage(1);
    fetchRecords({ overridePageSize: size, overridePage: 1 });
  };

  const activeFilterCount = [fromDate, toDate, category, status].filter(
    Boolean,
  ).length;
  const hasActiveFilters = activeFilterCount > 0;

  // ─── Open modals ───
  const openCreate = () => {
    setModalMode("create");
    setEditRecord(null);
    setModalOpen(true);
  };

  const openEdit = (record: RepairRecordWithVehicle) => {
    setModalMode("edit");
    setEditRecord(record);
    setModalOpen(true);
  };

  // ─── Delete handler ───
  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    setDeleteError(null);
    try {
      const res = await fetch(`/api/repair-records?id=${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json();
        setDeleteError(data.error || "Failed to delete record");
      } else {
        setDeleteTarget(null);
        fetchRecords();
      }
    } catch {
      setDeleteError("Network error");
    } finally {
      setDeleteLoading(false);
    }
  };

  const filteredRecords = records;

  const selectedVehicle = vehicles.find(
    (v) => v.id.toString() === selectedVehicleId,
  );

  if (authLoading) return <PageSkeleton variant="admin" />;
  if (error && vehicles.length === 0)
    return <ErrorState title="Error" description={error} onRetry={fetchRecords} />;

  return (
    <Box2>
      <PageHeader
        title="Repair Records"
        description="View and manage vehicle repair history."
        primaryAction={
          canEdit
            ? {
                label: vehiclesLoading ? "Loading Vehicles..." : "Add Repair Record",
                testId: "repair-records-add-btn",
                onClick: openCreate,
                disabled: vehiclesLoading || !!error,
                icon: vehiclesLoading ? <Spinner size="sm" /> : undefined,
              }
            : undefined
        }
      />

      {/* Error */}
      {error && (
        <Box3>
          {error}
        </Box3>
      )}

      {/* Success */}
      {successMsg && (
        <Box4>
          {successMsg}
        </Box4>
      )}

      {/* Summary KPI Cards Grid */}
      {summary.totalCount > 0 && (
        <Grid
          $recordsLoading={Boolean(recordsLoading)}
        >
          {/* Card 1: Total Cost */}
          <StatCard
            title="Total Cost"
            value={fmtCurrency(summary.totalCost)}
            icon={<StyledText>₹</StyledText>}
            iconBgColor="rgba(59, 130, 246, 0.12)"
            iconColor="var(--primary)"
            highlightColor="var(--primary)"
          />

          {/* Card 2: Total Repairs */}
          <StatCard
            title="Total Repairs"
            value={summary.totalCount}
            icon={<InboxIcon size={14} />}
            iconBgColor="rgba(6, 182, 212, 0.12)"
            iconColor="var(--info)"
            highlightColor="var(--info)"
          />

          {/* Card 3: Open Repairs */}
          <StatCard
            title="Open Repairs"
            value={summary.openCount}
            icon={<FolderOpenIcon size={14} />}
            iconBgColor="rgba(245, 158, 11, 0.12)"
            iconColor="var(--warning)"
            highlightColor="var(--warning)"
          />

          {/* Card 4: Closed Repairs */}
          <StatCard
            title="Closed Repairs"
            value={summary.closedCount}
            icon={<CheckCircleIcon size={14} />}
            iconBgColor="rgba(16, 185, 129, 0.12)"
            iconColor="var(--success)"
            highlightColor="var(--success)"
          />

          {/* Card 5: Electrical */}
          <StatCard
            title="Electrical"
            value={fmtCurrency(summary.electricalCost)}
            icon={<StyledZapIcon size={14} />}
            iconBgColor="rgba(56, 189, 248, 0.12)"
            iconColor="var(--info)"
            highlightColor="var(--info)"
          />

          {/* Card 6: Mechanical */}
          <StatCard
            title="Mechanical"
            value={fmtCurrency(summary.mechanicalCost)}
            icon={<StyledSettingsIcon size={14} />}
            iconBgColor="rgba(249, 115, 22, 0.12)"
            iconColor="var(--warning-subtle-foreground)"
            highlightColor="var(--warning-subtle-foreground)"
          />
        </Grid>
      )}

      {/* Records Card */}
      {true && (
        <Card className="ss-panel">
          <StyledCardHeader>
            <Stack>
              <StyledCardTitle>
                Repair History for {selectedVehicle ? (
                  <StyledText2>{selectedVehicle.vehicle_number}</StyledText2>
                ) : (
                  "All Vehicles"
                )}
              </StyledCardTitle>
              <Row>
                <Box5>
                  <Combobox
                    id="repairVehicleFilter"
                    options={vehicles}
                    value={selectedVehicleId}
                    onValueChange={handleVehicleChange}
                    getOptionValue={(v) => v.id.toString()}
                    getOptionLabel={(v) =>
                      vehicleLabel(v)
                    }
                    getOptionKeywords={(v) => [v.vehicle_number, v.company, v.model]}
                    placeholder={
                      vehiclesLoading ? "Loading vehicles..." : "Search vehicle..."
                    }
                    emptyMessage="No vehicles found."
                    disabled={vehiclesLoading}
                  />
                </Box5>
                <StyledButton
                  variant="outline"
                  onClick={openDrawer}
                  aria-label="Filters"
                >
                  <SlidersHorizontalIcon size={16} />
                  <Text2>Filters</Text2>
                  {activeFilterCount > 0 && (
                    <Row3>
                      {activeFilterCount}
                    </Row3>
                  )}
                </StyledButton>
                <RepairRecordsExportBtn
                  data-testid="repair-records-export-btn"
                  variant="outline"
                  onClick={handleDownload}
                  disabled={isDownloading || recordsLoading}
                >
                  {isDownloading ? (
                    <Spinner size="sm" />
                  ) : (
                    <DownloadIcon size={16} />
                  )}
                  <Text3>Export</Text3>
                </RepairRecordsExportBtn>
                {hasActiveFilters && (
                  <StyledButton2
                    variant="ghost"
                    size="sm"
                    onClick={clearAllFilters}
                  >
                    Clear all
                  </StyledButton2>
                )}
              </Row>
            </Stack>
          </StyledCardHeader>
          <StyledCardContent>

            {/* ─── Table (cards below md) ─── */}
            <ListTable<RepairRecordWithVehicle> caption="Repair records"
              columns={[
                {
                  key: "repair_date",
                  header: "Date",
                  cell: (row) => {
                    const [datePart, timePart] = row.repair_date.split("T");
                    const timeStr = timePart
                      ? new Date(row.repair_date).toLocaleTimeString("en-IN", {
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: true,
                        })
                      : "";
                    return (
                      <Stack2>
                        <StyledText3>
                          {datePart}
                        </StyledText3>
                        {timeStr && (
                          <StyledText4
                          >
                            {timeStr}
                          </StyledText4>
                        )}
                      </Stack2>
                    );
                  },
                },
                // Show Vehicle column only when viewing all vehicles
                ...(!selectedVehicleId
                  ? [
                      {
                        key: "vehicle" as const,
                        header: "Vehicle",
                        mobile: "subtitle" as const,
                        cell: (row: RepairRecordWithVehicle) => (
                          <Text4>
                            {row.vehicles?.vehicle_number || "—"}
                          </Text4>
                        ),
                      },
                    ]
                  : []),
                {
                  key: "category",
                  header: "Category",
                  cell: (row) => (
                    <Row4>
                      <Row5 $categoryElectrical={Boolean((row.category) === "electrical")}>
                        {row.category === "electrical" ? (
                          <StyledZapIcon
                            size={14}
                          />
                        ) : (
                          <StyledSettingsIcon
                            size={14}
                          />
                        )}
                      </Row5>
                      <StyledText5>
                        {row.category}
                      </StyledText5>
                    </Row4>
                  ),
                },
                {
                  key: "issues",
                  header: "Issues",
                  cell: (row) => (
                    <Row2>
                      {row.issues.map((issue) => (
                        <StyledBadge key={issue} variant="secondary">
                          {issue}
                        </StyledBadge>
                      ))}
                    </Row2>
                  ),
                },
                {
                  key: "description",
                  header: "Description",
                  cell: (row) => row.description || "—",
                },
                {
                  key: "cost",
                  header: "Cost",
                  mobile: "trailing",
                  cell: (row) => `₹${Number(row.cost).toLocaleString()}`,
                },
                {
                  key: "technician",
                  header: "Technician",
                  cell: (row) => row.technicians?.name || "—",
                },
                {
                  key: "status",
                  header: "Status",
                  mobile: "trailing",
                  cell: (row) => (
                    <Badge variant={row.status === "Closed" ? "success" : "warning"}>
                      {row.status}
                    </Badge>
                  ),
                },
              ]}
              data={filteredRecords}
              rowKey={(row) => row.id.toString()}
              loading={recordsLoading}
              emptyNode={
                <EmptyState
                  icon={InboxIcon}
                  title="No Repair Records"
                  description="No repair records found for the selected filters."
                  actionLabel={canManage ? "Add Repair Record" : undefined}
                  onAction={canManage ? openCreate : undefined}
                />
              }
              rowClickable={canManage}
              onRowClick={(row) => canManage && openEdit(row)}
              showActions={canManage}
              rowActions={[
                {
                  key: "edit",
                  label: "Edit",
                  icon: <PencilIcon size={14} />,
                  onClick: (row) => openEdit(row),
                  hidden: () => !canManage,
                  testId: (row) => `repair-records-edit-btn-${row.id}`,
                },
                {
                  key: "delete",
                  label: "Delete",
                  icon: <Trash2Icon size={14} />,
                  variant: "danger",
                  onClick: (row) => setDeleteTarget(row),
                  hidden: () => !canManage,
                  testId: (row) => `repair-records-delete-btn-${row.id}`,
                },
              ]}
            />
          

            {/* Pagination */}
            {total > 0 && (
              <Box6>
                <Pagination
                  page={page}
                  totalCount={total}
                  pageSize={pageSize}
                  loading={recordsLoading}
                  onPageChange={handlePageChange}
                  onPageSizeChange={handlePageSizeChange}
                />
              </Box6>
            )}
          </StyledCardContent>
        </Card>
      )}

      {/* ── Filter Drawer ── */}
        <FilterDrawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          onApply={applyDrawerFilters}
        >
          <Stack3>
            <StyledLabel>Category</StyledLabel>
            <Select
              value={drawerFilters.category || "all"}
              onValueChange={(v) =>
                setDrawerFilters((p) => ({
                  ...p,
                  category: (v === "all" ? "" : v) as RepairCategory | "",
                }))
              }
            >
              <StyledSelectTrigger>
                <SelectValue placeholder="All Categories" />
              </StyledSelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="electrical">Electrical</SelectItem>
                <SelectItem value="mechanical">Mechanical</SelectItem>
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
                  status: (v === "all" ? "" : v) as RepairStatus | "",
                }))
              }
            >
              <StyledSelectTrigger>
                <SelectValue placeholder="All Statuses" />
              </StyledSelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="Open">Open</SelectItem>
                <SelectItem value="Closed">Closed</SelectItem>
              </SelectContent>
            </Select>
          </Stack3>

          <Stack3>
            <StyledLabel>From Date</StyledLabel>
            <StyledInput
              type="date"
              value={drawerFilters.fromDate}
              onChange={(e) =>
                setDrawerFilters((p) => ({
                  ...p,
                  fromDate: e.target.value,
                }))
              }
            />
          </Stack3>

          <Stack3>
            <StyledLabel>To Date</StyledLabel>
            <StyledInput
              type="date"
              value={drawerFilters.toDate}
              onChange={(e) =>
                setDrawerFilters((p) => ({
                  ...p,
                  toDate: e.target.value,
                }))
              }
            />
          </Stack3>
        </FilterDrawer>

      {/* ─── Create / Edit Modal ─── */}
      {modalMode === "create" ? (
        <RepairModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          onSuccess={fetchRecords}
          vehicles={vehicles}
          technicians={technicians}
          specializations={specializations}
          repairOptions={repairOptions}
          onIssueAdded={handleIssueAdded}
          onTechnicianAdded={handleTechnicianAdded}
          onSpecializationAdded={handleSpecializationAdded}
          mode="create"
          defaultVehicleId={selectedVehicleId}
        />
      ) : (
        editRecord && (
          <RepairModal
            isOpen={modalOpen}
            onClose={() => setModalOpen(false)}
            onSuccess={fetchRecords}
            vehicles={vehicles}
            technicians={technicians}
            specializations={specializations}
            repairOptions={repairOptions}
            onIssueAdded={handleIssueAdded}
            onTechnicianAdded={handleTechnicianAdded}
            onSpecializationAdded={handleSpecializationAdded}
            mode="edit"
            record={editRecord}
          />
        )
      )}

      {/* ─── Delete Confirm Modal ─── */}
      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => {
          setDeleteTarget(null);
          setDeleteError(null);
        }}
        onConfirm={handleDelete}
        title="Delete Repair Record"
        description={`Are you sure you want to delete this ${deleteTarget?.category} repair record? This action cannot be undone.`}
        confirmText="Delete"
        isLoading={deleteLoading}
        error={deleteError}
      />
    </Box2>
  );
}
