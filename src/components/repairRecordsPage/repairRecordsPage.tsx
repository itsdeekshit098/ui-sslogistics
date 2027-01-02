"use client";

import { deleteWords } from "@/lib/confirmWords";
import { repairPartsLine, repairTitle, repairWorkLine } from "./repairPhoneRow";
import { plateText, spacedPlate } from "@ui/utils/spacedPlate";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useOpenFromLink } from "@/hooks/useOpenFromLink";
import { formatAmount } from "@/lib/format";
import { PhoneVehicle } from "@/components/phoneVehicle";
import { specializationsList, techniciansList } from "@/store/lists";
import { useStoredList } from "@/hooks/useStoredList";
import { TruncatedText } from "@ui/components/truncatedText";
import { useOptionalToast } from "@ui/components/toast";
import { useState, useEffect, useCallback, useRef } from "react";
import { useLatestOnly } from "@/hooks/useLatestOnly";
import { callApi, downloadFile } from "@/lib/callApi";
import { useLoadData } from "@/hooks/useLoadData";
import { useChangeData } from "@/hooks/useChangeData";
import { lazyModal } from "@/lib/lazyModal";
import { Trash2Icon, PencilIcon, InboxIcon, CheckCircleIcon, DownloadIcon, SlidersHorizontalIcon, WrenchIcon } from "@ui/icons";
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
import { SummaryCard } from "@ui/mobile/summaryCard";
import { SegmentedControl } from "@ui/components/segmentedControl";
import { PhoneBarButton } from "@ui/components/floatingActionButton";
import { PhoneSearch } from "@ui/mobile/phoneSearch";
import { Money } from "@ui/components/money";
import type { OpenRepairs } from "@/app/api/repair-records/repair.open";
import { MarkFixedModal } from "@/components/markFixedModal";
import { RepairsDesktop } from "./repairsDesktop";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { RepairPhoneRow } from "./repairPhoneRow";
import { useVehicleEmptyMessage, useVehicles } from "@/hooks/useVehicles";
import type {
  RepairRecordWithVehicle,
  RepairSummary,
  RepairCategory,
  RepairStatus,
} from "./repairRecordsPage.types";
import { useVehicleLabel } from "@/hooks/useVehicleLabel";
import { vehicleKeywords } from "@/lib/vehicleLabel";
import { Box2, Box3, Box5, Box6, RepairRecordsExportBtn, Row, Row2, Stack, StyledBadge, StyledButton, StyledButton2, StyledCardContent, StyledCardHeader, StyledCardTitle, StyledDatePicker, StyledSelectTrigger, Text3, Text4, Row4, Stack3, StyledLabel, StyledSettingsIcon, StyledText2, StyledText3, StyledText5, StyledZapIcon, Row5 } from "./repairRecordsPage.styled";
import { todayInIndia } from "@/lib/dateOnly";
import { formatDate } from "@/lib/format";

// Lazy-loaded: only needed once a user opens one of these modals, so they
// shouldn't bloat the initial page chunk that has to load before anything
// (including the skeleton) can paint.
const ConfirmModal = lazyModal(() => import("@ui/patterns/confirmModal").then((m) => m.ConfirmModal));
const RepairModal = lazyModal(() => import("@/components/repairModal").then((m) => m.RepairModal));

const DEFAULT_PAGE_SIZE = 10;

/** The issue lists before /api/repair-issues answers. */
const NO_ISSUES: Record<string, string[]> = { electrical: [], mechanical: [] };

