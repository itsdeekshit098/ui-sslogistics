"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { DeskPage, StatGrid } from "@/components/desktopParts";
import { ordinal } from "@/components/loanDetailPage/loanDetailPhone.utils";
import { formatCurrency, formatDate, formatDateCompact } from "@/lib/format";
import { statusLabel } from "@/lib/statusLabels";
import { Badge } from "@ui/components/badge";
import { Button } from "@ui/components/button";
import { Input } from "@ui/components/input";
import { Pagination } from "@ui/components/pagination";
import { Tabs, tabPanelProps } from "@ui/components/tabs";
import { NameLink, TwoLine } from "@ui/components/twoLine";
import { AlertTriangleIcon, ChevronDownIcon, FileTextIcon, PencilIcon, SearchIcon, Trash2Icon } from "@ui/icons";
import type { ColumnDef } from "@ui/patterns/dataTable";
import { EmptyState } from "@ui/patterns/emptyState";
import { ListTable } from "@ui/patterns/enterpriseTable";
import { ErrorState } from "@ui/patterns/errorState";
import { FilterButton } from "@ui/patterns/filterButton";
import { ListBar, ListCard, ListFoot, ListPager, ListSearch } from "@ui/patterns/listCard";
import { PageHeader } from "@ui/patterns/pageHeader";
import { RowEnd, RowMenu } from "@ui/patterns/rowMenu";
import { StatCard } from "@ui/patterns/statCard";
import { emiLine, emiName, lateWords, loanLine, loanTypeWords, overdueEmis, overdueWords } from "./loansDesktop.utils";
import { rateWords } from "./loanPhoneRow.utils";
import type { CalendarDay, CalendarInstallment, Funding, FundingDirection, Loan, LoanStatus, LoanSummary } from "./loansPage.types";
import { progressPercent } from "./loansPage.utils";
import { Explain, Fill, LateAmount, LateCard, LateHead, LateRow, MoreRow, PlainList, Progress, Quiet, SideTitle, Strong, TabsRow, Track } from "./loansDesktop.styled";

/** How many late EMIs are shown before the rest are asked for. */
const LATE_SHOWN = 5;

const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
export const loanStatusLabel = (status: LoanStatus) => statusLabel("loan", status.toLowerCase() as "active");

export type LoansTab = "loans" | "fundings" | "lent" | "calendar";

export interface LoansDesktopProps {
  tab: LoansTab;
  onTab: (tab: LoansTab) => void;
  summary: LoanSummary | null;
  canManage: boolean;
  onAdd: () => void;
  children: ReactNode;
}

/** The Loans page from 768px: its button, the four tabs, and the tab that is open. */
export function LoansDesktop({ tab, onTab, summary, canManage, onAdd, children }: LoansDesktopProps) {
  const add = tab === "lent" ? "Lend money" : tab === "fundings" ? "Add a private loan" : "Add a loan";
  return (
    <DeskPage>
      <PageHeader title="Loans" primaryAction={canManage ? { label: add, testId: "loans-primary-action-btn", onClick: onAdd } : undefined} />
      <TabsRow>
        <Tabs
          idPrefix="loans"
          value={tab}
          onValueChange={(next) => onTab(next as LoansTab)}
          items={[
            { key: "loans", label: "Bank loans", badge: summary?.activeLoans },
            { key: "fundings", label: "Borrowed", badge: summary?.openFundings },
            { key: "lent", label: "Lent", badge: summary?.openLent },
            { key: "calendar", label: "Calendar", badge: summary?.overdueCount },
          ]}
        />
      </TabsRow>
      <DeskPage {...tabPanelProps(tab, "loans")}>{children}</DeskPage>
    </DeskPage>
  );
}

