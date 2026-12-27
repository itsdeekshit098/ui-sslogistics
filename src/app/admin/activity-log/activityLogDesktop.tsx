"use client";

import { Fragment } from "react";
import { DeskPage, FieldStack } from "@/components/desktopParts";
import { Explain, Quiet } from "@/components/loansPage/loansDesktop.styled";
import { WideField } from "@/components/warrantyPage/warrantyPage.styled";
import { Accordion } from "@ui/components/accordion";
import { Alert } from "@ui/components/alert";
import { Badge } from "@ui/components/badge";
import { DatePicker } from "@ui/components/datePicker";
import { FormField } from "@ui/components/formField";
import { Input } from "@ui/components/input";
import { Modal } from "@ui/components/modal";
import { Pagination } from "@ui/components/pagination";
import { SegmentedControl } from "@ui/components/segmentedControl";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@ui/components/select";
import { Skeleton } from "@ui/components/skeleton";
import { ActivityIcon, RefreshCwIcon, SearchIcon, Trash2Icon } from "@ui/icons";
import { EmptyState } from "@ui/patterns/emptyState";
import { ErrorState } from "@ui/patterns/errorState";
import { FilterButton } from "@ui/patterns/filterButton";
import { ListBar, ListCard, ListPager, ListSearch } from "@ui/patterns/listCard";
import { PageHeader } from "@ui/patterns/pageHeader";
import { RowMenu } from "@ui/patterns/rowMenu";
import { plateText } from "@ui/utils/spacedPlate";
import { AREA_ICONS } from "./activityLog.icons";
import { PURGE_CONFIRM_PHRASE, RETENTION_OPTIONS } from "./activityLog.constants";
import type { ActivityFilters, ActivityLogEntry } from "./activityLog.types";
import { actionArea, changeTitle, dayHeading, detailRows, groupByDay, groupRepeats, lineSubject, markedDays, periodStart, timeOfDay } from "./activityLog.utils";
import { Day, Details, Entries, Entry, Lines, LoadingRow, Opened, Repeat, Repeats, RepeatTime, Term, Tile, Value, What, When } from "./activityLogDesktop.styled";

const AREAS = [
  ["all", "Everything"],
  ["trips", "Trips"],
  ["vehicles", "Vehicles and papers"],
  ["repairs", "Diesel and repairs"],
  ["drivers", "Drivers"],
  ["attendance", "Attendance"],
  ["money", "Money"],
  ["signins", "Sign-ins"],
  ["settings", "Settings"],
] as const;

/** A number plate inside a longer text. */
const PLATE = /\b[A-Z]{2}\s?\d{1,2}\s?[A-Z]{1,3}\s?\d{4}\b/g;

type Period = "any" | "today" | "week" | "month";

