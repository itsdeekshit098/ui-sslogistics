"use client";

import { PhoneSearch as CollapsibleSearch } from "@ui/mobile/phoneSearch";
import { FilterChips } from "@ui/mobile/filterChips";
import { Button } from "@ui/components/button";
import { FilterButton } from "@ui/patterns/filterButton";
import { FilterDrawer } from "@ui/patterns/filterDrawer";
import { FormField } from "@ui/components/formField";
import { DatePicker } from "@ui/components/datePicker";
import { Fragment, useState, useEffect } from "react";
import { Accordion } from "@ui/components/accordion";
import { actionArea, actionLabel, actionTone, dayHeading, detailRows, entrySubject, groupByDay, timeOfDay, type ActionArea } from "./activityLog.utils";
import { todayInIndia } from "@/lib/dateOnly";
import { callApi } from "@/lib/callApi";
import { useSavedToast } from "@/hooks/useSavedToast";
import { useLoadData } from "@/hooks/useLoadData";
import { lazyModal } from "@/lib/lazyModal";
import { Input } from "@ui/components/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@ui/components/select";
import { Menu } from "@ui/components/menu";
import { PhoneBarButton } from "@ui/components/floatingActionButton";
import { MoreHorizontalIcon, RefreshCwIcon, SearchIcon, SlidersHorizontalIcon } from "@ui/icons";
import { ActivityIcon, Building2Icon, CalendarIcon, FileTextIcon, FuelIcon, HandCoinsIcon, LandmarkIcon, PackageIcon, RouteIcon, SettingsIcon, ShieldIcon, SlidersIcon, Trash2Icon, TruckIcon, UserCogIcon, UserIcon, UsersIcon, WalletIcon, WrenchIcon } from "@ui/icons";
import { Skeleton } from "@ui/components/skeleton";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { Pagination } from "@ui/components/pagination";
import {
  ActivityLogPurgeResponse,
  ActivityLogResponse,
} from "./activityLog.types";
import { ErrorState } from "@ui/patterns/errorState";
import { EmptyState } from "@ui/patterns/emptyState";
import { PageSkeleton } from "@ui/patterns/pageSkeleton";
import { useAuth } from "@/context/AuthContext";
import { TONE_STYLES } from "./activityLog.styles";
import {
  DEFAULT_RETENTION_MONTHS,
  PURGE_CONFIRM_PHRASE,
  RETENTION_OPTIONS,
  retentionCutoff,
} from "./activityLog.constants";
import { Text } from "@ui/components/text";
import { PhoneSearch } from "./page.styled";
import { AppAdminActivityLogButton2, AppAdminActivityLogButton3, AppAdminActivityLogCard1, Box2, Box3, Box8, Heading2, Paragraph2, Row, Stack, Stack4, Stack5, StyledActivityIcon, StyledBadge, StyledRefreshCwIcon, StyledSelectTrigger, StyledTrash2Icon, Text2, Text6, Text7, ActionTile, ToneIcon, ActionLabel, StyledAlertTriangleIcon, EntryItem, EntryTitle, Subject, EntryTime, NoDetails, DetailList, DetailTerm, DetailValue, SkeletonHeading, SkeletonRow, SkeletonLines, DayGroup, DayHeading, PagingBar, LogFrame } from "./page.styled";

// Lazy-loaded: superadmin-only, and opened rarely even by them — it has no
// business in the chunk that has to land before the feed can paint.
const ConfirmModal = lazyModal(() => import("@ui/patterns/confirmModal").then((m) => m.ConfirmModal));

const AREA_ICONS: Record<ActionArea, React.ElementType> = {
  vehicle: TruckIcon,
  document: FileTextIcon,
  diesel: FuelIcon,
  repair: WrenchIcon,
  technician: UserCogIcon,
  driver: UserIcon,
  attendance: CalendarIcon,
  salary: WalletIcon,
  loan: LandmarkIcon,
  funding: HandCoinsIcon,
  client: Building2Icon,
  people: UsersIcon,
  bank: LandmarkIcon,
  trip: RouteIcon,
  vendor: PackageIcon,
  lookup: SlidersIcon,
  account: ShieldIcon,
  settings: SettingsIcon,
  log: Trash2Icon,
  other: ActivityIcon,
};