export interface BankLoansProps {
  loans: Loan[];
  total: number;
  summary: LoanSummary | null;
  today: string;
  /** What is late, from the EMI calendar. */
  soon: { days: CalendarDay[] | undefined; error: string | null };
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  search: string;
  onSearch: (text: string) => void;
  /** A search or a filter is on. */
  narrowed: boolean;
  /** Only running loans are on screen. */
  activeOnly: boolean;
  filterCount: number;
  onFilters: () => void;
  onClearFilters: () => void;
  /** Clears the search too. */
  onClearAll: () => void;
  onOverdueOnly: () => void;
  page: number;
  pageSize: number;
  onPage: (page: number) => void;
  onPageSize: (size: number) => void;
  closed: { open: boolean; loans: Loan[]; total: number; loading: boolean; error: string | null; onToggle: () => void; onRetry: () => void };
  canManage: boolean;
  onAdd: () => void;
  onPay: (emi: CalendarInstallment) => void;
  onPapers: (loan: Loan) => void;
  onEdit: (loan: Loan) => void;
  onDelete: (loan: Loan) => void;
}

/** Bank loans: what is late first, then the running loans, then the ended ones behind a row. */
export function BankLoans(p: BankLoansProps) {
  const [allLate, setAllLate] = useState(false);
  const { summary } = p;
  const late = overdueEmis(p.soon.days);
  const shown = allLate ? late : late.slice(0, LATE_SHOWN);
  const looking = p.search.trim();
  const name = (loan: Loan) => loan.lenders?.name ?? loanTypeWords(loan.loan_type);

  const menu = (loan: Loan) => (
    <RowEnd>
      <RowMenu
        name={name(loan)}
        data-testid={`loans-more-${loan.id}`}
        items={[
          { key: "papers", label: "Loan papers", icon: <FileTextIcon size={16} />, onSelect: () => p.onPapers(loan) },
          p.canManage && { key: "edit", label: "Edit loan", icon: <PencilIcon size={16} />, onSelect: () => p.onEdit(loan) },
          p.canManage && { key: "delete", label: "Delete loan", icon: <Trash2Icon size={16} />, tone: "danger" as const, onSelect: () => p.onDelete(loan) },
        ]}
      />
    </RowEnd>
  );

  const nameColumn: ColumnDef<Loan> = {
    key: "loan",
    header: "Loan",
    width: "34%",
    cell: (loan) => (
      <TwoLine
        strong
        top={
          <NameLink linkAs={Link} href={`/admin/loans/${loan.id}`} data-testid={`loans-open-${loan.id}`}>
            {name(loan)}
          </NameLink>
        }
        sub={loanLine(loan)}
      />
    ),
  };

  const columns: ColumnDef<Loan>[] = [
    nameColumn,
    {
      key: "paid",
      header: "Paid so far",
      width: "22%",
      cell: (loan) => {
        if (loan.status !== "ACTIVE") {
          const { label, variant } = loanStatusLabel(loan.status);
          return <Badge variant={variant}>{loan.closed_on ? `${label} ${formatDateCompact(loan.closed_on)}` : label}</Badge>;
        }
        const words = `${loan.balance.installments_paid} of ${loan.total_installments} paid`;
        return (
          <Progress>
            {words}
            <Track role="img" aria-label={words}>
              <Fill $percent={progressPercent(loan.balance.installments_paid, loan.total_installments)} />
            </Track>
          </Progress>
        );
      },
    },
    {
      key: "left",
      header: "Left to pay",
      align: "right",
      width: "19%",
      cell: (loan) => (
        <TwoLine
          strong
          align="right"
          top={formatCurrency(loan.balance.outstanding)}
          sub={
            loan.balance.overdue_count > 0
              ? `${count(loan.balance.overdue_count, "EMI")} overdue`
              : loan.status === "ACTIVE" && loan.balance.final_due_date
                ? `ends ${formatDate(loan.balance.final_due_date).split(" ").slice(1).join(" ")}`
                : undefined
          }
          subTone={loan.balance.overdue_count > 0 ? "danger" : undefined}
        />
      ),
    },
    {
      key: "emi",
      header: "EMI",
      align: "right",
      width: "17%",
      cell: (loan) => <TwoLine align="right" top={formatCurrency(loan.emi_amount)} sub={`every ${ordinal(loan.emi_day_of_month)}`} />,
    },
    { key: "actions", header: "", align: "right", width: "8%", cell: menu },
  ];

  const closedColumns: ColumnDef<Loan>[] = [
    nameColumn,
    {
      key: "how",
      header: "How it ended",
      cell: (loan) => {
        const { label, variant } = loanStatusLabel(loan.status);
        return <Badge variant={variant}>{label}</Badge>;
      },
    },
    { key: "date", header: "Date", align: "right", cell: (loan) => formatDate(loan.closed_on ?? loan.balance.final_due_date) },
    { key: "actions", header: "", align: "right", width: "8%", cell: menu },
  ];

  return (
    <>
      <StatGrid $columns={3} data-testid="loans-summary" aria-busy={p.loading}>
        <StatCard icon={null} loading={!summary && p.loading} title="Left to pay" value={formatCurrency(summary?.totalOutstanding ?? 0)} subtext={count(summary?.activeLoans ?? 0, "active loan")} />
        <StatCard
          icon={null}
          loading={!summary && p.loading}
          title="EMIs each month"
          value={formatCurrency(summary?.totalMonthlyEmi ?? 0)}
          subtext={`${count(summary?.activeLoans ?? 0, "loan")}${summary && summary.dueThisMonth > 0 ? ` · ${summary.dueThisMonth} due this month` : ""}`}
        />
        <StatCard
          icon={null}
          loading={!summary && p.loading}
          title="Overdue"
          value={summary && summary.overdueCount > 0 ? formatCurrency(summary.overdueAmount) : "None"}
          subtext={overdueWords(summary?.overdueCount ?? 0, late[0]?.due_date, p.today)}
          tone={summary && summary.overdueCount > 0 ? "critical" : "neutral"}
          onClick={summary && summary.overdueCount > 0 ? p.onOverdueOnly : undefined}
        />
      </StatGrid>

      {!p.narrowed && p.soon.error && (summary?.overdueCount ?? 0) > 0 && (
        <ListCard>
          <ErrorState title="The overdue EMIs did not load" description={p.soon.error} onRetry={p.onRetry} />
        </ListCard>
      )}
      {!p.narrowed && late.length > 0 && (
        <LateCard as="section" aria-label="Overdue EMIs" data-testid="loans-overdue">
          <LateHead level={2}>
            <AlertTriangleIcon size={18} />
            {late.length === 1 ? "1 EMI is overdue" : `${late.length} EMIs are overdue`}
          </LateHead>
          <PlainList>
            {shown.map((emi) => (
              <LateRow key={emi.id}>
                <TwoLine
                  strong
                  top={
                    <NameLink linkAs={Link} href={`/admin/loans/${emi.loan_id}`}>
                      {emiName(emi)}
                    </NameLink>
                  }
                  sub={emiLine(emi)}
                />
                <Badge variant={statusLabel("emi", "overdue").variant}>
                  {emi.status === "BOUNCED" ? `${statusLabel("emi", "bounced").label}, ` : ""}
                  {lateWords(emi.due_date, p.today)}
                </Badge>
                <LateAmount>{formatCurrency(emi.amount_remaining)}</LateAmount>
                {p.canManage && (
                  <Button variant="outline" size="sm" onClick={() => p.onPay(emi)} aria-label={`Mark EMI ${emi.installment_no} of ${emiName(emi)} paid`}>
                    Mark paid
                  </Button>
                )}
              </LateRow>
            ))}
          </PlainList>
          {late.length > LATE_SHOWN && (
            <MoreRow type="button" aria-expanded={allLate} onClick={() => setAllLate(!allLate)}>
              <ChevronDownIcon size={18} />
              {allLate ? "Show fewer" : `Show all ${late.length} overdue EMIs`}
            </MoreRow>
          )}
        </LateCard>
      )}

      <ListCard>
        <ListBar
          tools={
            <>
              <ListSearch wide>
                <Input
                  type="search"
                  data-testid="loans-search-input"
                  aria-label="Lender, vehicle or loan number"
                  placeholder="Lender, vehicle or loan number"
                  value={p.search}
                  onChange={(e) => p.onSearch(e.target.value)}
                  icon={<SearchIcon size={16} />}
                  clearable
                  clearLabel="Clear search"
                />
              </ListSearch>
              {p.filterCount > 0 && (
                <Button variant="ghost" onClick={p.onClearFilters}>
                  Clear all
                </Button>
              )}
              <FilterButton onClick={p.onFilters} showLabel="desktop" count={p.filterCount} />
            </>
          }
        >
          <SideTitle level={2}>{p.activeOnly ? "Active loans" : "Loans"}</SideTitle>
          {!p.loading && !p.error && <Quiet>{count(p.total, "loan")}</Quiet>}
        </ListBar>
        {p.error ? (
          <ErrorState title="Loans did not load" description={p.error} onRetry={p.onRetry} retrying={p.loading} />
        ) : !p.loading && p.loans.length === 0 ? (
          p.narrowed ? (
            <EmptyState
              title={looking ? `No loan matches “${looking}”` : "No loan matches the filters"}
              description={looking ? "Try the lender, the number plate or the loan number." : "Clear them to see every loan."}
              actionLabel="Clear all"
              onAction={p.onClearAll}
            />
          ) : (summary?.closedLoans ?? 0) > 0 ? (
            <EmptyState title="No active loans" description="Every loan has ended. They are listed below." />
          ) : (
            <EmptyState title="No loans yet" description="Add one and every EMI date is made for you, so you can tick each one as it is paid." actionLabel={p.canManage ? "Add a loan" : undefined} onAction={p.onAdd} />
          )
        ) : (
          <ListTable caption={p.activeOnly ? "Active loans" : "Loans"} columns={columns} data={p.loans} rowKey={(loan) => String(loan.id)} loading={p.loading} showActions={false} />
        )}
        <ListPager total={p.error ? 0 : p.total}>
          <Pagination page={p.page} totalCount={p.total} pageSize={p.pageSize} loading={p.loading} onPageChange={p.onPage} onPageSizeChange={p.onPageSize} />
        </ListPager>
        {!p.narrowed && (summary?.closedLoans ?? 0) > 0 && (
          <>
            <MoreRow type="button" aria-expanded={p.closed.open} onClick={p.closed.onToggle} data-testid="loans-closed-row">
              <ChevronDownIcon size={18} />
              {p.closed.open ? "Hide" : "Show"} {count(summary?.closedLoans ?? 0, "closed loan")}
            </MoreRow>
            {p.closed.open &&
              (p.closed.error ? (
                <ErrorState title="Closed loans did not load" description={p.closed.error} onRetry={p.closed.onRetry} />
              ) : (
                <>
                  <ListTable caption="Closed loans" columns={closedColumns} data={p.closed.loans} rowKey={(loan) => String(loan.id)} loading={p.closed.loading} showActions={false} />
                  {p.closed.total > p.closed.loans.length && !p.closed.loading && (
                    <ListFoot>
                      The {p.closed.loans.length} most recent of {p.closed.total}. Search or filter to find an older one.
                    </ListFoot>
                  )}
                </>
              ))}
          </>
        )}
      </ListCard>
    </>
  );
}