/** The fields of the filter pop-up on a wide screen. */
export function ActivityFilterFields({ value, onChange, today }: { value: ActivityFilters; onChange: (next: ActivityFilters) => void; today: string }) {
  const upToToday = !value.to || value.to === today;
  const period: Period | "" =
    !value.from && !value.to ? "any" : upToToday ? ((["today", "week", "month"] as const).find((p) => value.from === periodStart(p, today)) ?? "") : "";
  return (
    <>
      <FormField label="Person" htmlFor="log-person">
        <Input id="log-person" placeholder="Anyone" maxLength={100} value={value.person} onChange={(e) => onChange({ ...value, person: e.target.value })} />
      </FormField>
      <FormField label="What happened" htmlFor="log-area">
        <Select value={value.area || "all"} onValueChange={(area) => onChange({ ...value, area: area === "all" ? "" : area })}>
          <SelectTrigger id="log-area">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {AREAS.map(([key, label]) => (
              <SelectItem key={key} value={key}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
      <WideField label="Kind of change">
        <SegmentedControl
          fullWidth
          aria-label="Kind of change"
          idPrefix="log-kind"
          items={[
            { key: "all", label: "Any" },
            { key: "create", label: "Added" },
            { key: "update", label: "Edited" },
            { key: "delete", label: "Deleted or undone" },
          ]}
          value={value.kind || "all"}
          onValueChange={(kind) => onChange({ ...value, kind: kind === "all" ? "" : kind })}
        />
      </WideField>
      <WideField label="When">
        <SegmentedControl
          fullWidth
          aria-label="When"
          idPrefix="log-when"
          items={[
            { key: "any", label: "Any time" },
            { key: "today", label: "Today" },
            { key: "week", label: "This week" },
            { key: "month", label: "This month" },
          ]}
          value={period}
          onValueChange={(next) => onChange({ ...value, from: next === "any" ? "" : periodStart(next as Exclude<Period, "any">, today), to: next === "any" ? "" : today })}
        />
      </WideField>
      <FormField label="From">
        {(control) => <DatePicker {...control} clearable today={today} max={value.to || today} value={value.from || null} onValueChange={(from) => onChange({ ...value, from: from ?? "" })} />}
      </FormField>
      <FormField label="To">
        {(control) => <DatePicker {...control} clearable today={today} min={value.from || undefined} max={today} value={value.to || null} onValueChange={(to) => onChange({ ...value, to: to ?? "" })} />}
      </FormField>
    </>
  );
}

function EntryDetails({ entry }: { entry: ActivityLogEntry }) {
  const rows = detailRows(entry.details || {});
  if (rows.length === 0) return <Quiet>Nothing else was recorded.</Quiet>;
  return (
    <Details>
      {rows.map((row) => (
        <Fragment key={row.key}>
          <Term>{row.label}</Term>
          <Value>{row.value}</Value>
        </Fragment>
      ))}
    </Details>
  );
}

/** One change, or the same change made several times; opening it shows every entry. */
function LogGroup({ entries }: { entries: ActivityLogEntry[] }) {
  const [first] = entries;
  const Icon = AREA_ICONS[actionArea(first.action, first.table_name)];
  const subject = lineSubject(first);
  const attendance = first.action === "MARK_DRIVER_ATTENDANCE";
  const who = first.user_display_name || first.user_email || "Done by the app itself";
  const days = attendance ? markedDays(entries) : null;
  return (
    <Entry
      data-testid={entries.length > 1 ? `activity-log-group-${first.id}` : `activity-log-entry-${first.id}`}
      icon={
        <Tile>
          <Icon size={18} />
        </Tile>
      }
      title={
        <What>
          {changeTitle(first.action, subject).replace(PLATE, plateText)}
          {entries.length > 1 && <Badge variant="neutral-subtle">{entries.length} times</Badge>}
        </What>
      }
      description={days ? `${days} · ${who}` : who}
      trailing={<When title={new Date(first.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}>{timeOfDay(first.created_at)}</When>}
    >
      <Opened>
        {entries.length === 1 ? (
          <EntryDetails entry={first} />
        ) : (
          <Repeats>
            {entries.map((entry) => (
              <Repeat key={entry.id} data-testid={`activity-log-entry-${entry.id}`}>
                <RepeatTime>{timeOfDay(entry.created_at)}</RepeatTime>
                <EntryDetails entry={entry} />
              </Repeat>
            ))}
          </Repeats>
        )}
      </Opened>
    </Entry>
  );
}

function LoadingRows() {
  return (
    <Entries $busy={false} aria-busy="true" aria-label="Loading entries" data-testid="activity-log-skeleton">
      {[45, 35, 55, 40, 50, 30].map((width, i) => (
        <LoadingRow key={i}>
          <Skeleton width="2.25rem" height="2.25rem" />
          <Lines>
            <Skeleton block width={`${width}%`} height="1rem" />
            <Skeleton block width="20%" height="0.8125rem" />
          </Lines>
          <Skeleton width="4rem" height="0.875rem" />
        </LoadingRow>
      ))}
    </Entries>
  );
}

export interface ActivityLogDesktopProps {
  entries: ActivityLogEntry[];
  total: number;
  today: string;
  /** Nothing to show yet, or another page is on its way. */
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  onRefresh: () => void;
  search: string;
  onSearch: (text: string) => void;
  filterCount: number;
  onFilters: () => void;
  onClearFilters: () => void;
  /** Superadmin only. */
  onClearOld?: () => void;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

/** The activity log from 768px: newest first, by day, with repeats put together. */
export function ActivityLogDesktop(p: ActivityLogDesktopProps) {
  const looking = p.search.trim();
  return (
    <DeskPage>
      <PageHeader
        title="Activity log"
        description="Who changed what. Repeated changes are shown once."
        actions={
          <RowMenu
            name="the activity log"
            data-testid="activity-log-more"
            items={[
              { key: "refresh", label: "Refresh", icon: <RefreshCwIcon size={16} />, onSelect: p.onRefresh, "data-testid": "app-admin-activity-log-button-2" },
              p.onClearOld && { key: "clear", label: "Clear old entries", icon: <Trash2Icon size={16} />, tone: "danger", onSelect: p.onClearOld, "data-testid": "app-admin-activity-log-button-3" },
            ]}
          />
        }
      />
      <ListCard data-testid="app-admin-activity-log-card-1">
        <ListBar tools={<FilterButton data-testid="activity-log-filters-btn" count={p.filterCount} showLabel="desktop" onClick={p.onFilters} />}>
          <ListSearch>
            <Input
              type="search"
              aria-label="Person or vehicle"
              placeholder="Person or vehicle"
              maxLength={100}
              value={p.search}
              onChange={(e) => p.onSearch(e.target.value)}
              icon={<SearchIcon size={16} />}
              clearable
              clearLabel="Clear search"
              onClear={() => p.onSearch("")}
              data-testid="activity-log-search"
            />
          </ListSearch>
        </ListBar>
        {p.loading ? (
          <LoadingRows />
        ) : p.error ? (
          <ErrorState title="The activity log did not load" description={p.error} onRetry={p.onRefresh} retrying={p.refreshing} />
        ) : p.entries.length === 0 ? (
          looking || p.filterCount > 0 ? (
            <EmptyState
              title={looking ? `Nothing matches “${looking}”` : "Nothing matches these filters"}
              description={p.filterCount > 0 ? "Try fewer filters." : "Try a part of the name or number plate."}
              actionLabel={p.filterCount > 0 ? "Clear filters" : "Clear search"}
              onAction={p.onClearFilters}
            />
          ) : (
            <EmptyState icon={ActivityIcon} title="Nothing here yet" description="Changes made on the website or the app are listed here." />
          )
        ) : (
          <Entries $busy={p.refreshing} aria-busy={p.refreshing}>
            {groupByDay(p.entries).map((group) => (
              <Fragment key={group.day}>
                <Day level={2}>{dayHeading(group.day, p.today)}</Day>
                <Accordion>
                  {groupRepeats(group.entries).map((entries) => (
                    <LogGroup key={entries[0].id} entries={entries} />
                  ))}
                </Accordion>
              </Fragment>
            ))}
          </Entries>
        )}
        <ListPager total={p.total}>
          <Pagination page={p.page} totalCount={p.total} pageSize={p.pageSize} loading={p.loading || p.refreshing} pageSizeOptions={[10, 20, 50, 100]} onPageChange={p.onPageChange} onPageSizeChange={p.onPageSizeChange} />
        </ListPager>
      </ListCard>
    </DeskPage>
  );
}

const AGE_WORDS: Record<number, string> = { 3: "3 months", 6: "6 months", 12: "1 year", 24: "2 years", 36: "3 years" };

export interface ClearOldModalProps {
  months: number;
  onMonths: (months: number) => void;
  counting: boolean;
  /** How many entries would go; null while it isn't known. */
  count: number | null;
  phrase: string;
  onPhrase: (text: string) => void;
  clearing: boolean;
  error: string | null;
  onClear: () => void;
  onClose: () => void;
}

/** Asks how much old history to clear, and says how many entries that is, before anything goes. */
export function ClearOldModal(p: ClearOldModalProps) {
  const some = p.count !== null && p.count > 0;
  const entries = p.count === 1 ? "1 entry" : `${p.count?.toLocaleString("en-IN")} entries`;
  return (
    <Modal
      open
      onOpenChange={(open) => !open && p.onClose()}
      width={500}
      busy={p.clearing}
      title="Clear old activity?"
      secondaryAction={{ label: "Cancel" }}
      primaryAction={{ label: "Clear entries", variant: "destructive", onClick: p.onClear, loading: p.clearing, disabled: p.counting || !some || p.phrase !== PURGE_CONFIRM_PHRASE }}
    >
      <FieldStack>
        <FormField label="Clear entries older than" htmlFor="purge-window">
          {(control) => (
            <Select data-testid="app-admin-activity-log-select-1" value={String(p.months)} onValueChange={(v) => p.onMonths(Number(v))} disabled={p.clearing}>
              <SelectTrigger {...control}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {RETENTION_OPTIONS.map(({ months }) => (
                  <SelectItem key={months} value={String(months)}>
                    {AGE_WORDS[months]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </FormField>
        {p.counting ? (
          <Alert tone="info">Counting…</Alert>
        ) : p.count === 0 ? (
          <Alert tone="info">Nothing is older than {AGE_WORDS[p.months]}, so there is nothing to clear.</Alert>
        ) : some ? (
          <Alert tone="warning">
            {entries} will be cleared. {p.count === 1 ? "It" : "They"} cannot be brought back.
          </Alert>
        ) : null}
        <Explain>Only the list of who changed what is cleared. Trips, loans and other records stay. The last 60 days can never be cleared.</Explain>
        {some && !p.counting && (
          <FormField label={`Type ${PURGE_CONFIRM_PHRASE} to confirm`} htmlFor="purge-confirm">
            {(control) => <Input {...control} value={p.phrase} autoComplete="off" disabled={p.clearing} onChange={(e) => p.onPhrase(e.target.value)} />}
          </FormField>
        )}
        {p.error && (
          <Alert tone="danger" scrollIntoView>
            {p.error}
          </Alert>
        )}
      </FieldStack>
    </Modal>
  );
}
