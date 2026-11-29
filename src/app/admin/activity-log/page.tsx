"use client";

import { useState, useEffect } from "react";
import { callApi } from "@/lib/callApi";
import { useLoadData } from "@/hooks/useLoadData";
import dynamic from "next/dynamic";
import { Input } from "@ui/components/input";
import { Label } from "@ui/components/label";
import { Select, SelectContent, SelectItem, SelectValue } from "@ui/components/select";
import { TruckIcon, PencilIcon, Trash2Icon, UploadCloudIcon, FileXIcon, ActivityIcon, UserIcon, ClockIcon } from "@ui/icons";
import { useRouter } from "next/navigation";
import { FeedSkeleton } from "@ui/patterns/feedSkeleton";
import { Pagination } from "@ui/components/pagination";
import {
  ActivityLogPurgeResponse,
  ActivityLogResponse,
} from "./activityLog.types";
import { ErrorState } from "@ui/patterns/errorState";
import { EmptyState } from "@ui/patterns/emptyState";
import { PageSkeleton } from "@ui/patterns/pageSkeleton";
import { useAuth } from "@/context/AuthContext";
import { ACTION_STYLES, ACTION_LABELS, FALLBACK_ACTION_STYLE } from "./activityLog.styles";
import {
  DEFAULT_RETENTION_MONTHS,
  PURGE_CONFIRM_PHRASE,
  RETENTION_OPTIONS,
  retentionCutoff,
} from "./activityLog.constants";
import { Text } from "@ui/components/text";
import { AppAdminActivityLogButton1, AppAdminActivityLogButton2, AppAdminActivityLogButton3, AppAdminActivityLogCard1, Box2, Box3, Box4, Box5, Box6, Box7, Box8, Heading2, Paragraph2, Paragraph3, Row, Row2, Row3, Row4, Row5, Row6, Stack, Stack2, Stack3, Stack4, Stack5, StyledActivityIcon, StyledBadge, StyledCardHeader, StyledCardTitle, StyledRefreshCwIcon, StyledSelectTrigger, StyledTrash2Icon, Text2, Text3, Text4, Text5, Text6, Text7, ActionTile, ToneIcon, ActionLabel, StyledAlertTriangleIcon, StyledArrowLeftIcon } from "./page.styled";

// Lazy-loaded: superadmin-only, and opened rarely even by them — it has no
// business in the chunk that has to land before the feed can paint.
const ConfirmModal = dynamic(
  () => import("@ui/patterns/confirmModal").then((m) => m.ConfirmModal),
  { ssr: false },
);

const ACTION_ICONS: Record<string, React.ElementType> = {
  CREATE_VEHICLE: TruckIcon,
  UPDATE_VEHICLE: PencilIcon,
  DELETE_VEHICLE: Trash2Icon,
  UPLOAD_DOCUMENT: UploadCloudIcon,
  DELETE_DOCUMENT: FileXIcon,
};

/**
 * Formats a detail value for display. Handles nested objects.
 */
function formatDetailValue(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "object") return JSON.stringify(value, null, 2);
  return String(value);
}

/**
 * Formats a detail key for display.
 * e.g., "vehicle_number" → "Vehicle Number"
 */
