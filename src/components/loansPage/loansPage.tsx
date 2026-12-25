"use client";

import { spacedPlate } from "@/components/tripBookingsPage/tripBookingsPhone.utils";
import { loanKindLine } from "./loanPhoneRow.utils";
import { deleteWords } from "@/lib/confirmWords";
import { PhoneSearch } from "@ui/mobile/phoneSearch";
import { PhoneBarButton } from "@ui/components/floatingActionButton";
import { labelFromCode } from "@/lib/format";
import { entitiesList, lendersList } from "@/store/lists";
import { listEmptyMessage, useStoredList } from "@/hooks/useStoredList";
import { TruncatedText } from "@ui/components/truncatedText";
import { useOptionalToast } from "@ui/components/toast";
import { PeriodStepper } from "@ui/patterns/periodStepper";
import React, { useEffect, useRef, useState } from "react";
import { useChangeData } from "@/hooks/useChangeData";
import { useLoadData } from "@/hooks/useLoadData";
import { usePrefetchRoutes } from "@/hooks/usePrefetchRoutes";
import { lazyModal } from "@/lib/lazyModal";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircleIcon, PencilIcon, Trash2Icon, LandmarkIcon, AlertTriangleIcon, CalendarIcon, FileTextIcon, SearchIcon, SlidersHorizontalIcon } from "@ui/icons";
import { useAuth } from "@/context/AuthContext";
import { isAdmin as isAdminRole } from "@/lib/routePermissions";
import { Badge } from "@ui/components/badge";
import { MonthPicker } from "@ui/components/monthPicker";
import { todayInIndia } from "@/lib/dateOnly";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { Tabs, tabPanelProps } from "@ui/components/tabs";
import { SegmentedControl } from "@ui/components/segmentedControl";
import { SummaryCard } from "@ui/mobile/summaryCard";
import { ListRow } from "@ui/mobile/listRow";
import { SectionCard } from "@ui/mobile/sectionCard";
import { StatCard } from "@ui/patterns/statCard";
import { PageHeader } from "@ui/patterns/pageHeader";
import { Money } from "@ui/components/money";
import { FormField } from "@ui/components/formField";
import { Checkbox } from "@ui/components/checkbox";
import { Button } from "@ui/components/button";
import { FilterButton } from "@ui/patterns/filterButton";
import { Select, SelectContent, SelectItem, SelectValue } from "@ui/components/select";
import { Pagination } from "@ui/components/pagination";
import { PageSkeleton } from "@ui/patterns/pageSkeleton";
import { Skeleton } from "@ui/components/skeleton";
import { ErrorState } from "@ui/patterns/errorState";
import { EmptyState } from "@ui/patterns/emptyState";
import { FilterDrawer } from "@ui/patterns/filterDrawer";
import { ListTable } from "@ui/patterns/enterpriseTable";
import type { ColumnDef, RowAction } from "@ui/patterns/dataTable";
import { LoanMobileCard } from "./loanMobileCard";
import { FundingMobileCard } from "./fundingMobileCard";
import { EmiCalendarPhone } from "./emiCalendarPhone";
import type { Entity } from "@/components/entitiesPage/entitiesPage.types";
import {
  getLoanStatusLabel,
  type CalendarDay,
  type Funding,
  type FundingDirection,
  type Lender,
  type Loan,
  type LoanSummary,
} from "./loansPage.types";
import {
  FUNDING_SORT_OPTIONS,
  LOAN_SORT_OPTIONS,
  installmentStatusVariant,
  CLOSED_LOANS,
  calendarUrl,
  fundingsUrl,
  loanStatusParam,
  monthBounds,
  progressPercent,
  relativeDueLabel,
  shiftMonth,
  type FundingSortKey,
  type LoanSortKey,
} from "./loansPage.utils";
import {
  formatCurrency,
  formatDate,
  formatDateCompact,
  formatMonth,
} from "@/lib/format";
import { Text } from "@ui/components/text";
import { Box10, Box13, Box14, Box15, Box16, Box17, Box18, Box2, Box5, Box6, Box7, Box8, Box9, Grid, LoansSearchInput, Paragraph2, Row, Row2, Row5, Row6, Row7, Row8, Row9, Stack, Stack2, Stack3, StyledList, StyledLookupSelect, Text10, Text2, Text3, Text4, Text5, Text6, Text7, Text8, Text9, FilterCombobox, StyledBox3, SkeletonInstallment, ToolbarActions, DrawerSelectTrigger } from "./loansPage.styled";

const LoanModal = lazyModal(() => import("@/components/loanModal").then((m) => m.LoanModal));
const FundingModal = lazyModal(() => import("@/components/fundingModal").then((m) => m.FundingModal));
const ConfirmModal = lazyModal(() => import("@ui/patterns/confirmModal").then((m) => m.ConfirmModal));
const LoanAttachmentsModal = lazyModal(() => import("@/components/loanAttachmentsModal").then((m) => m.LoanAttachmentsModal));

type TabKey = "loans" | "fundings" | "lent" | "calendar";

const TABS = [
  { key: "loans", label: "Loans" },
  { key: "fundings", label: "Private Fundings" },
  { key: "lent", label: "Lent Out" },
  { key: "calendar", label: "EMI Calendar" },
];

/** The same tabs in words short enough to sit side by side at 390px. */
const PHONE_TABS = [
  { key: "loans", label: "Loans" },
  { key: "fundings", label: "Borrowed" },
  { key: "lent", label: "Lent" },
  { key: "calendar", label: "Calendar" },
];

interface LoanFilterDraft {
  status: string;
  overdueOnly: boolean;
  loanType: string;
  borrower: string;
  lender: string;
  sort: LoanSortKey;
}

