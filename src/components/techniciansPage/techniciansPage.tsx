"use client";

import { deleteWords } from "@/lib/confirmWords";
import { PhoneSearch } from "@ui/mobile/phoneSearch";
import { specializationsList, techniciansList } from "@/store/lists";
import { useStoredList } from "@/hooks/useStoredList";
import { useAppDispatch } from "@/store/hooks";
import { TruncatedText } from "@ui/components/truncatedText";
import { useOptionalToast } from "@ui/components/toast";
import { css } from "styled-components";
import React, { useState, useEffect } from "react";
import { useLoadData } from "@/hooks/useLoadData";
import { useChangeData } from "@/hooks/useChangeData";
import { useSavedToast } from "@/hooks/useSavedToast";
import { SearchIcon, PencilIcon, Trash2Icon } from "@ui/icons";
import { useIsMobile } from "@ui/hooks/useIsMobile";

import { ListRow } from "@ui/mobile/listRow";
import { telHref } from "@/lib/format";
import { specialtiesLine } from "./techniciansPage.utils";
import { useAuth } from "@/context/AuthContext";
import { canEdit as canEditRole, isAdmin as isAdminRole } from "@/lib/routePermissions";
import { TechniciansDesktop } from "./techniciansDesktop";
import { lazyModal } from "@/lib/lazyModal";
import type { Technician } from "./techniciansPage.types";
import { PageHeader } from "@ui/patterns/pageHeader";
import { Badge } from "@ui/components/badge";
import { PageSkeleton } from "@ui/patterns/pageSkeleton";
import { ErrorState } from "@ui/patterns/errorState";
import { EmptyState } from "@ui/patterns/emptyState";
import { Pagination } from "@ui/components/pagination";
import { ListTable } from "@ui/patterns/enterpriseTable";
import type { ColumnDef, RowAction } from "@ui/patterns/dataTable";
import { Box2, Box3, Box4, Box5, Box6, Box7, Row, Row2, StyledCheckCircleIcon, StyledXCircleIcon, TechniciansSearchInput, Text2, Text3 } from "./techniciansPage.styled";

// Lazy-loaded: only needed once a user opens one of these modals, so they
// shouldn't bloat the initial page chunk that has to load before anything
// (including the skeleton) can paint.
const AddTechnicianModal = lazyModal(() => import("@/components/addTechnicianModal").then((m) => m.AddTechnicianModal));
const ConfirmModal = lazyModal(() => import("@ui/patterns/confirmModal").then((m) => m.ConfirmModal));

const DEFAULT_PAGE_SIZE = 10;

