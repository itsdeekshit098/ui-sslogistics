"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { PencilIcon, Trash2Icon, LandmarkIcon, AlertTriangleIcon, CalendarIcon, ChevronLeftIcon, ChevronRightIcon, FileTextIcon, XIcon, SlidersHorizontalIcon } from "@ui/icons";
import { useAuth } from "@/context/AuthContext";
import { isAdmin as isAdminRole } from "@/lib/routePermissions";
import { Button } from "@ui/components/button";
import { Badge } from "@ui/components/badge";
import { MonthPicker } from "@ui/components/monthPicker";
import { todayInIndia } from "@/lib/dateOnly";
import { Tabs } from "@ui/components/tabs";
import { StatCard } from "@ui/patterns/statCard";
import { PageHeader } from "@ui/patterns/pageHeader";
import { Money } from "@ui/components/money";
import { SegmentedControl } from "@ui/components/segmentedControl";
import { Select, SelectContent, SelectItem, SelectValue } from "@ui/components/select";
import { Pagination } from "@ui/components/pagination";
import { PageSkeleton } from "@ui/patterns/pageSkeleton";
import { LoadingOverlay } from "@ui/components/loadingOverlay";
import { ErrorState } from "@ui/patterns/errorState";
import { EmptyState } from "@ui/patterns/emptyState";
import { FilterDrawer } from "@ui/patterns/filterDrawer";
import { ListTable } from "@ui/patterns/enterpriseTable";
import type { ColumnDef, RowAction } from "@ui/patterns/dataTable";
import { LoanMobileCard } from "./loanMobileCard";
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
  monthBounds,
  progressPercent,
  relativeDueLabel,
  relativeEndLabel,
  shiftMonth,
  type FundingSortKey,
  type LoanSortKey,
} from "./loansPage.utils";
import {
  formatCurrency,
  formatDate,
  formatDateCompact,
  formatMonth,
  todayString,
} from "@/lib/format";
import { Text } from "@ui/components/text";
import { Box10, Box11, Box12, Box13, Box14, Box15, Box16, Box17, Box18, Box2, Box4, Box5, Box6, Box7, Box8, Box9, Grid, LoansOverdueToggle, LoansSearchInput, Paragraph2, Row, Row2, Row3, Row4, Row5, Row6, Row7, Row8, Row9, Stack, Stack2, Stack3, StyledButton, StyledButton2, StyledList, StyledLookupSelect, StyledSearchIcon, StyledSelectTrigger, Text10, Text2, Text3, Text4, Text5, Text6, Text7, Text8, Text9, FilterCombobox, StyledBox3 } from "./loansPage.styled";

const LoanModal = dynamic(
  () => import("@/components/loanModal").then((m) => m.LoanModal),
  { ssr: false },
);
const FundingModal = dynamic(
  () => import("@/components/fundingModal").then((m) => m.FundingModal),
  { ssr: false },
);
const ConfirmModal = dynamic(
  () => import("@ui/patterns/confirmModal").then((m) => m.ConfirmModal),
  { ssr: false },
);
const LoanAttachmentsModal = dynamic(
  () => import("@/components/loanAttachmentsModal").then((m) => m.LoanAttachmentsModal),
  { ssr: false },
);

type TabKey = "loans" | "fundings" | "lent" | "calendar";

const TABS = [
  { key: "loans", label: "Loans" },
  { key: "fundings", label: "Private Fundings" },
  { key: "lent", label: "Lent Out" },
  { key: "calendar", label: "EMI Calendar" },
];