const NO_LOAN_FILTERS: LoanFilterDraft = {
  status: "",
  overdueOnly: false,
  loanType: "",
  borrower: "",
  lender: "",
  sort: "ending_soon",
};

interface FundingFilterValues {
  status: string;
  funder: string;
  sort: FundingSortKey;
}

const NO_FUNDING_FILTERS: FundingFilterValues = { status: "", funder: "", sort: "newest" };

export function LoansPage() {
  const { toast } = useOptionalToast();
  const router = useRouter();
  const { userRole, loading: authLoading } = useAuth();
  const canManage = isAdminRole(userRole);

  const [activeTab, setActiveTab] = useState<TabKey>("loans");
  const [loanFiltersOpen, setLoanFiltersOpen] = useState(false);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [statusFilter, setStatusFilter] = useState("");
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [loanSort, setLoanSort] = useState<LoanSortKey>("ending_soon");
  const [loanTypeFilter, setLoanTypeFilter] = useState("");
  const [borrowerFilter, setBorrowerFilter] = useState("");
  const [lenderFilter, setLenderFilter] = useState("");
  // What the drawer shows while it is open; nothing changes until Apply.
  const [draft, setDraft] = useState<LoanFilterDraft>(NO_LOAN_FILTERS);
  // The phone Search screen opens a list with ?search=… already typed.
  const initialSearch = useSearchParams()?.get("search") ?? "";
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // For the Borrower/Lender filter typeaheads — loaded once, not scoped to
  // the currently-open create/edit modal (which fetches its own copies).
  // Choices for the borrower and lender filters.
  const isMobile = useIsMobile();
  const entityChoices = useStoredList(entitiesList);
  const lenderChoices = useStoredList(lendersList, { filter: (l) => l.lender_kind === "INSTITUTION" });
  const filterEntities = entityChoices.list;
  const filterLenders = lenderChoices.list;

  // Money lent out is a separate list from money borrowed — the two must
  // never total together, so they get their own tab and their own request
  // rather than one list filtered client-side.
  const [fundingFilters, setFundingFilters] = useState(NO_FUNDING_FILTERS);
  const [lentFilters, setLentFilters] = useState(NO_FUNDING_FILTERS);
  // The drawer for those two tabs; what it shows changes nothing until Apply.
  const [fundingFiltersOpen, setFundingFiltersOpen] = useState(false);
  const [fundingDraft, setFundingDraft] = useState(NO_FUNDING_FILTERS);
  const funderChoices = useStoredList(lendersList, { filter: (l) => l.lender_kind === "PRIVATE" });
  const [fundingModalDirection, setFundingModalDirection] =
    useState<FundingDirection>("BORROWED");

  // Defaults to the current month, so the tab opens on something useful.
  const [calendarMonth, setCalendarMonth] = useState(() => monthBounds(new Date(todayInIndia())).from);

  // The other three tabs load when visited rather than up front — most sessions
  // only look at the loans list. Sorting is server-side: principal, rate and
  // interest are computed per request, so only the API can order every funding.
  const fundingList = useLoadData<{ data: Funding[] }>(
    activeTab === "fundings" ? fundingsUrl("BORROWED", fundingFilters) : null,
    { fallbackError: "Failed to load fundings" },
  );
  const lentList = useLoadData<{ data: Funding[] }>(
    activeTab === "lent" ? fundingsUrl("LENT", lentFilters) : null,
    { fallbackError: "Failed to load lent fundings" },
  );
  const calendar = useLoadData<{ days: CalendarDay[]; total_due: number }>(
    activeTab === "calendar" ? calendarUrl(calendarMonth) : null,
    { fallbackError: "Failed to load calendar" },
  );
  const fundings = fundingList.data?.data ?? [];
  const lentFundings = lentList.data?.data ?? [];
  const calendarDays = calendar.data?.days ?? [];
  // Until an answer exists there is nothing true to show but a skeleton.
  const fundingsLoading = fundingList.loading || (!fundingList.data && !fundingList.error);
  const lentLoading = lentList.loading || (!lentList.data && !lentList.error);
  const calendarLoading = calendar.loading || (!calendar.data && !calendar.error);

  const loansFiltered = Boolean(
    statusFilter ||
      overdueOnly ||
      loanTypeFilter ||
      borrowerFilter ||
      lenderFilter ||
      debouncedSearch,
  );

  const [showLoanModal, setShowLoanModal] = useState(false);
  const [loanToEdit, setLoanToEdit] = useState<Loan | null>(null);
  const [showFundingModal, setShowFundingModal] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Loan | null>(null);
  const remove = useChangeData();

  const [attachmentsTarget, setAttachmentsTarget] = useState<Loan | null>(null);

  // The URL is the question: changing a filter, the page or the search asks again.
  const loanParams = new URLSearchParams({
    page: String(page),
    page_size: String(pageSize),
    include_summary: "true",
    sort: loanSort,
  });
  const statusParam = loanStatusParam(statusFilter, isMobile, debouncedSearch !== "");
  if (statusParam) loanParams.set("status", statusParam);
  if (overdueOnly) loanParams.set("overdue_only", "true");
  if (loanTypeFilter) loanParams.set("loan_type", loanTypeFilter);
  if (borrowerFilter) loanParams.set("borrower_entity_id", borrowerFilter);
  if (lenderFilter) loanParams.set("lender_id", lenderFilter);
  if (debouncedSearch) loanParams.set("search", debouncedSearch);

  const loanList = useLoadData<{ data: Loan[]; total: number; summary?: LoanSummary }>(
    authLoading ? null : `/api/loans?${loanParams}`,
    { fallbackError: "Failed to load loans" },
  );
  // The last answer stays on screen while the next one loads.
  const loans = loanList.data?.data ?? [];
  const total = loanList.data?.total ?? 0;
  const summary = loanList.data?.summary ?? null;
  const fetching = authLoading || loanList.loading;
  // The open tab's records, fetched ahead so a tap opens them without a wait.
  usePrefetchRoutes(
    activeTab === "loans"
      ? loans.map((l) => `/admin/loans/${l.id}`)
      : activeTab === "fundings"
        ? fundings.map((f) => `/admin/fundings/${f.id}`)
        : activeTab === "lent"
          ? lentFundings.map((f) => `/admin/fundings/${f.id}`)
          : [],
  );
  const { error, reload: reloadLoans } = loanList;

  // Debounce search — matches the pattern in clientsPage.tsx.
  useEffect(() => {
    if (searchQuery === debouncedSearch) return;
    searchDebounceRef.current = setTimeout(() => {
      setPage(1);
      setDebouncedSearch(searchQuery);
    }, 500);
    return () => {
      if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    };
  }, [searchQuery, debouncedSearch]);

  const changeMonth = (delta: number) => setCalendarMonth(shiftMonth(calendarMonth, delta));

  // Each tab fails on its own; one tab's error never covers another.
  const closedView = isMobile && statusFilter === CLOSED_LOANS;
  const closedCount = summary?.closedLoans ?? 0;
  const showLoans = (status: string) => {
    setStatusFilter(status);
    setOverdueOnly(false);
    setPage(1);
  };

  const tabError =
    activeTab === "loans"
      ? error
      : activeTab === "fundings"
        ? fundingList.error
        : activeTab === "lent"
          ? lentList.error
          : null;

  const activeFilterCount = [statusFilter, overdueOnly, loanTypeFilter, borrowerFilter, lenderFilter].filter(Boolean).length;

  const openFilters = () => {
    setDraft({
      status: statusFilter,
      overdueOnly,
      loanType: loanTypeFilter,
      borrower: borrowerFilter,
      lender: lenderFilter,
      sort: loanSort,
    });
    setLoanFiltersOpen(true);
  };

  const applyFilters = (next: LoanFilterDraft) => {
    setStatusFilter(next.status);
    setOverdueOnly(next.overdueOnly);
    setLoanTypeFilter(next.loanType);
    setBorrowerFilter(next.borrower);
    setLenderFilter(next.lender);
    setLoanSort(next.sort);
    setPage(1);
    setLoanFiltersOpen(false);
  };

  /** Everything the drawer narrows by; the sort order and the search stay. */
  const clearFilters = () => applyFilters({ ...NO_LOAN_FILTERS, sort: loanSort });

  const editDraft = (change: Partial<LoanFilterDraft>) => setDraft((prev) => ({ ...prev, ...change }));

  // Private Fundings and Lent Out keep their own filters.
  const isLentTab = activeTab === "lent";
  const tabFilters = isLentTab ? lentFilters : fundingFilters;
  const setTabFilters = isLentTab ? setLentFilters : setFundingFilters;
  const fundingFilterCount = [tabFilters.status, tabFilters.funder].filter(Boolean).length;
  const clearFundingFilters = () => setTabFilters({ ...NO_FUNDING_FILTERS, sort: tabFilters.sort });
  const openFundingFilters = () => {
    setFundingDraft(tabFilters);
    setFundingFiltersOpen(true);
  };
  const editFundingDraft = (change: Partial<FundingFilterValues>) =>
    setFundingDraft((prev) => ({ ...prev, ...change }));

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const result = await remove.send(`/api/loans?id=${deleteTarget.id}`, { method: "DELETE", fallbackError: "Failed to delete" });
    if (!result.ok) return;
    toast({ title: "Loan deleted", tone: "success" });
    setDeleteTarget(null);
    reloadLoans();
  };

  const loanColumns: ColumnDef<Loan>[] = [
    // Lender, type and number in one column, so the money columns fit the screen.
    {
      key: "lender",
      header: "Loan",
      cell: (loan) => (
        <Stack>
          <Text2><TruncatedText text={loan.lenders?.name ?? "—"} maxWidth="11rem" /></Text2>
          <Text3>
            <TruncatedText
              text={[labelFromCode(loan.loan_type), loan.vehicles?.vehicle_number ?? loan.collateral_description, loan.loan_number].filter(Boolean).join(" · ")}
              maxWidth="11rem"
            />
          </Text3>
        </Stack>
      ),
    },
    {
      key: "borrower",
      header: "In Whose Name",
      cell: (loan) => (
        <Stack>
          <Text><TruncatedText text={loan.entities?.name ?? "—"} maxWidth="9rem" /></Text>
          {loan.entities && (
            <Text3>
              {loan.entities.entity_kind === "FIRM" ? "Firm" : "Person"}
            </Text3>
          )}
        </Stack>
      ),
    },
    {
      key: "emi_amount",
      header: "EMI",
      align: "right",
      cell: (loan) => <Money value={loan.emi_amount} />,
    },
    {
      key: "outstanding",
      header: "Outstanding",
      align: "right",
      cell: (loan) => (
        <Text4>
          <Money value={loan.balance.outstanding} />
        </Text4>
      ),
    },
    {
      key: "next_due",
      header: "Next EMI",
      cell: (loan) => {
        if (!loan.balance.next_due_date) {
          return <Text5>—</Text5>;
        }
        const isOverdue = loan.balance.overdue_count > 0;
        return (
          <Stack3>
            <Text6 $isOverdue={Boolean(isOverdue)}>
              {formatDateCompact(loan.balance.next_due_date)}
            </Text6>
            <Text7
              $isOverdue={Boolean(isOverdue)}
            >
              {isOverdue
                ? `${loan.balance.overdue_count} overdue`
                : relativeDueLabel(loan.balance.next_due_date)}
            </Text7>
          </Stack3>
        );
      },
    },
    {
      key: "progress",
      header: "Paid",
      cell: (loan) => {
        const paid = loan.balance.installments_paid;
        const pct = progressPercent(paid, loan.total_installments);
        return (
          <Stack2>
            <Text3>
              {paid} / {loan.total_installments}
              {loan.balance.installments_left > 0 && ` - ${loan.balance.installments_left} rem`}
            </Text3>
            <Box2>
              <StyledBox3 $width={`${pct}%`} />
            </Box2>
            {loan.status === "FORECLOSED" && loan.closed_on ? (
              <Text3 title={formatDate(loan.closed_on)}>
                closed {formatDateCompact(loan.closed_on)}
              </Text3>
            ) : loan.balance.final_due_date && (
              <Text3 title={formatDate(loan.balance.final_due_date)}>
                ends {formatDateCompact(loan.balance.final_due_date)}
              </Text3>
            )}
          </Stack2>
        );
      },
    },
    {
      key: "status",
      header: "Status",
      mobile: "trailing",
      cell: (loan) => (
        <Badge variant={loan.status === "ACTIVE" ? "secondary" : "outline"}>
          {getLoanStatusLabel(loan.status)}
        </Badge>
      ),
    },
  ];

  const loanActions: RowAction<Loan>[] = [
    {
      key: "attachments",
      label: "Loan documents",
      icon: <FileTextIcon size={14} />,
      onClick: (loan) => setAttachmentsTarget(loan),
    },
    {
      key: "edit",
      label: "Edit loan",
      icon: <PencilIcon size={14} />,
      hidden: () => !canManage,
      onClick: (loan) => {
        setLoanToEdit(loan);
        setShowLoanModal(true);
      },
    },
    {
      key: "delete",
      label: "Delete loan",
      icon: <Trash2Icon size={14} />,
      variant: "danger",
      hidden: () => !canManage,
      onClick: (loan) => setDeleteTarget(loan),
    },
  ];

  const buildFundingColumns = (direction: FundingDirection): ColumnDef<Funding>[] => [
    {
      key: "counterparty",
      header: direction === "LENT" ? "Borrower" : "Funder",
      cell: (funding) =>
        direction === "LENT" ? (
          <Text2><TruncatedText text={funding.counterparty?.name ?? "—"} maxWidth="14rem" /></Text2>
        ) : (
          <Stack>
            <Text2><TruncatedText text={funding.lenders?.name ?? "—"} maxWidth="14rem" /></Text2>
            {funding.borrower && (
              <Text3>
                <TruncatedText text={`for ${funding.borrower.name}`} maxWidth="14rem" />
              </Text3>
            )}
          </Stack>
        ),
    },
    {
      key: "principal",
      header: "Principal Outstanding",
      align: "right",
      cell: (funding) => <Money value={funding.computed?.principal_outstanding} />,
    },
    {
      key: "rate",
      header: "Rate",
      cell: (funding) => {
        const rate = funding.current_rate;
        if (!rate) return <Text5>—</Text5>;
        if (funding.interest_mode === "FIXED") {
          return `${formatCurrency(rate.fixed_interest_amount)}/mo`;
        }
        return `${rate.roi}% ${rate.roi_basis === "ANNUAL" ? "p.a." : "p.m."}`;
      },
    },
    {
      key: "monthly",
      header: "Monthly Interest",
      align: "right",
      cell: (funding) => <Money value={funding.computed?.monthly_interest} precise />,
    },
    {
      key: "due",
      header: "Interest Till Date",
      align: "right",
      cell: (funding) => {
        const due = funding.computed?.interest_due ?? 0;
        return (
          <Text4>
            <Money value={due} precise tone={due > 0 ? "negative" : "neutral"} />
          </Text4>
        );
      },
    },
    {
      key: "since",
      header: "Since",
      cell: (funding) => formatDate(funding.start_date),
    },
    {
      key: "status",
      header: "Status",
      mobile: "trailing",
      cell: (funding) => (
        <Badge variant={funding.status === "OPEN" ? "secondary" : "outline"}>
          {funding.status === "OPEN" ? "Open" : "Settled"}
        </Badge>
      ),
    },
  ];

  // Shared by Private Fundings and Lent Out; shown above the list even when
  // the filters leave it empty, so they can be changed back.
  const renderFundingToolbar = () => (
    <>
      <FilterDrawer
        open={fundingFiltersOpen}
        onClose={() => setFundingFiltersOpen(false)}
        onApply={() => {
          setTabFilters(fundingDraft);
          setFundingFiltersOpen(false);
        }}
        onClear={() => {
          clearFundingFilters();
          setFundingFiltersOpen(false);
        }}
      >
        <FormField label="Status" htmlFor="funding-filter-status">
          <Select
            value={fundingDraft.status || "all"}
            onValueChange={(v) => editFundingDraft({ status: v === "all" ? "" : v })}
          >
            <DrawerSelectTrigger id="funding-filter-status">
              <SelectValue />
            </DrawerSelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="OPEN">Open</SelectItem>
              <SelectItem value="SETTLED">Settled</SelectItem>
            </SelectContent>
          </Select>
        </FormField>
        {!isLentTab && (
          <FormField label="Funder" htmlFor="funding-filter-funder">
            <FilterCombobox<Lender>
              id="funding-filter-funder"
              options={funderChoices.list}
              value={fundingDraft.funder}
              onValueChange={(funder) => editFundingDraft({ funder })}
              getOptionLabel={(l) => l.name}
              getOptionValue={(l) => String(l.id)}
              placeholder="All funders"
              loading={funderChoices.loading}
              emptyMessage={listEmptyMessage(funderChoices.error, "No funders found.")}
              clearable
            />
          </FormField>
        )}
        <FormField label="Sort by" htmlFor="funding-filter-sort">
          <Select value={fundingDraft.sort} onValueChange={(v) => editFundingDraft({ sort: v as FundingSortKey })}>
            <DrawerSelectTrigger id="funding-filter-sort">
              <SelectValue />
            </DrawerSelectTrigger>
            <SelectContent>
              {FUNDING_SORT_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
      </FilterDrawer>
      {/* On a phone Filters sits in the top bar, with how many are on. */}
      <PhoneBarButton
        label="Filters"
        icon={<SlidersHorizontalIcon size={22} />}
        count={fundingFilterCount}
        onClick={openFundingFilters}
        testId="fundings-filters-phone"
      />
      {!isMobile && (
        <Row2>
          <ToolbarActions>
            {fundingFilterCount > 0 && (
              <Button variant="ghost" size="sm" onClick={clearFundingFilters}>
                Clear all
              </Button>
            )}
            <FilterButton onClick={openFundingFilters} showLabel="desktop" count={fundingFilterCount} />
          </ToolbarActions>
        </Row2>
      )}
    </>
  );

  if (authLoading) return <PageSkeleton variant="admin" />;

  return (
    <Box5>
      <PageHeader
        title="Loans"
        description="Bank and finance-company loans, private borrowings, and what falls due when."
        primaryAction={
          canManage
            ? {
                label: isMobile
                  ? "Add"
                  : activeTab === "lent"
                    ? "Lend Money"
                    : activeTab === "fundings"
                      ? "Add Funding"
                      : "New Loan",
                testId: "loans-primary-action-btn",
                onClick: () => {
                  if (activeTab === "fundings" || activeTab === "lent") {
                    setFundingModalDirection(activeTab === "lent" ? "LENT" : "BORROWED");
                    setShowFundingModal(true);
                  } else {
                    setLoanToEdit(null);
                    setShowLoanModal(true);
                  }
                },
              }
            : undefined
        }
      />

      {/* On a phone: what is left to repay, the month's EMIs, and a red line for what is overdue. The calendar has its own month total. */}
      {isMobile && (summary || fetching) && activeTab !== "calendar" && (
        <SummaryCard
          testId="loans-summary"
          loading={fetching}
          label={summary ? `Still to repay · ${summary.activeLoans === 1 ? "1 loan" : `${summary.activeLoans} loans`}` : "Still to repay"}
          value={<Money value={summary?.totalOutstanding ?? 0} />}
          stats={[
            { id: "emi", label: "EMI a month", value: <Money value={summary?.totalMonthlyEmi ?? 0} /> },
            { id: "due", label: "due this month", value: summary?.dueThisMonth ?? 0 },
          ]}
          alert={
            summary && summary.overdueCount > 0 ? (
              <>
                {summary.overdueCount === 1 ? "1 EMI overdue" : `${summary.overdueCount} EMIs overdue`} · <Money value={summary.overdueAmount} />
              </>
            ) : null
          }
          onAlertClick={() => {
            setActiveTab("loans");
            setOverdueOnly(true);
            setPage(1);
          }}
        />
      )}

      {!isMobile && (summary || fetching) && (
        <Grid data-testid="loans-summary">
          <StatCard
            title={isMobile ? "Outstanding" : "Total Outstanding"}
            loading={fetching}
            value={<Money value={summary?.totalOutstanding ?? 0} />}
            icon={<LandmarkIcon size={18} />}
          />
          <StatCard
            title={isMobile ? "EMIs this month" : "Monthly EMI Outgo"}
            loading={fetching}
            value={<Money value={summary?.totalMonthlyEmi ?? 0} />}
            icon={<CalendarIcon size={18} />}
          />
          {/* Four tiles on a phone: the count due this month is in the EMI calendar. */}
          {!isMobile && (
            <StatCard
              title="Due This Month"
              loading={fetching}
              value={summary?.dueThisMonth}
              icon={<CalendarIcon size={18} />}
            />
          )}
          <StatCard
            title="Overdue"
            loading={fetching}
            value={
              summary && summary.overdueCount > 0 ? (
                isMobile ? <Money value={summary.overdueAmount} /> : summary.overdueCount
              ) : (
                "None"
              )
            }
            subtext={
              summary && summary.overdueCount > 0 && !isMobile ? (
                <Money value={summary.overdueAmount} />
              ) : undefined
            }
            icon={<AlertTriangleIcon size={18} />}
            tone={summary && summary.overdueCount > 0 ? "critical" : "neutral"}
            onClick={
              summary && summary.overdueCount > 0
                ? () => {
                    setActiveTab("loans");
                    setOverdueOnly(true);
                    setPage(1);
                  }
                : undefined
            }
          />
          <StatCard
            title={isMobile ? "Active loans" : "Active Loans"}
            loading={fetching}
            value={summary?.activeLoans}
            icon={<LandmarkIcon size={18} />}
          />
        </Grid>
      )}

      <Box6 className="ss-panel">
        <Box7>
          {isMobile ? (
            <SegmentedControl
              aria-label="Show"
              idPrefix="loans-tab"
              fullWidth
              items={PHONE_TABS}
              value={activeTab}
              onValueChange={(tab) => setActiveTab(tab as TabKey)}
            />
          ) : (
            <Tabs
              idPrefix="loans"
              divider={false}
              items={TABS}
              value={activeTab}
              onValueChange={(tab) => setActiveTab(tab as TabKey)}
            />
          )}
        </Box7>

        <Box8
          {...tabPanelProps(activeTab, "loans")}
        >
          {tabError ? (
            <ErrorState
              title="Couldn't load"
              description={tabError}
              onRetry={() => {
                if (activeTab === "loans") reloadLoans();
                else if (activeTab === "fundings") fundingList.reload();
                else lentList.reload();
              }}
            />
          ) : activeTab === "loans" ? (
            <Box9>
              <FilterDrawer
                open={loanFiltersOpen}
                onClose={() => setLoanFiltersOpen(false)}
                onApply={() => applyFilters(draft)}
                onClear={clearFilters}
              >
                <FormField label="Status" htmlFor="loan-filter-status">
                  <Select
                    value={draft.status || "all"}
                    onValueChange={(v) => editDraft({ status: v === "all" ? "" : v })}
                  >
                    <DrawerSelectTrigger id="loan-filter-status">
                      <SelectValue />
                    </DrawerSelectTrigger>
                    <SelectContent>
                      {isMobile ? (
                        <>
                          <SelectItem value="all">Active</SelectItem>
                          <SelectItem value={CLOSED_LOANS}>Closed and foreclosed</SelectItem>
                          <SelectItem value="ALL">All loans</SelectItem>
                        </>
                      ) : (
                        <>
                          <SelectItem value="all">All statuses</SelectItem>
                          <SelectItem value="ACTIVE">Active</SelectItem>
                        </>
                      )}
                      <SelectItem value="CLOSED">Closed</SelectItem>
                      <SelectItem value="FORECLOSED">Foreclosed</SelectItem>
                    </SelectContent>
                  </Select>
                </FormField>
                <Checkbox
                  data-testid="loans-overdue-toggle"
                  checked={draft.overdueOnly}
                  onCheckedChange={(overdue) => editDraft({ overdueOnly: overdue })}
                >
                  Overdue only
                </Checkbox>
                <FormField label="Loan type" htmlFor="loan-filter-type">
                  <StyledLookupSelect
                    id="loan-filter-type"
                    category="loan_type"
                    value={draft.loanType}
                    onValueChange={(loanType) => editDraft({ loanType })}
                    placeholder="All types"
                    allowAdd={false}
                    clearable
                  />
                </FormField>
                <FormField label="Borrower" htmlFor="loan-filter-borrower">
                  <FilterCombobox<Entity>
                    id="loan-filter-borrower"
                    options={filterEntities}
                    value={draft.borrower}
                    onValueChange={(borrower) => editDraft({ borrower })}
                    getOptionLabel={(e) => e.name}
                    getOptionValue={(e) => String(e.id)}
                    getOptionDescription={(e) => (e.entity_kind === "FIRM" ? "Firm" : "Person")}
                    placeholder="All borrowers"
                    loading={entityChoices.loading}
                    emptyMessage={listEmptyMessage(entityChoices.error, "No entities found.")}
                    clearable
                  />
                </FormField>
                <FormField label="Lender" htmlFor="loan-filter-lender">
                  <FilterCombobox<Lender>
                    id="loan-filter-lender"
                    options={filterLenders}
                    value={draft.lender}
                    onValueChange={(lender) => editDraft({ lender })}
                    getOptionLabel={(l) => l.name}
                    getOptionValue={(l) => String(l.id)}
                    placeholder="All lenders"
                    loading={lenderChoices.loading}
                    emptyMessage={listEmptyMessage(lenderChoices.error, "No lenders found.")}
                    clearable
                  />
                </FormField>
                <FormField label="Sort by" htmlFor="loan-filter-sort">
                  <Select value={draft.sort} onValueChange={(v) => editDraft({ sort: v as LoanSortKey })}>
                    <DrawerSelectTrigger id="loan-filter-sort">
                      <SelectValue />
                    </DrawerSelectTrigger>
                    <SelectContent>
                      {LOAN_SORT_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormField>
              </FilterDrawer>
              <Row2>
                <PhoneSearch label="Search loans" active={searchQuery !== ""} onCancel={() => setSearchQuery("")}>
                  <Box10>
                    <LoansSearchInput
                      data-testid="loans-search-input"
                      placeholder={isMobile ? "Search loans" : "Search by loan number or collateral..."}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      icon={<SearchIcon size={16} />}
                      clearable
                      clearLabel="Clear search"
                    />
                  </Box10>
                </PhoneSearch>
                {/* On a phone Filters sits in the top bar, with how many are on. */}
                <PhoneBarButton
                  label="Filters"
                  icon={<SlidersHorizontalIcon size={22} />}
                  count={activeFilterCount}
                  onClick={openFilters}
                  testId="loans-filters-phone"
                />
                {!isMobile && (
                  <ToolbarActions>
                    {activeFilterCount > 0 && (
                      <Button variant="ghost" size="sm" onClick={clearFilters}>
                        Clear all
                      </Button>
                    )}
                    <FilterButton onClick={openFilters} showLabel="desktop" count={activeFilterCount} />
                  </ToolbarActions>
                )}
              </Row2>

              {closedView && (
                <SectionCard variant="list">
                  <ListRow
                    testId="loans-back-to-active"
                    icon={<LandmarkIcon size={20} />}
                    tone="primary"
                    title="Back to active loans"
                    lines={["Showing closed and foreclosed loans"]}
                    onClick={() => showLoans("")}
                  />
                </SectionCard>
              )}

              {!fetching && loans.length === 0 ? (
                <EmptyState
                  title={loansFiltered ? "No loans match" : isMobile && closedCount > 0 ? "No active loans" : "No loans yet"}
                  description={
                    !loansFiltered && isMobile && closedCount > 0
                      ? "Every loan is closed. They are listed below."
                      : loansFiltered
                      ? "Nothing fits the filters or search you've set. Clear them to see every loan."
                      : "Record your first loan to start tracking EMIs and outstanding balances."
                  }
                  actionLabel={loansFiltered ? "Clear filters" : canManage ? "New Loan" : undefined}
                  onAction={
                    loansFiltered
                      ? () => {
                          setStatusFilter("");
                          setOverdueOnly(false);
                          setLoanTypeFilter("");
                          setBorrowerFilter("");
                          setLenderFilter("");
                          setSearchQuery("");
                          setDebouncedSearch("");
                          setPage(1);
                        }
                      : canManage
                        ? () => {
                            setLoanToEdit(null);
                            setShowLoanModal(true);
                          }
                        : undefined
                  }
                  icon={LandmarkIcon}
                />
              ) : (
                <>
                  <ListTable caption="Loans"
                    columns={loanColumns}
                    data={loans}
                    rowKey={(loan) => String(loan.id)}
                    loading={fetching}
                    rowClickable
                    onRowClick={(loan) => router.push(`/admin/loans/${loan.id}`)}
                    showActions={canManage}
                    rowActions={loanActions}
                    mobileCard={(loan) => <LoanMobileCard loan={loan} today={todayInIndia()} />}
                  />
                  <Pagination
                    page={page}
                    totalCount={total}
                    pageSize={pageSize}
                    loading={fetching}
                    onPageChange={setPage}
                    onPageSizeChange={(size) => {
                      setPageSize(size);
                      setPage(1);
                    }}
                  />
                </>
              )}

              {/* Under a phone's list, unless a filter or a search has asked for something else. */}
              {isMobile && !loansFiltered && closedCount > 0 && (
                <SectionCard variant="list">
                  <ListRow
                    testId="loans-closed-row"
                    icon={<CheckCircleIcon size={20} />}
                    tone="neutral"
                    title="Closed loans"
                    aside={closedCount}
                    chevron
                    onClick={() => showLoans(CLOSED_LOANS)}
                  />
                </SectionCard>
              )}
            </Box9>
          ) : activeTab === "fundings" ? (
            <Box9>
              {!isMobile && (
                <Paragraph2>
                  Money borrowed from private funders. Interest is simple and never
                  compounds — it accrues day by day on whatever principal is still
                  outstanding.
                </Paragraph2>
              )}

              {renderFundingToolbar()}

              {!fundingsLoading && fundings.length === 0 ? (
                <EmptyState
                  title={fundingFilterCount > 0 ? "Nothing matches" : "No private fundings"}
                  description={fundingFilterCount > 0 ? "Nothing fits the filters you've set." : "Nothing borrowed from private funders yet."}
                  actionLabel={fundingFilterCount > 0 ? "Clear filters" : canManage ? "Add Funding" : undefined}
                  onAction={
                    fundingFilterCount > 0
                      ? clearFundingFilters
                      : canManage
                        ? () => {
                            setFundingModalDirection("BORROWED");
                            setShowFundingModal(true);
                          }
                        : undefined
                  }
                  icon={LandmarkIcon}
                />
              ) : (
                <ListTable caption="Borrowed fundings"
                  columns={buildFundingColumns("BORROWED")}
                  data={fundings}
                  rowKey={(funding) => String(funding.id)}
                  mobileCard={(funding) => <FundingMobileCard funding={funding} />}
                  loading={fundingsLoading}
                  rowClickable
                  onRowClick={(funding) => router.push(`/admin/fundings/${funding.id}`)}
                />
              )}
            </Box9>
          ) : activeTab === "lent" ? (
            <Box9>
              {!isMobile && (
                <Paragraph2>
                  Money lent to individuals at an agreed rate. Interest is simple and
                  never compounds — it accrues day by day on whatever principal is
                  still out.
                </Paragraph2>
              )}

              {renderFundingToolbar()}

              {!lentLoading && lentFundings.length === 0 ? (
                <EmptyState
                  title={fundingFilterCount > 0 ? "Nothing matches" : "Nothing lent out"}
                  description={fundingFilterCount > 0 ? "Nothing fits the filters you've set." : "Nothing lent to individuals yet."}
                  actionLabel={fundingFilterCount > 0 ? "Clear filters" : canManage ? "Lend Money" : undefined}
                  onAction={
                    fundingFilterCount > 0
                      ? clearFundingFilters
                      : canManage
                        ? () => {
                            setFundingModalDirection("LENT");
                            setShowFundingModal(true);
                          }
                        : undefined
                  }
                  icon={LandmarkIcon}
                />
              ) : (
                <ListTable caption="Lent fundings"
                  columns={buildFundingColumns("LENT")}
                  data={lentFundings}
                  rowKey={(funding) => String(funding.id)}
                  mobileCard={(funding) => <FundingMobileCard funding={funding} />}
                  loading={lentLoading}
                  rowClickable
                  onRowClick={(funding) => router.push(`/admin/fundings/${funding.id}`)}
                />
              )}
            </Box9>
          ) : isMobile ? (
            <EmiCalendarPhone
              month={calendarMonth}
              monthName={formatMonth(calendarMonth)}
              days={calendarDays}
              totalDue={calendar.data?.total_due ?? null}
              loading={calendarLoading}
              error={calendar.error}
              today={todayInIndia()}
              onRetry={calendar.reload}
              onShift={changeMonth}
              onOpenLoan={(id) => router.push(`/admin/loans/${id}`)}
            />
          ) : (
            <Box9>
              <Row5>
                <PeriodStepper
                  previousLabel="Previous month"
                  nextLabel="Next month"
                  onPrevious={() => changeMonth(-1)}
                  onNext={() => changeMonth(1)}
                >
                  <Text8>
                    {formatMonth(calendarMonth)}
                  </Text8>
                </PeriodStepper>

                <Row6>
                  <MonthPicker
                    data-testid="loans-calendar-month-input"
                    aria-label="Month"
                    currentMonth={todayInIndia().slice(0, 7)}
                    value={calendarMonth.slice(0, 7)}
                    onValueChange={(month) => {
                      if (month) setCalendarMonth(`${month}-01`);
                    }}
                  />
                  <Box13>
                    <Text5>Due: </Text5>
                    <Text9>
                      {calendarLoading || calendar.error ? "—" : <Money value={calendar.data?.total_due ?? 0} />}
                    </Text9>
                  </Box13>
                </Row6>
              </Row5>

              {/* A different month is a different set of days, so the old ones
                  are never left under the new month's name. */}
              {calendarLoading ? (
                <Box14 role="status" aria-label="Loading EMI calendar" data-testid="loans-calendar-loading">
                  {[0, 1, 2].map((day) => (
                    <Box15 key={day}>
                      <Row7>
                        <Skeleton width="9rem" height="1rem" />
                        <Skeleton width="4.5rem" height="1rem" />
                      </Row7>
                      {[0, 1].map((row) => (
                        <SkeletonInstallment key={row}>
                          <Skeleton width="45%" height="0.875rem" />
                          <Skeleton width="4rem" height="0.875rem" />
                        </SkeletonInstallment>
                      ))}
                    </Box15>
                  ))}
                </Box14>
              ) : calendar.error ? (
                <ErrorState title="Couldn't load the calendar" description={calendar.error} onRetry={calendar.reload} />
              ) : calendarDays.length === 0 ? (
                <EmptyState
                  title="Nothing due"
                  description="No EMIs fall in this month, and nothing is overdue."
                  icon={CalendarIcon}
                />
              ) : (
                <Box14>
                  {/* Overdue days surface first regardless of date, so what
                      needs attention isn't buried mid-scroll in a long month. */}
                  {[...calendarDays]
                    .sort((a, b) => {
                      if (a.is_overdue !== b.is_overdue) return a.is_overdue ? -1 : 1;
                      return a.date.localeCompare(b.date);
                    })
                    .map((day) => {
                      const isToday = day.date.slice(0, 10) === todayInIndia();
                      return (
                    <Box15
                      key={day.date}
                      $dayIsOverdue={Boolean(day.is_overdue)}
                      $isToday={Boolean(!(day.is_overdue) && (isToday))}
                    >
                      <Row7>
                        <Row>
                          <Text9>
                            {formatDate(day.date)}
                          </Text9>
                          {day.is_overdue && <Badge variant="destructive-subtle">Overdue</Badge>}
                          {isToday && <Badge variant="info-subtle">Today</Badge>}
                          <Text3>
                            {relativeDueLabel(day.date)}
                          </Text3>
                        </Row>
                        <Text9>
                          <Money value={day.total} />
                        </Text9>
                      </Row7>

                      <StyledList>
                        {day.installments.map((installment) => (
                          <Row8
                            key={installment.id}
                            onClick={() =>
                              installment.loan &&
                              router.push(`/admin/loans/${installment.loan.id}`)
                            }
                          >
                            <Box16>
                              <Box17>
                                {installment.loan?.lenders?.name ??
                                  installment.loan?.loan_type ??
                                  "Loan"}
                              </Box17>
                              <Box18>
                                {installment.loan?.entities?.name}
                                {installment.loan?.vehicles?.vehicle_number
                                  ? ` · ${installment.loan.vehicles.vehicle_number}`
                                  : ""}
                                {` · EMI ${installment.installment_no}`}
                              </Box18>
                            </Box16>
                            <Row9>
                              <Badge variant={installmentStatusVariant(installment.status)} dot>
                                {installment.status}
                              </Badge>
                              <Text10>
                                <Money value={installment.amount_remaining} />
                              </Text10>
                            </Row9>
                          </Row8>
                        ))}
                      </StyledList>
                    </Box15>
                      );
                    })}
                </Box14>
              )}
            </Box9>
          )}
        </Box8>
      </Box6>

      <LoanModal
        isOpen={showLoanModal}
        loanToEdit={loanToEdit}
        onClose={() => setShowLoanModal(false)}
        onSuccess={() => reloadLoans()}
      />

      <FundingModal
        isOpen={showFundingModal}
        direction={fundingModalDirection}
        onClose={() => setShowFundingModal(false)}
        onSuccess={() => (fundingModalDirection === "LENT" ? lentList.reload() : fundingList.reload())}
      />

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => {
          setDeleteTarget(null);
          remove.clearError();
        }}
        onConfirm={handleDelete}
        title="Delete Loan"
        description="This removes the loan along with its entire schedule and payment history. This cannot be undone."
        confirmText="Delete"
        isLoading={remove.loading}
        error={remove.error}
        phone={
          deleteTarget && {
            ...deleteWords("loan", {
              name: deleteTarget.lenders?.name ?? labelFromCode(deleteTarget.loan_type),
              lines: [deleteTarget.vehicles?.vehicle_number ? spacedPlate(deleteTarget.vehicles.vehicle_number) : loanKindLine(deleteTarget), deleteTarget.loan_number],
              text: "The loan and its EMI dates are removed. Only possible while no payment is recorded on it.",
            }),
            icon: <LandmarkIcon size={20} />,
            tone: "primary",
          }
        }
      />

      {attachmentsTarget && (
        <LoanAttachmentsModal
          isOpen={!!attachmentsTarget}
          onClose={() => setAttachmentsTarget(null)}
          loanId={attachmentsTarget.id}
          loanLabel={
            attachmentsTarget.loan_number
              ? `${labelFromCode(attachmentsTarget.loan_type)} · ${attachmentsTarget.loan_number}`
              : attachmentsTarget.loan_type
          }
          canManage={canManage}
        />
      )}
    </Box5>
  );
}