function formatDetailKey(key: string): string {
  return key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * Formats relative time like "2 min ago", "1 hour ago", etc.
 */
function formatRelativeTime(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) return "Just now";
  if (diffMins < 60) return `${diffMins} min ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: diffDays > 365 ? "numeric" : undefined,
  });
}

export default function ActivityLogPage() {
  const router = useRouter();
  const { loading: authLoading, userRole } = useAuth();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const log = useLoadData<ActivityLogResponse>(`/api/activity-log?page=${page}&limit=${pageSize}`);
  const entries = log.data?.data ?? [];
  const total = log.data?.total ?? 0;
  const loading = log.loading;
  // The refresh icon spins while any load is running.
  const refreshing = log.loading;
  const fetchError = log.error
    ? "We couldn\u2019t load the activity log. Please check your connection and try again."
    : null;

  // Purge (superadmin only)
  const isSuperAdmin = userRole === "superadmin";
  const [purgeOpen, setPurgeOpen] = useState(false);
  const [purgeMonths, setPurgeMonths] = useState(DEFAULT_RETENTION_MONTHS);
  // The dry-run count, remembered with the window it was counted for.
  const [preview, setPreview] = useState<{ months: number; count: number | null } | null>(null);
  const [purgeLoading, setPurgeLoading] = useState(false);
  const [purgeError, setPurgeError] = useState<string | null>(null);
  const [confirmPhrase, setConfirmPhrase] = useState("");

  const handleRefresh = () => log.reload();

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
      <AppAdminActivityLogButton1
        data-testid="app-admin-activity-log-button-1"
        variant="ghost"
        onClick={() => router.back()}
      >
        <StyledArrowLeftIcon size={16} />
        Back
      </AppAdminActivityLogButton1>

      <Stack>
        <Box3>
          <Heading2 level={1}>Activity Log</Heading2>
          <Paragraph2>
            Track all actions performed across the system.
          </Paragraph2>
        </Box3>
        <Row>
          <StyledBadge variant="secondary">
            <StyledActivityIcon size={14} />
            {loading ? "..." : `${total} entries`}
          </StyledBadge>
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
            <Text2>Refresh</Text2>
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
        </Row>
      </Stack>

      {/* Activity Feed */}
      <AppAdminActivityLogCard1
        data-testid="app-admin-activity-log-card-1"
      >
        <StyledCardHeader>
          <StyledCardTitle>Recent Activity</StyledCardTitle>
        </StyledCardHeader>
        <Stack2>
          {/* Phones: no inner scroll box — the page itself scrolls, so the
              auto-load trigger below is only reached at the real end. */}
          <Box4>
            {loading && entries.length === 0 ? (
              <FeedSkeleton count={8} />
            ) : fetchError ? (
              <ErrorState
                title="Couldn\u2019t load activity log"
                description={fetchError}
                onRetry={() => log.reload()}
              />
            ) : entries.length === 0 ? (
              <EmptyState
                icon={ActivityIcon}
                title="No Activity Recorded Yet"
                description="Actions will appear here as you use the system. Try adding a vehicle or creating a diesel record."
              />
            ) : (
              <Box5>
                {entries.map((entry) => {
                  // Theme tokens, not slate-50/700: unmapped actions (the loan,
                  // funding and attachment ones) rendered as a white tile with
                  // near-invisible text in dark mode.
                  const style = ACTION_STYLES[entry.action] || FALLBACK_ACTION_STYLE;
                  // "CREATE_LOAN" → "Create loan" when there's no curated label.
                  const label =
                    ACTION_LABELS[entry.action] ||
                    entry.action.charAt(0) + entry.action.slice(1).toLowerCase().replace(/_/g, " ");
                  const Icon = ACTION_ICONS[entry.action] || ActivityIcon;
                  const details = entry.details || {};
                  const vehicleNumber =
                    (details.vehicle_number as string) ||
                    ((details.changes as Record<string, unknown>)
                      ?.vehicle_number as string) ||
                    null;

                  return (
                    <Row2
                      key={entry.id}
                      className="group"
                    >
                      {/* Icon */}
                      <ActionTile $tone={style.bg}>
                        <ToneIcon as={Icon} size={18} $tone={style.icon} />
                      </ActionTile>

                      {/* Content */}
                      <Box6>
                        <Stack3>
                          <ActionLabel $tone={style.text}>
                            {label}
                          </ActionLabel>
                          {vehicleNumber && (
                            <Text3>
                              · {vehicleNumber}
                            </Text3>
                          )}
                        </Stack3>

                        {/* Details */}
                        <Row3>
                          {Object.entries(details)
                            .filter(
                              ([key]) =>
                                key !== "vehicle_number" && key !== "changes",
                            )
                            .map(([key, value]) => (
                              <Row4
                                key={key}
                              >
                                <Text4>
                                  {formatDetailKey(key)}:
                                </Text4>{" "}
                                <Text5>
                                  {formatDetailValue(value)}
                                </Text5>
                              </Row4>
                            ))}
                          {!!details.changes &&
                            typeof details.changes === "object" &&
                            Object.entries(
                              details.changes as Record<string, unknown>,
                            )
                              .filter(([key]) => key !== "updated_by")
                              .slice(0, 4)
                              .map(([key, value]) => (
                                <Row4
                                  key={key}
                                >
                                  <Text4>
                                    {formatDetailKey(key)}:
                                  </Text4>{" "}
                                  <Text5>
                                    {formatDetailValue(value)}
                                  </Text5>
                                </Row4>
                              ))}
                        </Row3>

                        {/* User + Time */}
                        <Row5>
                          <Row6>
                            <UserIcon size={12} />
                            {entry.user_display_name || entry.user_email || "System"}
                          </Row6>
                          <Row6>
                            <ClockIcon size={12} />
                            {formatRelativeTime(entry.created_at)}
                          </Row6>
                        </Row5>
                      </Box6>
                    </Row2>
                  );
                })}
              </Box5>
            )}
          </Box4>

          {/* Pagination */}
          {total > 0 && (
            <Box7>
              <Pagination
                page={page}
                totalCount={total}
                pageSize={pageSize}
                loading={loading}
                autoLoad
                pageSizeOptions={[10, 20, 50, 100]}
                onPageChange={(p) => setPage(p)}
                onPageSizeChange={(newSize) => {
                  setPageSize(newSize);
                  setPage(1); // Reset to page 1
                }}
              />
            </Box7>
          )}
        </Stack2>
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
            <Stack5>
              <Label htmlFor="purge-window">Delete entries</Label>
              <Select
                data-testid="app-admin-activity-log-select-1"
                value={String(purgeMonths)}
                onValueChange={(v) => setPurgeMonths(Number(v))}
              >
                <StyledSelectTrigger id="purge-window">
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
              <Paragraph3>
                Nothing from the last 60 days can be deleted.
              </Paragraph3>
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
              <Stack5>
                <Label htmlFor="purge-confirm">
                  Type {PURGE_CONFIRM_PHRASE} to confirm
                </Label>
                <Input
                  id="purge-confirm"
                  value={confirmPhrase}
                  autoComplete="off"
                  disabled={purgeLoading}
                  onChange={(e) => setConfirmPhrase(e.target.value)}
                  placeholder={PURGE_CONFIRM_PHRASE}
                />
              </Stack5>
            )}
          </Stack4>
        </ConfirmModal>
      )}
    </Box2>
  );
}
