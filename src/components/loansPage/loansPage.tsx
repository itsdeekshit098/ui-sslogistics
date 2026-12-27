"use client";

import { plateText } from "@ui/utils/spacedPlate";
import { TruncatedText } from "@ui/components/truncatedText";
import { PhoneSearch } from "@ui/mobile/phoneSearch";
import { PhoneBarButton } from "@ui/components/floatingActionButton";
import { labelFromCode } from "@/lib/format";
import { entitiesList, lendersList } from "@/store/lists";
import { listEmptyMessage, useStoredList } from "@/hooks/useStoredList";
import React, { useEffect, useRef, useState } from "react";
import { useLoadData } from "@/hooks/useLoadData";
import { usePrefetchRoutes } from "@/hooks/usePrefetchRoutes";
import { lazyModal } from "@/lib/lazyModal";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircleIcon, PencilIcon, Trash2Icon, LandmarkIcon, FileTextIcon, SearchIcon, SlidersHorizontalIcon } from "@ui/icons";
import { useAuth } from "@/context/AuthContext";
import { isAdmin as isAdminRole } from "@/lib/routePermissions";
import { todayInIndia } from "@/lib/dateOnly";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { tabPanelProps } from "@ui/components/tabs";
import { SegmentedControl } from "@ui/components/segmentedControl";
import { SummaryCard } from "@ui/mobile/summaryCard";
import { ListRow } from "@ui/mobile/listRow";
import { SectionCard } from "@ui/mobile/sectionCard";
import { PageHeader } from "@ui/patterns/pageHeader";
import { Money } from "@ui/components/money";
import { FormField } from "@ui/components/formField";
import { Checkbox } from "@ui/components/checkbox";
import { Select, SelectContent, SelectItem, SelectValue } from "@ui/components/select";
import { Pagination } from "@ui/components/pagination";
import { PageSkeleton } from "@ui/patterns/pageSkeleton";
import { ErrorState } from "@ui/patterns/errorState";
import { EmptyState } from "@ui/patterns/emptyState";
import { FilterDrawer } from "@ui/patterns/filterDrawer";
import { ListTable } from "@ui/patterns/enterpriseTable";
import type { ColumnDef, RowAction } from "@ui/patterns/dataTable";
import { LoanDeleteModal } from "@/components/loanDeleteModal";
import { BankLoans, LoansDesktop, PrivateLoans, type LoansTab as TabKey } from "./loansDesktop";
import { emiName, loanTypeWords, overdueEmis, soonUrl } from "./loansDesktop.utils";
import { FundingFiltersDesktop, LoanFiltersDesktop, NO_FUNDING_FILTERS, NO_LOAN_FILTERS, type FundingFilterValues, type LoanFilterDraft } from "./loansFiltersDesktop";
import { EmiCalendarDesktop } from "./emiCalendarDesktop";
import { LoanMobileCard } from "./loanMobileCard";
import { FundingMobileCard } from "./fundingMobileCard";
import { EmiCalendarPhone } from "./emiCalendarPhone";
import type { Entity } from "@/components/entitiesPage/entitiesPage.types";
import { type CalendarDay, type CalendarInstallment, type Funding, type FundingDirection, type Lender, type Loan, type LoanSummary } from "./loansPage.types";
import { FUNDING_SORT_OPTIONS, LOAN_SORT_OPTIONS, CLOSED_LOANS, calendarUrl, fundingsUrl, loanStatusParam, monthBounds, shiftMonth, type FundingSortKey, type LoanSortKey } from "./loansPage.utils";
import { formatMonth } from "@/lib/format";
import { Box10, Box5, Box6, Box7, Box8, Box9, LoansSearchInput, Row2, Stack, Text2, Text3, StyledLookupSelect, FilterCombobox, DrawerSelectTrigger } from "./loansPage.styled";

const LoanModal = lazyModal(() => import("@/components/loanModal").then((m) => m.LoanModal));
const FundingModal = lazyModal(() => import("@/components/fundingModal").then((m) => m.FundingModal));
const LoanPayForm = lazyModal(() => import("@/components/loanDetailPage/loanPayForm").then((m) => m.LoanPayForm));
const FundingEntryForm = lazyModal(() => import("@/components/fundingDetailPage/fundingForms").then((m) => m.FundingEntryForm));
const LoanAttachmentsModal = lazyModal(() => import("@/components/loanAttachmentsModal").then((m) => m.LoanAttachmentsModal));