export function TechniciansPage() {
  const { toast } = useOptionalToast();
  const saved = useSavedToast();
  const { userRole, loading: authLoading } = useAuth();
  const dispatch = useAppDispatch();
  const canEdit = canEditRole(userRole);
  // Edit/delete/status-toggle are admin-tier only (staff can add but not modify existing records).
  const canManage = isAdminRole(userRole);
  const isMobile = useIsMobile();

  const specializationList = useStoredList(authLoading ? null : specializationsList);
  const specializations = specializationList.list;
  const { reload: reloadSpecializations } = specializationList;

  const [searchQuery, setSearchQuery] = useState("");
  // What the list is showing: changing any of these loads it again.
  const [query, setQuery] = useState({ search: "", page: 1, pageSize: DEFAULT_PAGE_SIZE });
  const { search: debouncedSearch, page, pageSize } = query;

  const params = new URLSearchParams({
    include_inactive: "true",
    page: String(page),
    pageSize: String(pageSize),
  });
  if (debouncedSearch) params.set("search", debouncedSearch);

  const list = useLoadData<{ data: Technician[]; total: number }>(
    authLoading ? null : `/api/technicians?${params}`,
    { fallbackError: "Failed to fetch technicians" },
  );
  const technicians = list.data?.data ?? [];
  const total = list.data?.total ?? 0;
  const fetching = authLoading || list.loading;
  const { error, reload } = list;

  const [showModal, setShowModal] = useState(false);
  const [technicianToEdit, setTechnicianToEdit] = useState<Technician | null>(
    null,
  );

  const [deleteTarget, setDeleteTarget] = useState<Technician | null>(null);
  const remove = useChangeData();
  const toggle = useChangeData();

  // Debounce search
  useEffect(() => {
    if (searchQuery === debouncedSearch) return;
    const timer = setTimeout(() => {
      setQuery((q) => ({ ...q, search: searchQuery, page: 1 }));
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery, debouncedSearch]);

  const clearSearch = () => {
    setSearchQuery("");
    setQuery((q) => ({ ...q, search: "", page: 1 }));
  };

  const handlePageChange = (p: number) => setQuery((q) => ({ ...q, page: p }));
  const handlePageSizeChange = (size: number) => setQuery((q) => ({ ...q, page: 1, pageSize: size }));

  const handleSuccess = () => {
    reload();
    reloadSpecializations();
  };


  const handleEdit = (tech: Technician) => {
    setTechnicianToEdit(tech);
    setShowModal(true);
  };

  const handleAddNew = () => {
    setTechnicianToEdit(null);
    setShowModal(true);
  };

  const toggleStatus = async (tech: Technician) => {
    // On a phone a failed toggle is silent: the row simply stays as it was.
    const result = await toggle.send("/api/technicians", {
      method: "PUT",
      body: { id: tech.id, is_active: !tech.is_active },
    });
    if (!result.ok) {
      if (!isMobile) toast({ title: "Not saved", description: result.error, tone: "danger" });
      return;
    }
    saved(tech.is_active ? "Marked not active" : "Marked active");
    // Technician pickers elsewhere load the list again.
    dispatch(techniciansList.clear());
    reload();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const result = await remove.send(`/api/technicians?id=${deleteTarget.id}`, {
      method: "DELETE",
      fallbackError: "Failed to delete",
    });
    if (!result.ok) return;
    toast({ title: "Technician deleted", tone: "success" });
    dispatch(techniciansList.clear());
    reload();
    setDeleteTarget(null);
  };

  // DataTable column definitions
  const columns: ColumnDef<Technician>[] = [
    {
      key: "name",
      header: "Name",
      cell: (tech) => <Text2><TruncatedText text={tech.name} maxWidth="14rem" /></Text2>,
    },
    {
      key: "phone",
      header: "Phone",
      cell: (tech) => <Text3>{tech.phone || "—"}</Text3>,
    },
    {
      key: "location",
      header: "Location",
      cell: (tech) => <Text3><TruncatedText text={tech.location || "—"} maxWidth="14rem" /></Text3>,
    },
    {
      key: "specializations",
      header: "Specializations",
      cell: (tech) => (
        <Row>
          {tech.specializations.map((spec) => (
            <Row2
              key={spec}
            >
              {spec}
            </Row2>
          ))}
        </Row>
      ),
    },
    {
      key: "is_active",
      header: "Status",
      mobile: "trailing",
      cell: (tech) => (
        <Badge variant={tech.is_active ? "success-subtle" : "secondary"}>
          {tech.is_active ? "Active" : "Inactive"}
        </Badge>
      ),
    },
  ];

  // DataTable actions
  const rowActions: RowAction<Technician>[] = [
    {
      key: "status",
      label: "Toggle Status",
      icon: null, // Computed inside cell or we render dynamic icon
      hidden: () => !canManage,
      onClick: toggleStatus,
      testId: (tech) => `technicians-toggle-status-btn-${tech.id}`,
    },
    {
      key: "edit",
      label: "Edit technician",
      icon: <PencilIcon size={14} />,
      hidden: () => !canManage,
      onClick: handleEdit,
      testId: (tech) => `technicians-edit-btn-${tech.id}`,
    },
    {
      key: "delete",
      label: "Delete technician",
      icon: <Trash2Icon size={14} />,
      variant: "danger",
      hidden: () => !canManage,
      onClick: (tech) => setDeleteTarget(tech),
      testId: (tech) => `technicians-delete-btn-${tech.id}`,
    },
  ];

  // Custom row actions with dynamic icon/label logic
  const formattedRowActions = rowActions.map((action) => {
    if (action.key === "status") {
      return {
        ...action,
        label: (tech: Technician) => (tech.is_active ? "Deactivate technician" : "Activate technician"),
        icon: (tech: Technician) =>
          tech.is_active ? (
            <StyledXCircleIcon size={14} />
          ) : (
            <StyledCheckCircleIcon size={14} />
          ),
      };
    }
    return action;
  }) as RowAction<Technician>[];

  if (authLoading) return <PageSkeleton variant="admin" />;

  // Fatal error with no data
  if (isMobile && error && technicians.length === 0) {
    return (
      <ErrorState
        title="Error"
        description={error}
        onRetry={reload}
      />
    );
  }

  const overlays = (
    <>
      <AddTechnicianModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSuccess={handleSuccess}
        specializations={specializations}
        technicianToEdit={technicianToEdit}
        mode="standalone"
      />

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => {
          setDeleteTarget(null);
          remove.clearError();
        }}
        onConfirm={handleDelete}
        title="Delete Technician"
        description={`Are you sure you want to delete ${deleteTarget?.name}? This action cannot be undone.`}
        confirmText="Delete"
        isLoading={remove.loading}
        error={remove.error}
        phone={
          deleteTarget && {
            ...deleteWords("mechanic", {
              name: deleteTarget.name,
              lines: [deleteTarget.location?.trim(), specialtiesLine(deleteTarget.specializations)],
              text: "Only possible while no repair names them. Otherwise mark them not active.",
            }),
            initials: deleteTarget.name,
            tone: deleteTarget.is_active ? "success" : "neutral",
          }
        }
      />
    </>
  );

  if (!isMobile) {
    return (
      <>
        <TechniciansDesktop
          technicians={technicians}
          total={total}
          loading={fetching}
          error={error}
          onRetry={reload}
          search={searchQuery}
          onSearch={setSearchQuery}
          onClearSearch={clearSearch}
          page={page}
          pageSize={pageSize}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          canAdd={canEdit}
          canManage={canManage}
          onAdd={handleAddNew}
          onEdit={handleEdit}
          onToggle={toggleStatus}
          onDelete={setDeleteTarget}
        />
        {overlays}
      </>
    );
  }

  return (
    <Box2>
      <PageHeader
        title="Technicians"
        description="Manage your workshop technicians and their specializations"
        primaryAction={
          canEdit
            ? { label: isMobile ? "Add" : "Add Technician", testId: "technicians-add-btn", onClick: handleAddNew }
            : undefined
        }
      />

      <Box3 className="ss-panel">
        {/* Search */}
        <PhoneSearch label="Search mechanics" active={searchQuery !== ""} onCancel={clearSearch}>
          <Box4>
            <Box5>
              <TechniciansSearchInput
                data-testid="technicians-search-input"
                placeholder={isMobile ? "Search name, skill or place" : "Search by name, phone or location..."}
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
              title="Couldn't load technicians"
              description={error}
              onRetry={reload}
            />
          ) : !fetching && technicians.length === 0 ? (
            <EmptyState
              // A phone calls them mechanics, as its top bar and More do.
              title={isMobile ? (debouncedSearch ? "No mechanics found" : "No mechanics yet") : "No technicians found"}
              description={
                debouncedSearch
                  ? "Try adjusting your search query."
                  : isMobile
                    ? "Add the mechanics who repair your vehicles."
                    : "Get started by adding your first technician."
              }
              actionLabel={debouncedSearch ? "Clear Search" : isMobile ? "Add mechanic" : "Add Technician"}
              onAction={
                debouncedSearch
                  ? clearSearch
                  : handleAddNew
              }
              icon={SearchIcon}
            />
          ) : (
            <>
              {/* Desktop Table - standard UI component is DataTable */}
              <ListTable caption="Technicians"
                columns={columns}
                data={technicians}
                rowKey={(t) => String(t.id)}
                loading={fetching}
                showActions={canManage}
                rowActions={formattedRowActions}
                rowCss={(tech) =>
                  !tech.is_active
                    ? css`
                        background-color: var(--muted);
                        @supports (color: color-mix(in lab, red, red)) {
                          background-color: color-mix(in oklab, var(--muted) 10%, transparent);
                        }
                        color: var(--muted-foreground);
                      `
                    : undefined
                }
                mobileCard={(t) => (
                  <ListRow
                    variant="bare"
                    testId={`technician-row-${t.id}`}
                    initials={t.name}
                    tone={t.is_active ? "success" : "neutral"}
                    title={t.name}
                    lines={[
                      [t.location?.trim(), t.is_active ? null : "not active"].filter(Boolean).join(" · "),
                      specialtiesLine(t.specializations),
                    ]}
                    callHref={telHref(t.phone)}
                    callLabel={t.name}
                  />
                )}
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

      {overlays}
    </Box2>
  );
}