export interface PrivateLoansProps {
  direction: FundingDirection;
  fundings: Funding[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  filterCount: number;
  onFilters: () => void;
  onClearFilters: () => void;
  canManage: boolean;
  onAdd: () => void;
  onPay: (funding: Funding) => void;
}

/** Money borrowed from people, or lent to them, from 768px. The two are never added together. */
export function PrivateLoans({ direction, fundings, loading, error, onRetry, filterCount, onFilters, onClearFilters, canManage, onAdd, onPay }: PrivateLoansProps) {
  const [showSettled, setShowSettled] = useState(false);
  const lent = direction === "LENT";
  const nameOf = (f: Funding) => (lent ? f.counterparty?.name : f.lenders?.name) ?? (lent ? "Money lent" : "Private loan");
  // With a filter on, the list is the answer as it came; without one, what is settled waits behind a row.
  const settled = filterCount > 0 ? [] : fundings.filter((f) => f.status !== "OPEN");
  const running = filterCount > 0 ? fundings : fundings.filter((f) => f.status === "OPEN");

  const columns: ColumnDef<Funding>[] = [
    {
      key: "name",
      header: lent ? "Borrower" : "Lender",
      width: "32%",
      cell: (f) => (
        <TwoLine
          strong
          top={
            <NameLink linkAs={Link} href={`/admin/fundings/${f.id}`} data-testid={`fundings-open-${f.id}`}>
              {nameOf(f)}
            </NameLink>
          }
          sub={[f.borrower && `for ${f.borrower.name}`, `since ${formatDate(f.start_date)}`].filter(Boolean).join(" · ")}
        />
      ),
    },
    { key: "principal", header: "Principal left", align: "right", width: "18%", cell: (f) => <Strong>{formatCurrency(f.computed?.principal_outstanding ?? 0)}</Strong> },
    {
      key: "due",
      header: lent ? "Interest to collect" : "Interest due",
      align: "right",
      width: "18%",
      cell: (f) => {
        const due = f.computed?.interest_due ?? 0;
        return due > 0.004 ? <TwoLine strong align="right" tone="danger" top={formatCurrency(due)} /> : <Quiet>{due < -0.004 ? `${formatCurrency(-due)} paid ahead` : "None"}</Quiet>;
      },
    },
    {
      key: "rate",
      header: "Rate",
      width: "18%",
      cell: (f) =>
        f.status !== "OPEN" ? (
          <Badge variant={statusLabel("funding", "settled").variant}>{f.settled_on ? `Settled ${formatDateCompact(f.settled_on)}` : "Settled"}</Badge>
        ) : (
          <TwoLine
            top={rateWords(f.current_rate, f.interest_mode) ?? "Not set"}
            sub={f.interest_mode === "PERCENT" && f.computed && f.computed.monthly_interest > 0 ? `${formatCurrency(f.computed.monthly_interest)} a month` : undefined}
          />
        ),
    },
    {
      key: "action",
      header: "",
      align: "right",
      width: "14%",
      cell: (f) => (
        <RowEnd>
          {canManage && f.status === "OPEN" && (
            <Button variant="outline" onClick={() => onPay(f)} aria-label={`${lent ? "Receive interest from" : "Pay interest to"} ${nameOf(f)}`}>
              {lent ? "Receive interest" : "Pay interest"}
            </Button>
          )}
        </RowEnd>
      ),
    },
  ];

  const nothing = !loading && !error && fundings.length === 0;
  return (
    <>
      {!(nothing && filterCount === 0) && (
        <Explain>
          {lent ? "Money you lent to people." : "Money borrowed from people."} Interest is charged by the day on what is still left to repay.
        </Explain>
      )}
      <ListCard>
        {!(nothing && filterCount === 0) && (
          <ListBar
            tools={
              <>
                {filterCount > 0 && (
                  <Button variant="ghost" onClick={onClearFilters}>
                    Clear all
                  </Button>
                )}
                <FilterButton onClick={onFilters} showLabel="desktop" count={filterCount} />
              </>
            }
          >
            <SideTitle level={2}>{lent ? "Lent out" : "Private loans"}</SideTitle>
            {!loading && !error && <Quiet>{count(running.length, "loan")}</Quiet>}
          </ListBar>
        )}
        {error ? (
          <ErrorState title={lent ? "Money lent did not load" : "Private loans did not load"} description={error} onRetry={onRetry} retrying={loading} />
        ) : nothing ? (
          filterCount > 0 ? (
            <EmptyState title="Nothing matches the filters" description="Clear them to see everything." actionLabel="Clear all" onAction={onClearFilters} />
          ) : (
            <EmptyState
              title={lent ? "You have not lent any money" : "No private loans"}
              description={lent ? "When you lend to someone, what they owe and the interest will show here." : "Money you borrow from a person, and the interest on it, will show here."}
              actionLabel={canManage ? (lent ? "Lend money" : "Add a private loan") : undefined}
              onAction={onAdd}
            />
          )
        ) : running.length === 0 && !loading ? (
          <EmptyState title="Everything is settled" description="The settled ones are listed below." />
        ) : (
          <ListTable caption={lent ? "Lent out" : "Private loans"} columns={columns} data={running} rowKey={(f) => String(f.id)} loading={loading} showActions={false} />
        )}
        {settled.length > 0 && !loading && !error && (
          <>
            <MoreRow type="button" aria-expanded={showSettled} onClick={() => setShowSettled(!showSettled)}>
              <ChevronDownIcon size={18} />
              {showSettled ? "Hide" : "Show"} {settled.length} settled {settled.length === 1 ? "loan" : "loans"}
            </MoreRow>
            {showSettled && <ListTable caption="Settled" columns={columns} data={settled} rowKey={(f) => String(f.id)} showActions={false} />}
          </>
        )}
      </ListCard>
    </>
  );
}