/** Stands in for a page of entries while it loads: the same frame, a day heading and rows. */
function LogSkeleton({ rows }: { rows: number }) {
  return (
    <LogFrame aria-busy="true" aria-label="Loading entries" data-testid="activity-log-skeleton">
      <SkeletonHeading>
        <Skeleton width="4rem" height="12px" />
      </SkeletonHeading>
      {Array.from({ length: rows }, (_, i) => (
        <SkeletonRow key={i}>
          <Skeleton width="2rem" height="2rem" borderRadius="0.5rem" />
          <SkeletonLines>
            <Skeleton width={["45%", "35%", "55%", "40%"][i % 4]} height="14px" />
            <Skeleton width="20%" height="12px" />
          </SkeletonLines>
          <Skeleton width="3.5rem" height="12px" />
        </SkeletonRow>
      ))}
    </LogFrame>
  );
}

const NO_FILTERS = { person: "", kind: "", from: "", to: "" };

export default function ActivityLogPage() {
  const today = todayInIndia();
  const { loading: authLoading, userRole } = useAuth();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [filters, setFilters] = useState(NO_FILTERS);
  const [draft, setDraft] = useState(NO_FILTERS);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filterQuery = new URLSearchParams(
    Object.entries(filters).filter(([, value]) => value) as [string, string][],
  ).toString();
  const activeFilters = Object.values(filters).filter(Boolean).length;
  const log = useLoadData<ActivityLogResponse>(
    `/api/activity-log?page=${page}&limit=${pageSize}${filterQuery ? `&${filterQuery}` : ""}`,
  );
  const entries = log.data?.data ?? [];
  const total = log.data?.total ?? 0;
  const loading = log.loading;
  const isMobile = useIsMobile();
  // Is what's on screen the page asked for? If not, a new page is on its way.
  const showsRequestedPage = log.data?.page === page && log.data?.limit === pageSize;
  // Desktop: another page was picked, so the rows on screen are the wrong ones;
  // show the skeleton. Phones grow the list instead ("Loading…" at the end),
  // so the rows already loaded stay.
  const changingPage = loading && !showsRequestedPage && !isMobile;
  // Same page loading again (Refresh): keep the rows, dimmed, and say so.
  const refreshing = loading && showsRequestedPage;
  const fetchError = log.error
    ? "We couldn\u2019t load the activity log. Please check your connection and try again."
    : null;

  // Purge (superadmin only)
  const isSuperAdmin = userRole === "superadmin";
  const [purgeOpen, setPurgeOpen] = useState(false);
  const [purgeMonths, setPurgeMonths] = useState(DEFAULT_RETENTION_MONTHS);
  // The dry-run count, remembered with the window it was counted for.
  const [preview, setPreview] = useState<{ months: number; count: number | null } | null>(null);
  const saved = useSavedToast();
  const [purgeLoading, setPurgeLoading] = useState(false);
  const [purgeError, setPurgeError] = useState<string | null>(null);
  const [confirmPhrase, setConfirmPhrase] = useState("");

  const handleRefresh = () => log.reload();

  // Phone: the person filter is a search box above the feed, sent once typing pauses.
  const [personSearch, setPersonSearch] = useState("");
  useEffect(() => {
    if (personSearch.trim() === filters.person) return;
    const timer = setTimeout(() => {
      setFilters((f) => ({ ...f, person: personSearch.trim() }));
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [personSearch, filters.person]);

  const openPurge = () => {
    setConfirmPhrase("");
    setPurgeError(null);
    setPurgeMonths(DEFAULT_RETENTION_MONTHS);
    setPreview(null); // count again: entries may have changed since
    setPurgeOpen(true);
  };

  const closePurge = () => {
    if (purgeLoading) return;
    setPurgeOpen(false);
  };

  // Dry run: shows exactly how many entries the chosen window would remove
  // before anything is deleted. Re-runs whenever the window changes.
  useEffect(() => {
    if (!purgeOpen) return;
    let cancelled = false;
    const before = retentionCutoff(purgeMonths).toISOString();
    void callApi<ActivityLogPurgeResponse>(`/api/activity-log?before=${encodeURIComponent(before)}&dryRun=true`, {
      method: "DELETE",
    }).then((result) => {
      if (cancelled) return;
      setPreview({ months: purgeMonths, count: result.ok ? (result.data?.count ?? 0) : null });
      if (!result.ok) {
        setPurgeError("We couldn’t check how many entries would be removed. Please try again.");
      }
    });
    return () => {
      cancelled = true;
    };
  }, [purgeOpen, purgeMonths]);

  // Loading until the count for the window now chosen has arrived.
  const previewLoading = purgeOpen && preview?.months !== purgeMonths;
  const purgePreview = preview?.months === purgeMonths ? preview.count : null;

  const handlePurge = async () => {
    setPurgeLoading(true);
    setPurgeError(null);
    const before = retentionCutoff(purgeMonths).toISOString();
    const result = await callApi(`/api/activity-log?before=${encodeURIComponent(before)}`, {
      method: "DELETE",
      fallbackError: "Failed to clear entries",
    });
    setPurgeLoading(false);
    if (!result.ok) {
      setPurgeError(
        result.status === null ? "We couldn’t clear the entries. Please try again." : result.error,
      );
      return;
    }
    saved("Old entries cleared");
    setPurgeOpen(false);
    setConfirmPhrase("");
    setPreview(null);
    // Back to page 1 — the page the user was on may no longer exist.
    setPage(1);
    log.reload();
  };

  if (authLoading) return <PageSkeleton variant="admin" />;

  return (
    <Box2>
      <Stack>
        <Box3>
          <Heading2 level={1}>Activity Log</Heading2>
          <Paragraph2>
            Track all actions performed across the system.
          </Paragraph2>
        </Box3>
        {isMobile ? (
          <Row>
            <CollapsibleSearch label="Search people" active={personSearch !== ""} onCancel={() => setPersonSearch("")}>
            <PhoneSearch
              placeholder="Search person"
              aria-label="Search person"
              maxLength={100}
              value={personSearch}
              onChange={(e) => setPersonSearch(e.target.value)}
              icon={<SearchIcon size={16} />}
              clearable
              clearLabel="Clear search"
              onClear={() => setPersonSearch("")}
            />
            </CollapsibleSearch>
            <PhoneBarButton
              testId="activity-log-filters-btn"
              label={activeFilters > 0 ? `Filters, ${activeFilters} on` : "Filters"}
              icon={<SlidersHorizontalIcon size={22} />}
              count={activeFilters}
              onClick={() => {
                setDraft(filters);
                setFiltersOpen(true);
              }}
            />
            <Menu
              label="Activity log actions"
              items={[
                { key: "refresh", label: "Refresh", icon: <RefreshCwIcon size={18} />, onSelect: handleRefresh },
                ...(isSuperAdmin
                  ? [{ key: "purge", label: "Clear old logs", icon: <Trash2Icon size={18} />, onSelect: openPurge, tone: "danger" as const }]
                  : []),
              ]}
              trigger={(props) => <PhoneBarButton {...props} label="More actions" icon={<MoreHorizontalIcon size={22} />} />}
            />
          </Row>
        ) : null}
        {isMobile && (
          <FilterChips
            label="What happened"
            testIdPrefix="activity-kind"
            value={filters.kind || "all"}
            onChange={(key) => {
              setFilters((f) => ({ ...f, kind: key === "all" ? "" : key }));
              setPage(1);
            }}
            items={[
              { key: "all", label: "All" },
              { key: "create", label: "Added" },
              { key: "update", label: "Changed" },
              { key: "delete", label: "Deleted or reversed" },
            ]}
          />
        )}
        {isMobile ? null : <Row>
          <StyledBadge variant="secondary">
            <StyledActivityIcon size={14} />
            {loading ? "..." : `${total} entries`}
          </StyledBadge>
          <FilterButton
            data-testid="activity-log-filters-btn"
            count={activeFilters}
            showLabel="desktop"
            onClick={() => {
              setDraft(filters);
              setFiltersOpen(true);
            }}
          />
          <AppAdminActivityLogButton2
            data-testid="app-admin-activity-log-button-2"
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={refreshing}
            aria-label="Refresh"
          >
            <StyledRefreshCwIcon
              size={16}
              $refreshing={Boolean(refreshing)}
            />
            <Text2>{refreshing ? "Refreshing…" : "Refresh"}</Text2>
          </AppAdminActivityLogButton2>
          {isSuperAdmin && (
            <AppAdminActivityLogButton3
              data-testid="app-admin-activity-log-button-3"
              variant="outline"
              size="sm"
              onClick={openPurge}
              aria-label="Clear Old Logs"
            >
              <StyledTrash2Icon size={16} />
              <Text2>Clear Old Logs</Text2>
            </AppAdminActivityLogButton3>
          )}
        </Row>}
      </Stack>

      <FilterDrawer
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        onApply={() => {
          setFilters(draft);
          setPage(1);
          setFiltersOpen(false);
        }}
        onClear={() => {
          setDraft(NO_FILTERS);
          setPersonSearch("");
          setFilters(NO_FILTERS);
          setPage(1);
          setFiltersOpen(false);
        }}
      >
        {/* On a phone "Clear all" is at the sheet's foot. */}
        {!isMobile && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setDraft(NO_FILTERS);
              setPersonSearch("");
            }}
          >
            Clear all
          </Button>
        )}
        <FormField label="Person" htmlFor="log-person">
          <Input
            id="log-person"
            placeholder="Name or email"
            maxLength={100}
            value={draft.person}
            onChange={(e) => setDraft({ ...draft, person: e.target.value })}
          />
        </FormField>
        <FormField label="What happened" htmlFor="log-kind">
          <Select value={draft.kind || "all"} onValueChange={(v) => setDraft({ ...draft, kind: v === "all" ? "" : v })}>
            <SelectTrigger id="log-kind">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Everything</SelectItem>
              <SelectItem value="create">Added</SelectItem>
              <SelectItem value="update">Changed</SelectItem>
              <SelectItem value="delete">Deleted or reversed</SelectItem>
            </SelectContent>
          </Select>
        </FormField>
        <FormField label="From">
          {(control) => (
            <DatePicker
              {...control}
              clearable
              today={today}
              max={draft.to || today}
              value={draft.from || null}
              onValueChange={(v) => setDraft({ ...draft, from: v ?? "" })}
            />
          )}
        </FormField>
        <FormField label="To">
          {(control) => (
            <DatePicker
              {...control}
              clearable
              today={today}
              min={draft.from || undefined}
              max={today}
              value={draft.to || null}
              onValueChange={(v) => setDraft({ ...draft, to: v ?? "" })}
            />
          )}
        </FormField>
      </FilterDrawer>

      {/* Activity Feed */}
      <AppAdminActivityLogCard1
        data-testid="app-admin-activity-log-card-1"
      >
        {(loading && !log.data) || changingPage ? (
          <LogSkeleton rows={Math.min(pageSize, 10)} />
        ) : fetchError ? (
          <ErrorState
            title="Couldn\u2019t load activity log"
            description={fetchError}
            onRetry={() => log.reload()}
          />
        ) : entries.length === 0 ? (
          <EmptyState
            icon={ActivityIcon}
            title={activeFilters ? "Nothing matches" : "No activity yet"}
            description={
              activeFilters
                ? "No entry fits these filters."
                : "Changes made anywhere in the system will be listed here."
            }
            actionLabel={activeFilters ? "Clear filters" : undefined}
            onAction={
              activeFilters
                ? () => {
                    setFilters(NO_FILTERS);
                    setPage(1);
                  }
                : undefined
            }
          />
        ) : (
          <LogFrame $busy={refreshing} aria-busy={refreshing}>
          {groupByDay(entries).map((group) => (
            <DayGroup key={group.day}>
              <DayHeading level={2}>{dayHeading(group.day, today)}</DayHeading>
              <Accordion>
                {group.entries.map((entry) => {
                  const style = TONE_STYLES[actionTone(entry.action)];
                  const Icon = AREA_ICONS[actionArea(entry.action, entry.table_name)];
                  const details = entry.details || {};
                  const subject = entrySubject(details, entry.record_id, entry.subject_name);
                  const rows = detailRows(details);

                  return (
                    <EntryItem
                      key={entry.id}
                      data-testid={`activity-log-entry-${entry.id}`}
                      icon={
                        <ActionTile $tone={style.bg}>
                          <ToneIcon as={Icon} size={16} $tone={style.icon} />
                        </ActionTile>
                      }
                      title={
                        <EntryTitle>
                          <ActionLabel $tone={style.text}>{actionLabel(entry.action)}</ActionLabel>
                          {subject && <Subject>{subject}</Subject>}
                        </EntryTitle>
                      }
                      description={entry.user_display_name || entry.user_email || "System"}
                      trailing={
                        <EntryTime
                          title={new Date(entry.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}
                        >
                          {timeOfDay(entry.created_at)}
                        </EntryTime>
                      }
                    >
                      {rows.length === 0 ? (
                        <NoDetails>No other details were recorded.</NoDetails>
                      ) : (
                        <DetailList>
                          {rows.map((row) => (
                            <Fragment key={row.key}>
                              <DetailTerm>{row.label}</DetailTerm>
                              <DetailValue>{row.value}</DetailValue>
                            </Fragment>
                          ))}
                        </DetailList>
                      )}
                    </EntryItem>
                  );
                })}
              </Accordion>
            </DayGroup>
          ))}
          </LogFrame>
        )}

        {total > 0 && (
          <PagingBar>
            <Pagination
              page={page}
              totalCount={total}
              pageSize={pageSize}
              loading={loading}
              autoLoad
              pageSizeOptions={[10, 20, 50, 100]}
              onPageChange={(p) => {
                setPage(p);
                // The new page starts at the top of the list, not where the pager was.
                if (!isMobile) {
                  document
                    .querySelector('[data-testid="app-admin-activity-log-card-1"]')
                    ?.scrollIntoView({ block: "start", behavior: "smooth" });
                }
              }}
              onPageSizeChange={(newSize) => {
                setPageSize(newSize);
                setPage(1);
              }}
            />
          </PagingBar>
        )}
      </AppAdminActivityLogCard1>

      {isSuperAdmin && purgeOpen && (
        <ConfirmModal
          isOpen={purgeOpen}
          onClose={closePurge}
          onConfirm={handlePurge}
          title="Clear Old Activity Log"
          description="Deleted entries cannot be recovered. Records themselves are untouched — only the log of who changed what is removed."
          confirmText={
            purgePreview !== null && purgePreview > 0
              ? `Delete ${purgePreview} ${purgePreview === 1 ? "Entry" : "Entries"}`
              : "Delete Entries"
          }
          isLoading={purgeLoading}
          confirmDisabled={
            previewLoading ||
            purgePreview === null ||
            purgePreview === 0 ||
            confirmPhrase !== PURGE_CONFIRM_PHRASE
          }
          error={purgeError}
          icon={<StyledAlertTriangleIcon size={24} />}
        >
          <Stack4>
            <Stack5 label="Delete entries" htmlFor="purge-window" hint="Nothing from the last 60 days can be deleted.">
              {(control) => (
                <Select
                  data-testid="app-admin-activity-log-select-1"
                  value={String(purgeMonths)}
                  onValueChange={(v) => setPurgeMonths(Number(v))}
                >
                  <StyledSelectTrigger {...control}>
                    <SelectValue />
                  </StyledSelectTrigger>
                  <SelectContent>
                    {RETENTION_OPTIONS.map((opt) => (
                      <SelectItem key={opt.months} value={String(opt.months)}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </Stack5>

            <Box8>
              {previewLoading ? (
                <Text6>Checking…</Text6>
              ) : purgePreview === null ? (
                <Text6>—</Text6>
              ) : purgePreview === 0 ? (
                <Text6>
                  No entries are older than this. Nothing to delete.
                </Text6>
              ) : (
                <Text>
                  <Text7>
                    {purgePreview}
                  </Text7>{" "}
                  of {total} entries will be permanently deleted, leaving{" "}
                  {total - purgePreview}.
                </Text>
              )}
            </Box8>

            {purgePreview !== null && purgePreview > 0 && (
              <Stack5 label={<>Type {PURGE_CONFIRM_PHRASE} to confirm</>} htmlFor="purge-confirm">
                {(control) => (
                  <Input {...control}
                    value={confirmPhrase}
                    autoComplete="off"
                    disabled={purgeLoading}
                    onChange={(e) => setConfirmPhrase(e.target.value)}
                    placeholder={PURGE_CONFIRM_PHRASE}
                  />
                )}
              </Stack5>
            )}
          </Stack4>
        </ConfirmModal>
      )}
    </Box2>
  );
}
