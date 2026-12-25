"use client";

import { deleteWords } from "@/lib/confirmWords";
import { driverPlaceLine } from "./driverPhoneRow.utils";
import { PhoneSearch } from "@ui/mobile/phoneSearch";
import { useSearchParams } from "next/navigation";
import { driversList } from "@/store/lists";
import { useAppDispatch } from "@/store/hooks";
import { TruncatedText } from "@ui/components/truncatedText";
import { useOptionalToast } from "@ui/components/toast";
import React, { useState, useEffect } from "react";
import { useLoadData } from "@/hooks/useLoadData";
import { useChangeData } from "@/hooks/useChangeData";
import { useSavedToast } from "@/hooks/useSavedToast";
import { SearchIcon, PencilIcon, SettingsIcon, SmartphoneIcon, Trash2Icon } from "@ui/icons";
import { useAuth } from "@/context/AuthContext";
import { canEdit as canEditRole, isAdmin as isAdminRole } from "@/lib/routePermissions";
import { lazyModal } from "@/lib/lazyModal";
import { todayInIndia } from "@/lib/dateOnly";
import type { Driver } from "./driversPage.types";
import type { AttendanceDay } from "@/components/attendancePage/attendancePage.types";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { DriverPhoneRow } from "./driverPhoneRow";
import { PageHeader } from "@ui/patterns/pageHeader";
import { Badge } from "@ui/components/badge";
import { PageSkeleton } from "@ui/patterns/pageSkeleton";
import { ErrorState } from "@ui/patterns/errorState";
import { EmptyState } from "@ui/patterns/emptyState";
import { Pagination } from "@ui/components/pagination";
import { ListTable } from "@ui/patterns/enterpriseTable";
import { Box2, Box3, Box4, Box5, Box6, Box7, DriversSearchInput, StyledCheckCircleIcon, StyledXCircleIcon, Text2 } from "./driversPage.styled";

// Lazy-loaded: only needed once a user opens one of these modals, so they
// shouldn't bloat the initial page chunk that has to load before anything
// (including the skeleton) can paint.
const AddDriverModal = lazyModal(() => import("@/components/addDriverModal").then((m) => m.AddDriverModal));
const ShiftCountModal = lazyModal(
  () => import("@/components/attendancePage/shiftCountModal").then((m) => m.ShiftCountModal),
  ({ driver }) => driver != null,
);
const AppLoginModal = lazyModal(
  () => import("@/components/appLoginModal").then((m) => m.AppLoginModal),
  ({ driver }) => driver != null,
);
const ConfirmModal = lazyModal(() => import("@ui/patterns/confirmModal").then((m) => m.ConfirmModal));

const DEFAULT_PAGE_SIZE = 10;

