"use client";

import { LookupSelect } from "@/components/lookupSelect";
import type { Entity } from "@/components/entitiesPage/entitiesPage.types";
import { listEmptyMessage, useStoredList } from "@/hooks/useStoredList";
import { entitiesList, lendersList } from "@/store/lists";
import { Combobox } from "@ui/components/combobox";
import { FormField } from "@ui/components/formField";
import { SegmentedControl } from "@ui/components/segmentedControl";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@ui/components/select";
import { FilterDrawer } from "@ui/patterns/filterDrawer";
import type { Lender } from "./loansPage.types";
import { FUNDING_SORT_OPTIONS, LOAN_SORT_OPTIONS, type FundingSortKey, type LoanSortKey } from "./loansPage.utils";
import { WholeRow } from "./loansDesktop.styled";

export interface LoanFilterDraft {
  status: string;
  overdueOnly: boolean;
  loanType: string;
  borrower: string;
  lender: string;
  sort: LoanSortKey;
}

export const NO_LOAN_FILTERS: LoanFilterDraft = { status: "", overdueOnly: false, loanType: "", borrower: "", lender: "", sort: "ending_soon" };

export interface FundingFilterValues {
  status: string;
  funder: string;
  sort: FundingSortKey;
}

export const NO_FUNDING_FILTERS: FundingFilterValues = { status: "", funder: "", sort: "newest" };

interface FilterProps<T> {
  open: boolean;
  /** What the pop-up shows; nothing changes on the page until Show results. */
  value: T;
  onChange: (change: Partial<T>) => void;
  onClose: () => void;
  onApply: () => void;
  onClear: () => void;
}

export function LoanFiltersDesktop({ open, value, onChange, onClose, onApply, onClear }: FilterProps<LoanFilterDraft>) {
  const entities = useStoredList(entitiesList);
  const lenders = useStoredList(lendersList, { filter: (l) => l.lender_kind === "INSTITUTION" });
  return (
    <FilterDrawer open={open} title="Filter loans" onClose={onClose} onApply={onApply} onClear={onClear}>
      <WholeRow>
        <FormField label="Show">
          <SegmentedControl
            fullWidth
            aria-label="Show"
            idPrefix="loan-filter-status"
            items={[
              { key: "active", label: "Active" },
              { key: "CLOSED", label: "Closed" },
              { key: "FORECLOSED", label: "Foreclosed" },
              { key: "ALL", label: "All" },
            ]}
            value={value.status || "active"}
            onValueChange={(status) => onChange({ status: status === "active" ? "" : status })}
          />
        </FormField>
      </WholeRow>
      <WholeRow data-testid="loans-overdue-toggle">
        <FormField label="Payments">
          <SegmentedControl
            fullWidth
            aria-label="Payments"
            idPrefix="loan-filter-overdue"
            items={[
              { key: "any", label: "Any" },
              { key: "overdue", label: "Overdue only" },
            ]}
            value={value.overdueOnly ? "overdue" : "any"}
            onValueChange={(v) => onChange({ overdueOnly: v === "overdue" })}
          />
        </FormField>
      </WholeRow>
      <FormField label="Loan type" htmlFor="loan-filter-type">
        <LookupSelect id="loan-filter-type" category="loan_type" value={value.loanType} onValueChange={(loanType) => onChange({ loanType })} placeholder="Any" allowAdd={false} clearable />
      </FormField>
      <FormField label="Lender" htmlFor="loan-filter-lender">
        <Combobox<Lender>
          id="loan-filter-lender"
          options={lenders.list}
          value={value.lender}
          onValueChange={(lender) => onChange({ lender })}
          getOptionLabel={(l) => l.name}
          getOptionValue={(l) => String(l.id)}
          placeholder="Any"
          loading={lenders.loading}
          emptyMessage={listEmptyMessage(lenders.error, "No lender matches.")}
          clearable
        />
      </FormField>
      <FormField label="In whose name" htmlFor="loan-filter-borrower">
        <Combobox<Entity>
          id="loan-filter-borrower"
          options={entities.list}
          value={value.borrower}
          onValueChange={(borrower) => onChange({ borrower })}
          getOptionLabel={(e) => e.name}
          getOptionValue={(e) => String(e.id)}
          getOptionDescription={(e) => (e.entity_kind === "FIRM" ? "Firm" : "Person")}
          placeholder="Anyone"
          loading={entities.loading}
          emptyMessage={listEmptyMessage(entities.error, "No firm or person matches.")}
          clearable
        />
      </FormField>
      <FormField label="Order" htmlFor="loan-filter-sort">
        <Select value={value.sort} onValueChange={(sort) => onChange({ sort: sort as LoanSortKey })}>
          <SelectTrigger id="loan-filter-sort">
            <SelectValue />
          </SelectTrigger>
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
  );
}

export function FundingFiltersDesktop({ open, lent, value, onChange, onClose, onApply, onClear }: FilterProps<FundingFilterValues> & { lent: boolean }) {
  const people = useStoredList(lendersList, { filter: (l) => l.lender_kind === "PRIVATE" });
  return (
    <FilterDrawer open={open} title={lent ? "Filter money lent" : "Filter private loans"} onClose={onClose} onApply={onApply} onClear={onClear}>
      <WholeRow>
        <FormField label="Show">
          <SegmentedControl
            fullWidth
            aria-label="Show"
            idPrefix="funding-filter-status"
            items={[
              { key: "all", label: "All" },
              { key: "OPEN", label: "Open" },
              { key: "SETTLED", label: "Settled" },
            ]}
            value={value.status || "all"}
            onValueChange={(status) => onChange({ status: status === "all" ? "" : status })}
          />
        </FormField>
      </WholeRow>
      {!lent && (
        <FormField label="Lender" htmlFor="funding-filter-funder">
          <Combobox<Lender>
            id="funding-filter-funder"
            options={people.list}
            value={value.funder}
            onValueChange={(funder) => onChange({ funder })}
            getOptionLabel={(l) => l.name}
            getOptionValue={(l) => String(l.id)}
            placeholder="Anyone"
            loading={people.loading}
            emptyMessage={listEmptyMessage(people.error, "Nobody matches.")}
            clearable
          />
        </FormField>
      )}
      <FormField label="Order" htmlFor="funding-filter-sort">
        <Select value={value.sort} onValueChange={(sort) => onChange({ sort: sort as FundingSortKey })}>
          <SelectTrigger id="funding-filter-sort">
            <SelectValue />
          </SelectTrigger>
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
  );
}