export function RepairRecordsPage() {
  const labelVehicle = useVehicleLabel();
  const vehicleEmptyMessage = useVehicleEmptyMessage();
  const { toast } = useOptionalToast();
  const isMobile = useIsMobile();
  // The desktop's "still open" and "off the road" figures.
  const [openNow, setOpenNow] = useState<OpenRepairs | null>(null);
  // The repair the "Is this repair fixed?" dialog is about; `saved` when its form already saved it.
  const [fixing, setFixing] = useState<{ repair: RepairRecordWithVehicle; saved: boolean } | null>(null);
  const { userRole, loading: authLoading } = useAuth();
  const canEdit = canEditRole(userRole);
  // Edit/delete are admin-tier only (staff can add but not modify existing records).
  const canManage = isAdminRole(userRole);

  // ─── Data State ───
  const { vehicles, loading: vehicleListLoading } = useVehicles();
  // Reference lists for the repair form. A failed one just leaves its list empty.
  const technicianList = useStoredList(techniciansList);
  const specializationList = useStoredList(specializationsList);
  const issueList = useLoadData<Record<string, string[]>>("/api/repair-issues");
  const technicians = technicianList.list;
  const specializations = specializationList.list;
  const repairOptions = issueList.data ?? NO_ISSUES;
  const { updateData: updateIssues } = issueList;
  const [records, setRecords] = useState<RepairRecordWithVehicle[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const router = useRouter();
  const pathname = usePathname();
  // A vehicle's phone page links here with ?vehicle_id=…&new=repair.
  const linkedVehicle = useSearchParams().get("vehicle_id") ?? "";
  const [selectedVehicleId, setSelectedVehicleId] = useState(/^\d+$/.test(linkedVehicle) ? linkedVehicle : "");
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
  const referenceLoading = technicianList.loading || specializationList.loading || issueList.loading;
  const vehiclesLoading = vehicleListLoading || referenceLoading;
  const [recordsLoading, setRecordsLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const msgTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (msgTimeoutRef.current) clearTimeout(msgTimeoutRef.current); }, []);

  // Skip summary on page-only changes
  const skipSummaryRef = useRef(false);
  // Totals asked for and not yet received. A page change that overtakes that
  // request has to ask for them again, or the cards would keep the old figures.
  const summaryPendingRef = useRef(true);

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
  const remove = useChangeData();
  const fix = useChangeData();

  // ─── Callbacks for Inline Data Creation ───
  const handleIssueAdded = useCallback(
    (category: string, issueName: string) => {
      updateIssues((prev = NO_ISSUES) => ({
        ...prev,
        [category]: [...(prev[category] || []), issueName],
      }));
    },
    [updateIssues],
  );


  // ─── Fetch records ───
  const startRequest = useLatestOnly();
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
      const includeSummary =
        summaryPendingRef.current || !(opts?.skipSummary ?? skipSummaryRef.current);
      skipSummaryRef.current = false;
      if (includeSummary) summaryPendingRef.current = true;

      // We no longer return early if !vid. An empty vid means "All Vehicles".
      setRecordsLoading(true);
      setError(null);
      const isLatest = startRequest();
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
      else if (!isMobile) params.set("include_open", "true");

      const result = await callApi<{ data: RepairRecordWithVehicle[]; total: number; summary?: RepairSummary; open?: OpenRepairs }>(
        `/api/repair-records?${params}`,
      );
      if (!isLatest()) return;
      summaryPendingRef.current = false;
      if (result.ok) {
        setRecords(result.data.data ?? []);
        setTotal(result.data.total ?? 0);
        if (result.data.summary) {
          setSummary(result.data.summary);
        }
        if (result.data.open) setOpenNow(result.data.open);

        // Sync state on success
        setSelectedVehicleId(vid);
        setPage(p);
        setPageSize(ps);
        setFromDate(fd);
        setToDate(td);
        setCategory(cat);
        setStatus(st);
      } else {
        setError("Failed to load repair records");
        setRecords([]);
        setTotal(0);
      }
      setRecordsLoading(false);
    },
    [selectedVehicleId, page, pageSize, fromDate, toDate, category, status, startRequest, isMobile],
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
    // The address named the vehicle it was opened for; another choice, or none, makes it stale.
    if (linkedVehicle) router.replace(pathname, { scroll: false });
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
    const params = new URLSearchParams();
    if (selectedVehicleId) params.set("vehicle_id", selectedVehicleId);
    if (fromDate) params.set("from_date", fromDate);
    if (toDate) params.set("to_date", toDate);
    if (category) params.set("category", category);
    if (status) params.set("status", status);

    const result = await downloadFile(`/api/repair-records/export?${params}`, "repair_records.csv");
    if (msgTimeoutRef.current) clearTimeout(msgTimeoutRef.current);
    if (result.ok) {
      toast({ title: "Repair records downloaded", tone: "success" });
    } else {
      if (isMobile) {
        setError("Failed to download repair records.");
        msgTimeoutRef.current = setTimeout(() => setError(null), 3000);
      } else {
        toast({ title: "The file did not download", description: result.error, tone: "danger" });
      }
    }
    setIsDownloading(false);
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

  // The phone's Add new sheet links here with ?new=repair.
  useOpenFromLink({ repair: openCreate }, canEdit);

  const openEdit = (record: RepairRecordWithVehicle) => {
    setModalMode("edit");
    setEditRecord(record);
    setModalOpen(true);
  };

  // ─── Delete handler ───
  const handleDelete = async () => {
    if (!deleteTarget) return;
    const result = await remove.send(`/api/repair-records?id=${deleteTarget.id}`, {
      method: "DELETE",
      fallbackError: "Failed to delete record",
    });
    if (!result.ok) return;
    toast({ title: "Repair record deleted", tone: "success" });
    setDeleteTarget(null);
    fetchRecords();
  };

  const filteredRecords = records;
  // Open and fixed counts from the last summary not narrowed by status, so a
  // tab keeps its count while another tab is shown.
  const [statusCounts, setStatusCounts] = useState({ open: 0, fixed: 0 });
  useEffect(() => {
    if (recordsLoading || status) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- copies the summary the server just sent, once per load
    setStatusCounts({ open: summary.openCount, fixed: summary.closedCount });
  }, [recordsLoading, status, summary]);
  const markFixed = async (row: RepairRecordWithVehicle) => {
    const result = await fix.send("/api/repair-records", { method: "PUT", body: { id: row.id, status: "Closed" } });
    if (result.ok) {
      toast({ title: "Marked fixed", tone: "success" });
      fetchRecords();
    } else {
      toast({ title: "Couldn’t mark it fixed", description: result.error, tone: "danger" });
    }
  };
  // On a phone Open/Closed is a row of segments above the list, not a drawer field.
  const showStatus = (next: RepairStatus | "") => {
    // Another tab shows loading rows while it loads, not the old tab's rows.
    setRecords([]);
    setStatus(next);
    setPage(1);
    fetchRecords({ overridePage: 1, overrideStatus: next });
  };

  const selectedVehicle = vehicles.find(
    (v) => v.id.toString() === selectedVehicleId,
  );

  if (authLoading) return <PageSkeleton variant="admin" />;
  if (isMobile && error && vehicles.length === 0)
    return <ErrorState title="Error" description={error} onRetry={fetchRecords} />;

  const overlays = (
    <>
      {/* ── Filter Drawer ── */}
        <FilterDrawer
          open={drawerOpen}
          title={isMobile ? undefined : "Filter repairs"}
          onClose={() => setDrawerOpen(false)}
          onApply={applyDrawerFilters}
          onClear={clearAllFilters}
        >
          <Stack3 $wide>
            <StyledLabel>{isMobile ? "Category" : "Kind"}</StyledLabel>
            {isMobile ? (
            <Select
              value={drawerFilters.category || "all"}
              onValueChange={(v) =>
                setDrawerFilters((p) => ({
                  ...p,
                  category: (v === "all" ? "" : v) as RepairCategory | "",
                }))
              }
            >
              <StyledSelectTrigger aria-label={isMobile ? "Category" : "Kind"}>
                <SelectValue placeholder="All Categories" />
              </StyledSelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="electrical">Electrical</SelectItem>
                <SelectItem value="mechanical">Mechanical</SelectItem>
              </SelectContent>
            </Select>
            ) : (
              <SegmentedControl
                fullWidth
                aria-label="Kind"
                idPrefix="repair-filter-category"
                items={[{ key: "all", label: "All" }, { key: "mechanical", label: "Mechanical" }, { key: "electrical", label: "Electrical" }]}
                value={drawerFilters.category || "all"}
                onValueChange={(v) => setDrawerFilters((p) => ({ ...p, category: (v === "all" ? "" : v) as RepairCategory | "" }))}
              />
            )}
          </Stack3>

          <Stack3 $wide>
            <StyledLabel>{isMobile ? "Status" : "Is it fixed?"}</StyledLabel>
            {isMobile ? (
            <Select
              value={drawerFilters.status || "all"}
              onValueChange={(v) =>
                setDrawerFilters((p) => ({
                  ...p,
                  status: (v === "all" ? "" : v) as RepairStatus | "",
                }))
              }
            >
              <StyledSelectTrigger aria-label={isMobile ? "Status" : "Is it fixed?"}>
                <SelectValue placeholder="All Statuses" />
              </StyledSelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="Open">Open</SelectItem>
                <SelectItem value="Closed">Closed</SelectItem>
              </SelectContent>
            </Select>
            ) : (
              <SegmentedControl
                fullWidth
                aria-label="Is it fixed?"
                idPrefix="repair-filter-status"
                items={[{ key: "all", label: "All" }, { key: "Open", label: "Open" }, { key: "Closed", label: "Fixed" }]}
                value={drawerFilters.status || "all"}
                onValueChange={(v) => setDrawerFilters((p) => ({ ...p, status: (v === "all" ? "" : v) as RepairStatus | "" }))}
              />
            )}
          </Stack3>

          <Stack3>
            <StyledLabel htmlFor="repair-filter-from-date">{isMobile ? "From Date" : "From"}</StyledLabel>
            <StyledDatePicker
              id="repair-filter-from-date"
              today={todayInIndia()}
              clearable
              value={drawerFilters.fromDate || null}
              onValueChange={(v) => setDrawerFilters((p) => ({ ...p, fromDate: v ?? "" }))}
            />
          </Stack3>

          <Stack3>
            <StyledLabel htmlFor="repair-filter-to-date">{isMobile ? "To Date" : "To"}</StyledLabel>
            <StyledDatePicker
              id="repair-filter-to-date"
              today={todayInIndia()}
              clearable
              value={drawerFilters.toDate || null}
              onValueChange={(v) => setDrawerFilters((p) => ({ ...p, toDate: v ?? "" }))}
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
          onFixed={canManage ? (repair) => setFixing({ repair, saved: true }) : undefined}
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
          onFixed={canManage ? (repair) => setFixing({ repair, saved: true }) : undefined}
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
          remove.clearError();
        }}
        onConfirm={handleDelete}
        title="Delete Repair Record"
        description={`Are you sure you want to delete this ${deleteTarget?.category} repair record? This action cannot be undone.`}
        confirmText="Delete"
        isLoading={remove.loading}
        error={remove.error}
        phone={
          deleteTarget && {
            ...deleteWords("repair", {
              name: repairTitle(deleteTarget),
              lines: [deleteTarget.vehicles?.vehicle_number ? spacedPlate(deleteTarget.vehicles.vehicle_number) : null, repairWorkLine(deleteTarget), repairPartsLine(deleteTarget)],
              text: deleteTarget.parts?.length ? "It is removed from the repair list. Its parts go too, with their warranty." : "It is removed from the repair list.",
            }),
            icon: <WrenchIcon size={20} />,
            tone: deleteTarget.status === "Closed" ? "neutral" : "warning",
          }
        }
      />
      <MarkFixedModal
        repair={fixing?.repair ?? null}
        saved={fixing?.saved}
        onClose={() => setFixing(null)}
        onChanged={() => fetchRecords()}
      />
    </>
  );

  if (!isMobile) {
    return (
      <>
        <RepairsDesktop
          vehicles={vehicles}
          vehiclesLoading={vehicleListLoading}
          vehicleEmptyMessage={vehicleEmptyMessage}
          vehicleId={selectedVehicleId}
          onVehicle={handleVehicleChange}
          records={records}
          summary={summary}
          open={openNow}
          loading={recordsLoading}
          error={error}
          onRetry={() => void fetchRecords()}
          filterCount={activeFilterCount}
          onOpenFilters={openDrawer}
          onClearAll={() => (selectedVehicleId ? handleVehicleChange("") : clearAllFilters())}
          page={page}
          pageSize={pageSize}
          total={total}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          canAdd={canEdit}
          canManage={canManage}
          addDisabled={vehiclesLoading}
          exporting={isDownloading}
          onExport={handleDownload}
          onAdd={openCreate}
          onFixed={(repair) => setFixing({ repair, saved: false })}
          onEdit={openEdit}
          onDelete={setDeleteTarget}
        />
        {overlays}
      </>
    );
  }

  return (
    <Box2>
      <PageHeader
        title="Repair Records"
        description="View and manage vehicle repair history."
        primaryAction={
          canEdit
            ? {
                label: vehiclesLoading ? "Loading Vehicles..." : isMobile ? "Add" : "Add Repair Record",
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

      {isMobile && (
        <PhoneBarButton
          label="Download repairs"
          icon={<DownloadIcon size={20} />}
          onClick={handleDownload}
          loading={isDownloading}
          disabled={recordsLoading}
          testId="repair-records-export-phone"
        />
      )}

      {/* On a phone: what the repairs in view cost, and how many are open and fixed. */}
      {isMobile && (recordsLoading || summary.totalCount > 0) && (
        <SummaryCard
          testId="repair-records-summary"
          loading={recordsLoading}
          label={hasActiveFilters || selectedVehicleId ? "Spent on these repairs" : "Spent on repairs"}
          value={<Money value={summary.totalCost} />}
          stats={[
            { id: "open", label: "open now", value: statusCounts.open, tone: statusCounts.open > 0 ? "warning" : "default" },
            { id: "fixed", label: "fixed", value: statusCounts.fixed },
            { id: "all", label: "repairs", value: statusCounts.open + statusCounts.fixed },
          ]}
        />
      )}

      {/* Records Card */}
      {true && (
        <Card className="ss-panel">
          <StyledCardHeader>
            <Stack>
              {(
                <SegmentedControl
                  aria-label="Show"
                  idPrefix="repairs-status"
                  fullWidth
                  value={status || "all"}
                  onValueChange={(key) => showStatus(key === "all" ? "" : (key as RepairStatus))}
                  items={[
                    { key: "all", label: "All" },
                    { key: "Open", label: "Open", count: statusCounts.open },
                    { key: "Closed", label: "Fixed", count: statusCounts.fixed },
                  ]}
                />
              )}
              {!isMobile && <StyledCardTitle>
                Repair History for {selectedVehicle ? (
                  <StyledText2>{plateText(selectedVehicle.vehicle_number)}</StyledText2>
                ) : (
                  "All Vehicles"
                )}
              </StyledCardTitle>}
              <Row>
                <PhoneSearch
                  label="Search vehicle"
                  active={selectedVehicleId !== ""}
                  onCancel={() => handleVehicleChange("")}
                  testId="repair-records-search-phone"
                >
                <Box5>
                  <Combobox
                    id="repairVehicleFilter"
                    options={vehicles}
                    value={selectedVehicleId}
                    onValueChange={handleVehicleChange}
                    getOptionValue={(v) => v.id.toString()}
                    getOptionLabel={labelVehicle}
                    getOptionKeywords={vehicleKeywords}
                    placeholder={
                      vehiclesLoading ? "Loading vehicles..." : isMobile ? "Search vehicle" : "Search vehicle..."
                    }
                    emptyMessage={vehicleEmptyMessage}
                    disabled={vehiclesLoading}
                  />
                </Box5>
                </PhoneSearch>
                {/* On a phone Filters sits in the top bar, with how many are on. */}
                <PhoneBarButton
                  label="Filters"
                  icon={<SlidersHorizontalIcon size={22} />}
                  count={activeFilterCount}
                  onClick={openDrawer}
                  testId="repair-records-filters-phone"
                />
                {!isMobile && <StyledButton
                onClick={openDrawer}
                showLabel="desktop"
                count={activeFilterCount}
              />}
                {!isMobile && <RepairRecordsExportBtn
                  data-testid="repair-records-export-btn"
                  aria-label="Export"
                  variant="outline"
                  onClick={handleDownload}
                  disabled={isDownloading || recordsLoading}
                  loading={isDownloading}
                  icon={<DownloadIcon size={16} />}
                >
                  <Text3>Export</Text3>
                </RepairRecordsExportBtn>}
                {hasActiveFilters && !isMobile && (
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
                  // The form records a day, not a time.
                  cell: (row) => <StyledText3>{formatDate(row.repair_date)}</StyledText3>,
                },
                // Show Vehicle column only when viewing all vehicles
                ...(!selectedVehicleId
                  ? [
                      {
                        key: "vehicle" as const,
                        header: "Vehicle",
                        mobile: "subtitle" as const,
                        cell: (row: RepairRecordWithVehicle) =>
                          row.vehicles?.vehicle_number ? (
                            <PhoneVehicle
                              number={row.vehicles.vehicle_number}
                              makeModel={[row.vehicles.company, row.vehicles.model].filter(Boolean).join(" ")}
                            >
                              <Text4>{plateText(row.vehicles.vehicle_number)}</Text4>
                            </PhoneVehicle>
                          ) : (
                            <Text4>—</Text4>
                          ),
                      },
                    ]
                  : []),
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
                  cell: (row) => <TruncatedText text={row.description || "—"} maxWidth="9rem" />,
                },
                {
                  key: "cost",
                  header: "Cost",
                  mobile: "trailing",
                  cell: (row) => formatAmount(row.cost),
                },
                {
                  key: "technician",
                  header: "Technician",
                  cell: (row) => <TruncatedText text={row.technicians?.name || "—"} maxWidth="8rem" />,
                },
              ]}
              data={filteredRecords}
              rowKey={(row) => row.id.toString()}
              loading={recordsLoading}
              mobileCard={(row) => <RepairPhoneRow repair={row} showVehicle={!selectedVehicleId} />}
              emptyNode={
                error ? (
                  <ErrorState title="Couldn't load records" description={error} onRetry={() => void fetchRecords()} />
                ) : (
                <EmptyState
                  icon={InboxIcon}
                  title="No Repair Records"
                  description={isMobile && !hasActiveFilters && !selectedVehicleId ? "Repairs you add are listed here." : "No repair records found for the selected filters."}
                  actionLabel={canManage ? "Add Repair Record" : undefined}
                  onAction={canManage ? openCreate : undefined}
                />
                )
              }
              showActions={canManage}
              rowActions={[
                {
                  key: "fix",
                  label: "Mark fixed",
                  description: "The work is done; it moves to Fixed",
                  tone: "success",
                  icon: <CheckCircleIcon size={14} />,
                  onClick: (row) => markFixed(row),
                  hidden: (row) => !canManage || row.status === "Closed",
                  mobileOnly: true,
                  testId: (row) => `repair-records-fix-btn-${row.id}`,
                },
                {
                  key: "edit",
                  label: "Edit repair record",
                  description: "Cost, technician, parts and status",
                  icon: <PencilIcon size={14} />,
                  onClick: (row) => openEdit(row),
                  hidden: () => !canManage,
                  testId: (row) => `repair-records-edit-btn-${row.id}`,
                },
                {
                  key: "delete",
                  label: "Delete repair record",
                  description: "Its parts and warranty go with it",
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

      {overlays}
    </Box2>
  );
}