export function DriversPage() {
  const { toast } = useOptionalToast();
  const saved = useSavedToast();
  const { userRole, loading: authLoading } = useAuth();
  const dispatch = useAppDispatch();
  const canEdit = canEditRole(userRole);
  // Edit/delete/status-toggle are admin-tier only (staff can add but not modify existing records).
  const canManage = isAdminRole(userRole);

  // The phone Search screen opens a list with ?search=… already typed.
  const initialSearch = useSearchParams()?.get("search") ?? "";
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  // What the list is showing: changing any of these loads it again.
  const [query, setQuery] = useState({ search: initialSearch, page: 1, pageSize: DEFAULT_PAGE_SIZE });
  const { search: debouncedSearch, page, pageSize } = query;

  const params = new URLSearchParams({
    include_inactive: "true",
    page: String(page),
    pageSize: String(pageSize),
  });
  if (debouncedSearch) params.set("search", debouncedSearch);

  const list = useLoadData<{ data: Driver[]; total: number }>(
    authLoading ? null : `/api/drivers?${params}`,
    { fallbackError: "Failed to fetch drivers" },
  );
  const drivers = list.data?.data ?? [];
  const total = list.data?.total ?? 0;
  const fetching = authLoading || list.loading;
  const { error, reload } = list;

  // On a phone each row shows today's shifts, from the same roll call the
  // Attendance page reads (its "today" is the server's, in IST).
  const isMobile = useIsMobile();
  const day = useLoadData<AttendanceDay>(authLoading || !isMobile ? null : "/api/driver-attendance");
  const marks = new Map((day.data?.drivers ?? []).map((d) => [d.driver_id, d]));

  const [showModal, setShowModal] = useState(false);
  const [driverToEdit, setDriverToEdit] = useState<Driver | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<Driver | null>(null);
  // Phones: the driver whose "Shifts a day" sheet is open.
  const [shiftDriver, setShiftDriver] = useState<{ driver_id: number; name: string; shift_count: 1 | 2 | 3 } | null>(null);
  const [loginDriver, setLoginDriver] = useState<Driver | null>(null);
  const remove = useChangeData();
  const toggle = useChangeData();

  // Debounce search
  useEffect(() => {
    if (searchQuery === debouncedSearch) return;
    const timer = setTimeout(() => {
      setQuery((q) => ({ ...q, search: searchQuery, page: 1 }));
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, debouncedSearch]);

  const clearSearch = () => {
    setSearchQuery("");
    setQuery((q) => ({ ...q, search: "", page: 1 }));
  };

  const handlePageChange = (p: number) => setQuery((q) => ({ ...q, page: p }));
  const handlePageSizeChange = (size: number) => setQuery((q) => ({ ...q, page: 1, pageSize: size }));

  const handleSuccess = () => reload();

  const handleEdit = (driver: Driver) => {
    setDriverToEdit(driver);
    setShowModal(true);
  };

  const handleAddNew = () => {
    setDriverToEdit(null);
    setShowModal(true);
  };

  const toggleStatus = async (driver: Driver) => {
    const result = await toggle.send("/api/drivers", {
      method: "PUT",
      body: { id: driver.id, is_active: !driver.is_active },
    });
    if (!result.ok) {
      toast({ title: result.error, tone: "danger" });
      return;
    }
    saved(driver.is_active ? "Marked not active" : "Marked active");
    // Driver pickers elsewhere load the list again.
    dispatch(driversList.clear());
    reload();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const result = await remove.send(`/api/drivers?id=${deleteTarget.id}`, {
      method: "DELETE",
      fallbackError: "Failed to delete",
    });
    if (!result.ok) return;
    toast({ title: "Driver deleted", tone: "success" });
    dispatch(driversList.clear());
    reload();
    setDeleteTarget(null);
  };

  if (authLoading) return <PageSkeleton variant="admin" />;
  if (error && drivers.length === 0)
    return <ErrorState title="Error" description={error} onRetry={reload} />;

  return (
    <Box2>
      <PageHeader
        title="Drivers"
        description="Manage your fleet drivers and their details"
        primaryAction={
          canEdit
            ? { label: "Add Driver", phoneLabel: "Add", testId: "drivers-add-btn", onClick: handleAddNew }
            : undefined
        }
      />

      <Box3 className="ss-panel">
        {/* Search */}
        <PhoneSearch label="Search drivers" active={searchQuery !== ""} onCancel={clearSearch}>
          <Box4>
            <Box5>
              <DriversSearchInput
                data-testid="drivers-search-input"
                placeholder={isMobile ? "Search name or licence" : "Search by name, phone, place or DL..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                icon={<SearchIcon size={16} />}
                clearable
                clearLabel="Clear search"
                onClear={clearSearch}
              />
            </Box5>
          </Box4>
        </PhoneSearch>

        {/* Content */}
        <Box6>
          {error ? (
            <ErrorState
              title="Couldn't load drivers"
              description={error}
              onRetry={reload}
            />
          ) : !fetching && drivers.length === 0 ? (
            <EmptyState
              title="No drivers found"
              description={
                debouncedSearch
                  ? "Try adjusting your search query."
                  : "Get started by adding your first driver."
              }
              actionLabel={debouncedSearch ? "Clear Search" : "Add Driver"}
              onAction={
                debouncedSearch
                  ? clearSearch
                  : handleAddNew
              }
              icon={SearchIcon}
            />
          ) : (
            <>
              {/* Table — ListTable renders it as cards below md */}
              <ListTable<Driver> caption="Drivers"
                columns={[
                  {
                    key: "name",
                    header: "Name",
                    cell: (row) => (
                      <Text2><TruncatedText text={row.name} maxWidth="14rem" /></Text2>
                    ),
                  },
                  {
                    key: "phone",
                    header: "Phone",
                    cell: (row) => row.phone || "—",
                  },
                  {
                    key: "place",
                    header: "Place",
                    cell: (row) => <TruncatedText text={row.place || "—"} maxWidth="14rem" />,
                  },
                  {
                    key: "dl_number",
                    header: "DL Number",
                    cell: (row) => <TruncatedText text={row.dl_number || "—"} maxWidth="14rem" />,
                  },
                  {
                    key: "status",
                    header: "Status",
                    mobile: "trailing",
                    cell: (row) => (
                      <Badge variant={row.is_active ? "success-subtle" : "secondary"}>
                        {row.is_active ? "Active" : "Inactive"}
                      </Badge>
                    ),
                  },
                ]}
                data={drivers}
                rowKey={(row) => row.id.toString()}
                loading={fetching}
                emptyNode={
                  <EmptyState
                    title="No drivers found"
                    description={
                      debouncedSearch
                        ? "Try adjusting your search query."
                        : "Get started by adding your first driver."
                    }
                    actionLabel={
                      debouncedSearch ? "Clear Search" : "Add Driver"
                    }
                    onAction={
                      debouncedSearch
                        ? clearSearch
                        : handleAddNew
                    }
                    icon={SearchIcon}
                  />
                }
                showActions={canManage}
                rowActions={[
                  {
                    key: "toggle",
                    label: (row) =>
                      row.is_active ? "Deactivate driver" : "Activate driver",
                    icon: (row) =>
                      row.is_active ? (
                        <StyledXCircleIcon size={14} />
                      ) : (
                        <StyledCheckCircleIcon
                          size={14}
                        />
                      ),
                    description: (row) =>
                      row.is_active ? "Hides from attendance; keeps history" : "Shows in attendance and pickers again",
                    tone: "orange",
                    onClick: (row) => toggleStatus(row),
                    hidden: () => !canManage,
                    testId: (row) => `drivers-toggle-status-btn-${row.id}`,
                  },
                  {
                    key: "edit",
                    label: "Edit driver",
                    icon: <PencilIcon size={14} />,
                    description: "Name, phone, licence, photo",
                    onClick: (row) => handleEdit(row),
                    hidden: () => !canManage,
                    testId: (row) => `drivers-edit-btn-${row.id}`,
                  },
                  {
                    key: "shifts",
                    label: "Shifts a day",
                    icon: <SettingsIcon size={14} />,
                    tone: "teal",
                    mobileOnly: true,
                    description: (row) => {
                      const count = marks.get(row.id)?.shift_count;
                      return count ? `Now ${count} · ${["A", "B", "C"].slice(0, count).join(", ")}` : null;
                    },
                    onClick: (row) => {
                      const mark = marks.get(row.id);
                      if (mark) setShiftDriver({ driver_id: row.id, name: row.name, shift_count: mark.shift_count });
                    },
                    // Only drivers on today's roll call, paid by the month, have shifts to set.
                    hidden: (row) => !canManage || marks.get(row.id)?.pay_type !== "MONTHLY",
                    testId: (row) => `drivers-shifts-btn-${row.id}`,
                  },
                  {
                    key: "login",
                    label: "App login",
                    icon: <SmartphoneIcon size={14} />,
                    tone: "primary",
                    description: (row) => (row.has_login ? "Set up" : "Not set up"),
                    onClick: (row) => setLoginDriver(row),
                    hidden: () => !canManage,
                    testId: (row) => `drivers-login-btn-${row.id}`,
                  },
                  {
                    key: "delete",
                    label: "Delete driver",
                    icon: <Trash2Icon size={14} />,
                    variant: "danger",
                    description: "Only a driver with no records",
                    onClick: (row) => setDeleteTarget(row),
                    hidden: () => !canManage,
                    testId: (row) => `drivers-delete-btn-${row.id}`,
                  },
                ]}
                mobileCard={(row) => <DriverPhoneRow driver={row} mark={marks.get(row.id)} />}
              />
            </>
          )}

          {total > 0 && (
            <Box7>
              <Pagination
                page={page}
                totalCount={total}
                pageSize={pageSize}
                loading={fetching}
                onPageChange={handlePageChange}
                onPageSizeChange={handlePageSizeChange}
              />
            </Box7>
          )}
        </Box6>
      </Box3>

      <AddDriverModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSuccess={handleSuccess}
        driverToEdit={driverToEdit}
        mode="standalone"
      />

      <ShiftCountModal
        driver={shiftDriver}
        month={(day.data?.date ?? todayInIndia()).slice(0, 7)}
        onClose={() => setShiftDriver(null)}
        onSaved={() => day.reload()}
      />
      <AppLoginModal driver={loginDriver} onClose={() => setLoginDriver(null)} onChanged={reload} />
      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => {
          setDeleteTarget(null);
          remove.clearError();
        }}
        onConfirm={handleDelete}
        title="Delete Driver"
        description={`Are you sure you want to delete ${deleteTarget?.name}? This action cannot be undone.`}
        confirmText="Delete"
        isLoading={remove.loading}
        error={remove.error}
        phone={
          deleteTarget && {
            ...deleteWords("driver", {
              name: deleteTarget.name,
              lines: [driverPlaceLine(deleteTarget)],
              text: "Only possible while they have no trips, attendance, pay or app login. Otherwise mark them not active.",
            }),
            initials: deleteTarget.name,
            tone: deleteTarget.is_active ? "success" : "neutral",
          }
        }
      />
    </Box2>
  );
}