function tabFromLink(value: string | null | undefined): TabKey | null {
  return value === "loans" || value === "fundings" || value === "lent" || value === "calendar" ? value : null;
}

/** Words short enough to sit side by side at 390px. */
const PHONE_TABS = [
  { key: "loans", label: "Loans" },
  { key: "fundings", label: "Borrowed" },
  { key: "lent", label: "Lent" },
  { key: "calendar", label: "Calendar" },
];

/** What the papers pop-up says under its title. */
function papersLabel(loan: Loan, phone: boolean): string {
  if (phone) return loan.loan_number ? `${labelFromCode(loan.loan_type)} · ${loan.loan_number}` : loan.loan_type;
  return [loan.lenders?.name ?? loanTypeWords(loan.loan_type), loan.vehicles?.vehicle_number ? plateText(loan.vehicles.vehicle_number) : loan.loan_number].filter(Boolean).join(" · ");
}

export function LoansPage() {
  const router = useRouter();
  const { userRole, loading: authLoading } = useAuth();
  const canManage = isAdminRole(userRole);

  // A link can open one tab (`?tab=calendar`, from Add and Home), also when this page is already open.
  const linkedTab = tabFromLink(useSearchParams()?.get("tab"));
  const [activeTab, setActiveTab] = useState<TabKey>(linkedTab ?? "loans");
  const [seenLink, setSeenLink] = useState(linkedTab);
  if (seenLink !== linkedTab) {
    setSeenLink(linkedTab);
    if (linkedTab) setActiveTab(linkedTab);
  }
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

  const today = todayInIndia();

  // Defaults to the current month, so the tab opens on something useful.
  const [calendarMonth, setCalendarMonth] = useState(() => monthBounds(new Date(today)).from);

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
  // Desktop: what is late and what comes next, whatever month is on screen; and the ended loans, once asked for.
  const soon = useLoadData<{ days: CalendarDay[] }>(!authLoading && !isMobile && (activeTab === "loans" || activeTab === "calendar") ? soonUrl(today) : null, {
    fallbackError: "Failed to load the EMI dates",
  });
  const [closedOpen, setClosedOpen] = useState(false);
  const closedList = useLoadData<{ data: Loan[]; total: number }>(!isMobile && closedOpen && activeTab === "loans" ? `/api/loans?status=${CLOSED_LOANS}&page_size=50&sort=newest` : null, {
    fallbackError: "Failed to load closed loans",
  });
  const [payEmi, setPayEmi] = useState<CalendarInstallment | null>(null);
  const [payFunding, setPayFunding] = useState<Funding | null>(null);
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

  const [attachmentsTarget, setAttachmentsTarget] = useState<Loan | null>(null);

  // The URL is the question: changing a filter, the page or the search asks again.
  const loanParams = new URLSearchParams({
    page: String(page),
    page_size: String(pageSize),
    include_summary: "true",
    sort: loanSort,
  });
  const statusParam = loanStatusParam(statusFilter, debouncedSearch !== "");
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
  /** After a save: the list, and on desktop everything else on the page that counts EMIs. */
  const refresh = () => {
    reloadLoans();
    if (soon.data || soon.error) soon.reload();
    if (closedList.data || closedList.error) closedList.reload();
    if (calendar.data) calendar.reload();
  };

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
  const closedView = statusFilter === CLOSED_LOANS;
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

  // The cards are drawn by `mobileCard`; a list still needs one column.
  // A phone draws the row itself; this first column is the title of the row's action sheet.
  const loanColumns: ColumnDef<Loan>[] = [
    {
      key: "lender",
      header: "Loan",
      cell: (loan) => (
        <Stack>
          <Text2>
            <TruncatedText text={loan.lenders?.name ?? "—"} maxWidth="11rem" />
          </Text2>
          <Text3>
            <TruncatedText
              text={[labelFromCode(loan.loan_type), loan.vehicles?.vehicle_number ?? loan.collateral_description, loan.loan_number].filter(Boolean).join(" · ")}
              maxWidth="11rem"
            />
          </Text3>
        </Stack>
      ),
    },
  ];
  const fundingColumns: ColumnDef<Funding>[] = [{ key: "name", header: "Name", cell: (funding) => funding.lenders?.name ?? funding.counterparty?.name ?? "—" }];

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
    </>
  );

  if (authLoading) return <PageSkeleton variant="admin" />;

  const addNew = () => {
    if (activeTab === "fundings" || activeTab === "lent") {
      setFundingModalDirection(activeTab === "lent" ? "LENT" : "BORROWED");
      setShowFundingModal(true);
    } else {
      setLoanToEdit(null);
      setShowLoanModal(true);
    }
  };

  const showOverdueOnly = () => {
    setActiveTab("loans");
    setOverdueOnly(true);
    setPage(1);
  };

  const clearAll = () => {
    setSearchQuery("");
    setDebouncedSearch("");
    clearFilters();
  };

  const overlays = (
    <>
      <LoanModal
        isOpen={showLoanModal}
        loanToEdit={loanToEdit}
        onClose={() => setShowLoanModal(false)}
        onSuccess={refresh}
      />

      <FundingModal
        isOpen={showFundingModal}
        direction={fundingModalDirection}
        onClose={() => setShowFundingModal(false)}
        onSuccess={() => {
          (fundingModalDirection === "LENT" ? lentList : fundingList).reload();
          reloadLoans();
        }}
      />

      <LoanDeleteModal loan={deleteTarget} onClose={() => setDeleteTarget(null)} onDeleted={refresh} />

      {attachmentsTarget && (
        <LoanAttachmentsModal
          isOpen={!!attachmentsTarget}
          onClose={() => setAttachmentsTarget(null)}
          loanId={attachmentsTarget.id}
          loanLabel={papersLabel(attachmentsTarget, isMobile)}
          canManage={canManage}
        />
      )}
      {payEmi && (
        <LoanPayForm
          loan={{ id: payEmi.loan_id, name: emiName(payEmi), detail: payEmi.loan?.vehicles?.vehicle_number ? plateText(payEmi.loan.vehicles.vehicle_number) : payEmi.loan?.loan_number }}
          type="EMI"
          installment={payEmi}
          firstUnpaid={overdueEmis(soon.data?.days).find((e) => e.loan_id === payEmi.loan_id)?.installment_no ?? null}
          onClose={() => setPayEmi(null)}
          onSaved={refresh}
        />
      )}
      {payFunding && (
        <FundingEntryForm
          funding={payFunding}
          type="INTEREST_PAID"
          onClose={() => setPayFunding(null)}
          onSaved={() => (payFunding.direction === "LENT" ? lentList : fundingList).reload()}
        />
      )}
    </>
  );

  if (!isMobile) {
    const lent = activeTab === "lent";
    const people = lent ? lentList : fundingList;
    return (
      <LoansDesktop tab={activeTab} onTab={setActiveTab} summary={summary} canManage={canManage} onAdd={addNew}>
        {activeTab === "loans" ? (
          <BankLoans
            loans={loans}
            total={total}
            summary={summary}
            today={today}
            soon={{ days: soon.data?.days, error: soon.error }}
            loading={fetching}
            error={error}
            onRetry={refresh}
            search={searchQuery}
            onSearch={setSearchQuery}
            narrowed={loansFiltered}
            activeOnly={statusParam === "ACTIVE"}
            filterCount={activeFilterCount}
            onFilters={openFilters}
            onClearFilters={clearFilters}
            onClearAll={clearAll}
            onOverdueOnly={showOverdueOnly}
            page={page}
            pageSize={pageSize}
            onPage={setPage}
            onPageSize={(size) => {
              setPageSize(size);
              setPage(1);
            }}
            closed={{
              open: closedOpen,
              loans: closedList.data?.data ?? [],
              total: closedList.data?.total ?? 0,
              loading: closedList.loading || (!closedList.data && !closedList.error),
              error: closedList.error,
              onToggle: () => setClosedOpen(!closedOpen),
              onRetry: closedList.reload,
            }}
            canManage={canManage}
            onAdd={addNew}
            onPay={setPayEmi}
            onPapers={setAttachmentsTarget}
            onEdit={(loan) => {
              setLoanToEdit(loan);
              setShowLoanModal(true);
            }}
            onDelete={setDeleteTarget}
          />
        ) : activeTab === "calendar" ? (
          <EmiCalendarDesktop
            month={calendarMonth}
            today={today}
            days={calendarDays}
            totalDue={calendar.data?.total_due ?? null}
            loading={calendarLoading}
            error={calendar.error}
            onRetry={calendar.reload}
            onMonth={setCalendarMonth}
            onShift={changeMonth}
            soon={soon.data?.days}
            overdueAmount={summary?.overdueAmount ?? null}
            onPay={canManage ? setPayEmi : undefined}
          />
        ) : (
          <PrivateLoans
            key={activeTab}
            direction={lent ? "LENT" : "BORROWED"}
            fundings={lent ? lentFundings : fundings}
            loading={lent ? lentLoading : fundingsLoading}
            error={people.error}
            onRetry={people.reload}
            filterCount={fundingFilterCount}
            onFilters={openFundingFilters}
            onClearFilters={clearFundingFilters}
            canManage={canManage}
            onAdd={addNew}
            onPay={setPayFunding}
          />
        )}
        <LoanFiltersDesktop open={loanFiltersOpen} value={draft} onChange={editDraft} onClose={() => setLoanFiltersOpen(false)} onApply={() => applyFilters(draft)} onClear={clearFilters} />
        <FundingFiltersDesktop
          open={fundingFiltersOpen}
          lent={lent}
          value={fundingDraft}
          onChange={editFundingDraft}
          onClose={() => setFundingFiltersOpen(false)}
          onApply={() => {
            setTabFilters(fundingDraft);
            setFundingFiltersOpen(false);
          }}
          onClear={() => {
            clearFundingFilters();
            setFundingFiltersOpen(false);
          }}
        />
        {overlays}
      </LoansDesktop>
    );
  }

  return (
    <Box5>
      <PageHeader
        title="Loans"
        description="Bank and finance-company loans, private borrowings, and what falls due when."
        primaryAction={
          canManage
            ? {
                label: "Add",
                testId: "loans-primary-action-btn",
                onClick: addNew,
              }
            : undefined
        }
      />

      {/* On a phone: what is left to repay, the month's EMIs, and a red line for what is overdue. The calendar has its own month total. */}
      {(summary || fetching) && activeTab !== "calendar" && (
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
          onAlertClick={showOverdueOnly}
        />
      )}

      <Box6 className="ss-panel">
        <Box7>
          <SegmentedControl
            aria-label="Show"
            idPrefix="loans-tab"
            fullWidth
            items={PHONE_TABS}
            value={activeTab}
            onValueChange={(tab) => setActiveTab(tab as TabKey)}
          />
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
                      <SelectItem value="all">Active</SelectItem>
                      <SelectItem value={CLOSED_LOANS}>Closed and foreclosed</SelectItem>
                      <SelectItem value="ALL">All loans</SelectItem>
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
                      placeholder="Search loans"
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
                  title={loansFiltered ? "No loans match" : closedCount > 0 ? "No active loans" : "No loans yet"}
                  description={
                    !loansFiltered && closedCount > 0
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
                    mobileCard={(loan) => <LoanMobileCard loan={loan} today={today} />}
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
              {!loansFiltered && closedCount > 0 && (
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
                  columns={fundingColumns}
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
                  columns={fundingColumns}
                  data={lentFundings}
                  rowKey={(funding) => String(funding.id)}
                  mobileCard={(funding) => <FundingMobileCard funding={funding} />}
                  loading={lentLoading}
                  rowClickable
                  onRowClick={(funding) => router.push(`/admin/fundings/${funding.id}`)}
                />
              )}
            </Box9>
          ) : (
            <EmiCalendarPhone
              month={calendarMonth}
              monthName={formatMonth(calendarMonth)}
              days={calendarDays}
              totalDue={calendar.data?.total_due ?? null}
              loading={calendarLoading}
              error={calendar.error}
              today={today}
              onRetry={calendar.reload}
              onShift={changeMonth}
              onOpenLoan={(id) => router.push(`/admin/loans/${id}`)}
            />
          )}
        </Box8>
      </Box6>

      {overlays}
    </Box5>
  );
}