export function LoansPage() {
  const router = useRouter();
  const { userRole, loading: authLoading } = useAuth();
  const canManage = isAdminRole(userRole);

  const [activeTab, setActiveTab] = useState<TabKey>("loans");
  const [loanFiltersOpen, setLoanFiltersOpen] = useState(false);

  const [loans, setLoans] = useState<Loan[]>([]);
  const [summary, setSummary] = useState<LoanSummary | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [statusFilter, setStatusFilter] = useState("");
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [loanSort, setLoanSort] = useState<LoanSortKey>("ending_soon");
  const [loanTypeFilter, setLoanTypeFilter] = useState("");
  const [borrowerFilter, setBorrowerFilter] = useState("");
  const [lenderFilter, setLenderFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // For the Borrower/Lender filter typeaheads — loaded once, not scoped to
  // the currently-open create/edit modal (which fetches its own copies).
  const [filterEntities, setFilterEntities] = useState<Entity[]>([]);
  const [filterLenders, setFilterLenders] = useState<Lender[]>([]);

  const [fundings, setFundings] = useState<Funding[]>([]);
  const [fundingsLoaded, setFundingsLoaded] = useState(false);
  const [fundingsFetching, setFundingsFetching] = useState(false);

  // Money lent out is a separate list from money borrowed — the two must
  // never total together, so they get their own tab and their own state
  // rather than one list filtered client-side.
  const [lentFundings, setLentFundings] = useState<Funding[]>([]);
  const [fundingSort, setFundingSort] = useState<FundingSortKey>("newest");
  const [lentSort, setLentSort] = useState<FundingSortKey>("newest");
  const [lentLoaded, setLentLoaded] = useState(false);
  const [lentFetching, setLentFetching] = useState(false);
  const [fundingModalDirection, setFundingModalDirection] =
    useState<FundingDirection>("BORROWED");

  // Defaults to the current month, so the tab opens on something useful.
  const [calendarMonth, setCalendarMonth] = useState(() => monthBounds(new Date()).from);
  const [calendarDays, setCalendarDays] = useState<CalendarDay[]>([]);
  const [calendarTotal, setCalendarTotal] = useState(0);
  const [calendarLoaded, setCalendarLoaded] = useState(false);
  const [calendarFetching, setCalendarFetching] = useState(false);

  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);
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
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const [attachmentsTarget, setAttachmentsTarget] = useState<Loan | null>(null);

  const fetchLoans = useCallback(async () => {
    try {
      setFetching(true);
      setError(null);

      const params = new URLSearchParams({
        page: String(page),
        page_size: String(pageSize),
        include_summary: "true",
        sort: loanSort,
      });
      if (statusFilter) params.set("status", statusFilter);
      if (overdueOnly) params.set("overdue_only", "true");
      if (loanTypeFilter) params.set("loan_type", loanTypeFilter);
      if (borrowerFilter) params.set("borrower_entity_id", borrowerFilter);
      if (lenderFilter) params.set("lender_id", lenderFilter);
      if (debouncedSearch) params.set("search", debouncedSearch);

      const res = await fetch(`/api/loans?${params}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load loans");

      setLoans(json.data.data ?? []);
      setTotal(json.data.total ?? 0);
      if (json.data.summary) setSummary(json.data.summary);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error");
    } finally {
      setFetching(false);
    }
  }, [
    page,
    pageSize,
    statusFilter,
    overdueOnly,
    loanSort,
    loanTypeFilter,
    borrowerFilter,
    lenderFilter,
    debouncedSearch,
  ]);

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery]);

  useEffect(() => {
    (async () => {
      const [entitiesRes, lendersRes] = await Promise.allSettled([
        fetch("/api/entities?is_active=true"),
        fetch("/api/lenders?lender_kind=INSTITUTION"),
      ]);
      if (entitiesRes.status === "fulfilled" && entitiesRes.value.ok) {
        const payload = await entitiesRes.value.json();
        setFilterEntities(payload.data?.data ?? []);
      }
      if (lendersRes.status === "fulfilled" && lendersRes.value.ok) {
        const payload = await lendersRes.value.json();
        setFilterLenders(payload.data?.data ?? []);
      }
    })();
  }, []);

  // Sorting is server-side: principal, rate and interest are computed per
  // request, so only the API can order across every funding, not just the 50
  // loaded here. A sort change passes its new key straight in rather than
  // waiting a render for the state to land.
  const fetchFundings = useCallback(async (sort: FundingSortKey = fundingSort) => {
    try {
      setFundingsFetching(true);
      setError(null);
      const res = await fetch(`/api/fundings?page_size=50&direction=BORROWED&sort=${sort}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load fundings");
      setFundings(json.data.data ?? []);
      setFundingsLoaded(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error");
    } finally {
      setFundingsFetching(false);
    }
  }, [fundingSort]);

  const fetchLentFundings = useCallback(async (sort: FundingSortKey = lentSort) => {
    try {
      setLentFetching(true);
      setError(null);
      const res = await fetch(`/api/fundings?page_size=50&direction=LENT&sort=${sort}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load lent fundings");
      setLentFundings(json.data.data ?? []);
      setLentLoaded(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error");
    } finally {
      setLentFetching(false);
    }
  }, [lentSort]);

  const fetchCalendar = useCallback(async (monthStart: string) => {
    try {
      setCalendarFetching(true);
      setError(null);
      const [year, month] = monthStart.slice(0, 7).split("-").map(Number);
      const to = new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10);

      const res = await fetch(`/api/loans/calendar?from=${monthStart}&to=${to}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load calendar");

      setCalendarDays(json.data.days ?? []);
      setCalendarTotal(json.data.total_due ?? 0);
      setCalendarLoaded(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error");
    } finally {
      setCalendarFetching(false);
    }
  }, []);

  const initialFetchDone = useRef(false);
  useEffect(() => {
    if (authLoading) return;
    if (!initialFetchDone.current) initialFetchDone.current = true;
    void fetchLoans();
  }, [authLoading, fetchLoans]);

  // The other two tabs are fetched on first visit rather than up front — most
  // sessions only ever look at the loans list.
  const handleTabChange = (tab: string) => {
    const next = tab as TabKey;
    setActiveTab(next);
    if (next === "fundings" && !fundingsLoaded) void fetchFundings();
    if (next === "lent" && !lentLoaded) void fetchLentFundings();
    if (next === "calendar" && !calendarLoaded) void fetchCalendar(calendarMonth);
  };

  const changeMonth = (delta: number) => {
    const next = shiftMonth(calendarMonth, delta);
    setCalendarMonth(next);
    void fetchCalendar(next);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    setDeleteError(null);
    try {
      const res = await fetch(`/api/loans?id=${deleteTarget.id}`, { method: "DELETE" });
      if (!res.ok) {
        const json = await res.json();
        setDeleteError(json.error || "Failed to delete");
        return;
      }
      setDeleteTarget(null);
      void fetchLoans();
    } catch {
      setDeleteError("Network error");
    } finally {
      setDeleteLoading(false);
    }
  };

  const loanColumns: ColumnDef<Loan>[] = [
    {
      key: "loan_type",
      header: "Type",
      cell: (loan) => (
        <Stack>
          <Text2>{loan.loan_type}</Text2>
          {loan.loan_number && (
            <Text3>{loan.loan_number}</Text3>
          )}
        </Stack>
      ),
    },
    {
      key: "borrower",
      header: "In Whose Name",
      cell: (loan) => (
        <Stack>
          <Text>{loan.entities?.name ?? "—"}</Text>
          {loan.entities && (
            <Text3>
              {loan.entities.entity_kind === "FIRM" ? "Firm" : "Person"}
            </Text3>
          )}
        </Stack>
      ),
    },
    {
      key: "lender",
      header: "Lender / Collateral",
      cell: (loan) => (
        <Stack>
          <Text>{loan.lenders?.name ?? "—"}</Text>
          <Text3>
            {loan.vehicles?.vehicle_number ?? loan.collateral_description ?? ""}
          </Text3>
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
          </Stack2>
        );
      },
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
      key: "last_emi",
      header: "Last EMI",
      cell: (loan) => {
        const last = loan.balance.final_due_date;
        if (!last) return <Text5>—</Text5>;
        return (
          <Stack3>
            <Text title={formatDate(last)}>{formatDateCompact(last)}</Text>
            {loan.status === "ACTIVE" && (
              <Text3>{relativeEndLabel(last)}</Text3>
            )}
          </Stack3>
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
      label: "Documents",
      icon: <FileTextIcon size={14} />,
      onClick: (loan) => setAttachmentsTarget(loan),
    },
    {
      key: "edit",
      label: "Edit",
      icon: <PencilIcon size={14} />,
      hidden: () => !canManage,
      onClick: (loan) => {
        setLoanToEdit(loan);
        setShowLoanModal(true);
      },
    },
    {
      key: "delete",
      label: "Delete",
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
          <Text2>
            {funding.counterparty?.name ?? "—"}
          </Text2>
        ) : (
          <Stack>
            <Text2>
              {funding.lenders?.name ?? "—"}
            </Text2>
            {funding.borrower && (
              <Text3>
                for {funding.borrower.name}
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

  // Shared by Private Fundings and Lent Out. A dropdown rather than sortable
  // headers so it also works in the phone card layout, which has no headers.
  const renderSort = <K extends string>(
    idPrefix: string,
    options: { value: K; label: string }[],
    value: K,
    onChange: (key: K) => void,
  ) => (
    <Row>
      <Box4 forwardedAs="label" htmlFor={`${idPrefix}-sort`}>
        Sort by
      </Box4>
      <Select value={value} onValueChange={(v) => onChange(v as K)}>
        <StyledSelectTrigger id={`${idPrefix}-sort`}>
          <SelectValue />
        </StyledSelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Row>
  );

  const renderFundingSort = (
    idPrefix: string,
    value: FundingSortKey,
    onChange: (key: FundingSortKey) => void,
  ) => renderSort(idPrefix, FUNDING_SORT_OPTIONS, value, onChange);

  if (authLoading) return <PageSkeleton variant="admin" />;

  const loanFilterCount = [loanTypeFilter, borrowerFilter, lenderFilter].filter(Boolean).length;

  // Type / borrower / lender filters — inline on sm+, inside a bottom-sheet
  // FilterDrawer on phones (three stacked full-width dropdowns pushed the
  // loan list a whole screen down).
  const renderLoanFilters = (inSheet: boolean) => (
    <>
      <StyledLookupSelect
        category="loan_type"
        value={loanTypeFilter}
        onValueChange={(val) => {
          setLoanTypeFilter(val);
          setPage(1);
        }}
        placeholder="All types"
        allowAdd={false}
        clearable
        $inSheet={Boolean(inSheet)}
      />
      <FilterCombobox<Entity>
        options={filterEntities}
        value={borrowerFilter}
        onValueChange={(val) => {
          setBorrowerFilter(val);
          setPage(1);
        }}
        getOptionLabel={(e) => e.name}
        getOptionValue={(e) => String(e.id)}
        getOptionDescription={(e) => (e.entity_kind === "FIRM" ? "Firm" : "Person")}
        placeholder="All borrowers"
        emptyMessage="No entities found."
        clearable
        $inSheet={Boolean(inSheet)}
      />
      <FilterCombobox<Lender>
        options={filterLenders}
        value={lenderFilter}
        onValueChange={(val) => {
          setLenderFilter(val);
          setPage(1);
        }}
        getOptionLabel={(l) => l.name}
        getOptionValue={(l) => String(l.id)}
        placeholder="All lenders"
        emptyMessage="No lenders found."
        clearable
        $inSheet={Boolean(inSheet)}
      />
    </>
  );

  return (
    <Box5>
      <PageHeader
        title="Loans"
        description="Bank and finance-company loans, private borrowings, and what falls due when."
        primaryAction={
          canManage
            ? {
                label:
                  activeTab === "lent"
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

      {summary && (
        <Grid>
          <StatCard
            title="Total Outstanding"
            value={<Money value={summary.totalOutstanding} />}
            icon={<LandmarkIcon size={18} />}
          />
          <StatCard
            title="Monthly EMI Outgo"
            value={<Money value={summary.totalMonthlyEmi} />}
            icon={<CalendarIcon size={18} />}
          />
          <StatCard
            title="Due This Month"
            value={summary.dueThisMonth}
            icon={<CalendarIcon size={18} />}
          />
          <StatCard
            title="Overdue"
            value={summary.overdueCount > 0 ? summary.overdueCount : "None"}
            subtext={
              summary.overdueCount > 0 ? <Money value={summary.overdueAmount} /> : undefined
            }
            icon={<AlertTriangleIcon size={18} />}
            tone={summary.overdueCount > 0 ? "critical" : "neutral"}
            onClick={
              summary.overdueCount > 0
                ? () => {
                    setActiveTab("loans");
                    setOverdueOnly(true);
                    setPage(1);
                  }
                : undefined
            }
          />
          <StatCard
            title="Active Loans"
            value={summary.activeLoans}
            icon={<LandmarkIcon size={18} />}
          />
        </Grid>
      )}

      <Box6 className="ss-panel">
        <Box7>
          <Tabs
            idPrefix="loans"
            items={TABS}
            value={activeTab}
            onValueChange={handleTabChange}
          />
        </Box7>

        <Box8
          role="tabpanel"
          id={`loans-panel-${activeTab}`}
          aria-labelledby={`loans-tab-${activeTab}`}
        >
          {error ? (
            <ErrorState
              title="Couldn't load"
              description={error}
              onRetry={() => {
                if (activeTab === "loans") void fetchLoans();
                else if (activeTab === "fundings") void fetchFundings();
                else if (activeTab === "lent") void fetchLentFundings();
                else void fetchCalendar(calendarMonth);
              }}
            />
          ) : activeTab === "loans" ? (
            <Box9>
              <FilterDrawer
                open={loanFiltersOpen}
                onClose={() => setLoanFiltersOpen(false)}
                onApply={() => setLoanFiltersOpen(false)}
              >
                {renderLoanFilters(true)}
              </FilterDrawer>
              <Row2>
                <Box10>
                  <StyledSearchIcon
                    size={16}
                  />
                  <LoansSearchInput
                    data-testid="loans-search-input"
                    placeholder="Search by loan number or collateral..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  {searchQuery && (
                    <StyledButton
                      variant="ghost"
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Clear search"
                    >
                      <XIcon size={16} />
                    </StyledButton>
                  )}
                </Box10>
                <StyledButton2
                  variant="outline"
                  onClick={() => setLoanFiltersOpen(true)}
                  aria-label="Filters"
                >
                  <SlidersHorizontalIcon size={18} />
                  {loanFilterCount > 0 && (
                    <Row3>
                      {loanFilterCount}
                    </Row3>
                  )}
                </StyledButton2>
                {/* Tablet/desktop: inline. Phones: in the filter sheet below. */}
                <Box11>{renderLoanFilters(false)}</Box11>
              </Row2>

              <Row4>
                <SegmentedControl
                  idPrefix="loan-status"
                  items={[
                    { key: "", label: "All" },
                    { key: "ACTIVE", label: "Active" },
                    { key: "CLOSED", label: "Closed" },
                  ]}
                  value={statusFilter}
                  onValueChange={(key) => {
                    setStatusFilter(key);
                    setPage(1);
                  }}
                />
                {/* A filter chip, not a primary action — kept off the
                    solid-fill button style so it doesn't compete with
                    "New Loan" for attention. */}
                <LoansOverdueToggle
                  data-testid="loans-overdue-toggle"
                  variant="outline"
                  size="sm"
                  aria-pressed={overdueOnly}
                  $overdueOnly={Boolean(overdueOnly)}
                  onClick={() => {
                    setOverdueOnly((prev) => !prev);
                    setPage(1);
                  }}
                >
                  Overdue only
                </LoansOverdueToggle>
                <Box12>
                  {renderSort("loans", LOAN_SORT_OPTIONS, loanSort, (key) => {
                    setLoanSort(key);
                    setPage(1);
                  })}
                </Box12>
              </Row4>

              {!fetching && loans.length === 0 ? (
                <EmptyState
                  title={loansFiltered ? "No loans match" : "No loans yet"}
                  description={
                    loansFiltered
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
                    mobileCard={(loan) => <LoanMobileCard loan={loan} />}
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
            </Box9>
          ) : activeTab === "fundings" ? (
            <Box9>
              <Paragraph2>
                Money borrowed from private funders. Interest is simple and never
                compounds — it accrues day by day on whatever principal is still
                outstanding.
              </Paragraph2>

              {fundingsLoaded && !fundingsFetching && fundings.length === 0 ? (
                <EmptyState
                  title="No private fundings"
                  description="Nothing borrowed from private funders yet."
                  actionLabel={canManage ? "Add Funding" : undefined}
                  onAction={
                    canManage
                      ? () => {
                          setFundingModalDirection("BORROWED");
                          setShowFundingModal(true);
                        }
                      : undefined
                  }
                  icon={LandmarkIcon}
                />
              ) : (
                <>
                  {renderFundingSort("fundings", fundingSort, (key) => {
                    setFundingSort(key);
                    void fetchFundings(key);
                  })}
                  <ListTable caption="Borrowed fundings"
                    columns={buildFundingColumns("BORROWED")}
                    data={fundings}
                    rowKey={(funding) => String(funding.id)}
                    loading={!fundingsLoaded || fundingsFetching}
                    rowClickable
                    onRowClick={(funding) => router.push(`/admin/fundings/${funding.id}`)}
                  />
                </>
              )}
            </Box9>
          ) : activeTab === "lent" ? (
            <Box9>
              <Paragraph2>
                Money lent to individuals at an agreed rate. Interest is simple and
                never compounds — it accrues day by day on whatever principal is
                still out.
              </Paragraph2>

              {lentLoaded && !lentFetching && lentFundings.length === 0 ? (
                <EmptyState
                  title="Nothing lent out"
                  description="Nothing lent to individuals yet."
                  actionLabel={canManage ? "Lend Money" : undefined}
                  onAction={
                    canManage
                      ? () => {
                          setFundingModalDirection("LENT");
                          setShowFundingModal(true);
                        }
                      : undefined
                  }
                  icon={LandmarkIcon}
                />
              ) : (
                <>
                  {renderFundingSort("lent", lentSort, (key) => {
                    setLentSort(key);
                    void fetchLentFundings(key);
                  })}
                  <ListTable caption="Lent fundings"
                    columns={buildFundingColumns("LENT")}
                    data={lentFundings}
                    rowKey={(funding) => String(funding.id)}
                    loading={!lentLoaded || lentFetching}
                    rowClickable
                    onRowClick={(funding) => router.push(`/admin/fundings/${funding.id}`)}
                  />
                </>
              )}
            </Box9>
          ) : (
            <Box9>
              <Row5>
                <Row>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => changeMonth(-1)}
                    aria-label="Previous month"
                  >
                    <ChevronLeftIcon size={16} />
                  </Button>
                  <Text8>
                    {formatMonth(calendarMonth)}
                  </Text8>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => changeMonth(1)}
                    aria-label="Next month"
                  >
                    <ChevronRightIcon size={16} />
                  </Button>
                </Row>

                <Row6>
                  <MonthPicker
                    data-testid="loans-calendar-month-input"
                    aria-label="Month"
                    currentMonth={todayInIndia().slice(0, 7)}
                    value={calendarMonth.slice(0, 7)}
                    onValueChange={(month) => {
                      if (!month) return;
                      const next = `${month}-01`;
                      setCalendarMonth(next);
                      void fetchCalendar(next);
                    }}
                  />
                  <Box13>
                    <Text5>Due: </Text5>
                    <Text9>
                      <Money value={calendarTotal} />
                    </Text9>
                  </Box13>
                </Row6>
              </Row5>

              <LoadingOverlay busy={calendarFetching}>
                {calendarLoaded && !calendarFetching && calendarDays.length === 0 ? (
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
                      const isToday = day.date.slice(0, 10) === todayString();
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
              </LoadingOverlay>
            </Box9>
          )}
        </Box8>
      </Box6>

      <LoanModal
        isOpen={showLoanModal}
        loanToEdit={loanToEdit}
        onClose={() => setShowLoanModal(false)}
        onSuccess={() => void fetchLoans()}
      />

      <FundingModal
        isOpen={showFundingModal}
        direction={fundingModalDirection}
        onClose={() => setShowFundingModal(false)}
        onSuccess={() =>
          void (fundingModalDirection === "LENT" ? fetchLentFundings() : fetchFundings())
        }
      />

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => {
          setDeleteTarget(null);
          setDeleteError(null);
        }}
        onConfirm={handleDelete}
        title="Delete Loan"
        description="This removes the loan along with its entire schedule and payment history. This cannot be undone."
        confirmText="Delete"
        isLoading={deleteLoading}
        error={deleteError}
      />

      {attachmentsTarget && (
        <LoanAttachmentsModal
          isOpen={!!attachmentsTarget}
          onClose={() => setAttachmentsTarget(null)}
          loanId={attachmentsTarget.id}
          loanLabel={
            attachmentsTarget.loan_number
              ? `${attachmentsTarget.loan_type} · ${attachmentsTarget.loan_number}`
              : attachmentsTarget.loan_type
          }
          canManage={canManage}
        />
      )}
    </Box5>
  );
}
