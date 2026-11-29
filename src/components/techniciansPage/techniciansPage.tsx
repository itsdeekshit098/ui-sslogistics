"use client";

import { css } from "styled-components";
import React, { useState, useEffect, useCallback } from "react";
import { useLoadData } from "@/hooks/useLoadData";
import { useChangeData } from "@/hooks/useChangeData";
import { SearchIcon, PencilIcon, Trash2Icon, XIcon } from "@ui/icons";
import { useAuth } from "@/context/AuthContext";
import { canEdit as canEditRole, isAdmin as isAdminRole } from "@/lib/routePermissions";
import dynamic from "next/dynamic";
import type { Technician, SpecializationOption } from "./techniciansPage.types";
import { PageHeader } from "@ui/patterns/pageHeader";
import { Badge } from "@ui/components/badge";
import { PageSkeleton } from "@ui/patterns/pageSkeleton";
import { ErrorState } from "@ui/patterns/errorState";
import { EmptyState } from "@ui/patterns/emptyState";
import { Pagination } from "@ui/components/pagination";
import { ListTable } from "@ui/patterns/enterpriseTable";
import type { ColumnDef, RowAction } from "@ui/patterns/dataTable";
import { Box2, Box3, Box4, Box5, Box6, Box7, Row, Row2, StyledButton, StyledCheckCircleIcon, StyledSearchIcon, StyledXCircleIcon, TechniciansSearchInput, Text2, Text3 } from "./techniciansPage.styled";

// Lazy-loaded: only needed once a user opens one of these modals, so they
// shouldn't bloat the initial page chunk that has to load before anything
// (including the skeleton) can paint.
const AddTechnicianModal = dynamic(
  () => import("@/components/addTechnicianModal").then((m) => m.AddTechnicianModal),
  { ssr: false },
);
const ConfirmModal = dynamic(
  () => import("@ui/patterns/confirmModal").then((m) => m.ConfirmModal),
  { ssr: false },
);

const DEFAULT_PAGE_SIZE = 10;

export function TechniciansPage() {
  const { userRole, loading: authLoading } = useAuth();
  const canEdit = canEditRole(userRole);
  // Edit/delete/status-toggle are admin-tier only (staff can add but not modify existing records).
  const canManage = isAdminRole(userRole);

  const specializationList = useLoadData<SpecializationOption[]>(authLoading ? null : "/api/specializations");
  const specializations = specializationList.data ?? [];
  const { updateData: setSpecializations, reload: reloadSpecializations } = specializationList;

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

  const handleSpecializationAdded = useCallback(
    (spec: SpecializationOption) => {
      setSpecializations((prev = []) => {
        if (prev.find((s) => s.id === spec.id)) return prev;
        return [...prev, spec];
      });
    },
    [setSpecializations],
  );

  const handleEdit = (tech: Technician) => {
    setTechnicianToEdit(tech);
    setShowModal(true);
  };

  const handleAddNew = () => {
    setTechnicianToEdit(null);
    setShowModal(true);
  };

  const toggleStatus = async (tech: Technician) => {
    // A failed toggle is silent: the switch simply stays where it was.
    const result = await toggle.send("/api/technicians", {
      method: "PUT",
      body: { id: tech.id, is_active: !tech.is_active },
    });
    if (result.ok) reload();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const result = await remove.send(`/api/technicians?id=${deleteTarget.id}`, {
      method: "DELETE",
      fallbackError: "Failed to delete",
    });
    if (!result.ok) return;
    reload();
    setDeleteTarget(null);
  };

  // DataTable column definitions
  const columns: ColumnDef<Technician>[] = [
    {
      key: "name",
      header: "Name",
      cell: (tech) => <Text2>{tech.name}</Text2>,
    },
    {
      key: "phone",
      header: "Phone",
      cell: (tech) => <Text3>{tech.phone || "—"}</Text3>,
    },
    {
      key: "location",
      header: "Location",
      cell: (tech) => <Text3>{tech.location || "—"}</Text3>,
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
      label: "Edit",
      icon: <PencilIcon size={14} />,
      hidden: () => !canManage,
      onClick: handleEdit,
      testId: (tech) => `technicians-edit-btn-${tech.id}`,
    },
    {
      key: "delete",
      label: "Delete",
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
        label: (tech: Technician) => (tech.is_active ? "Deactivate" : "Activate"),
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
  if (error && technicians.length === 0) {
    return (
      <ErrorState
        title="Error"
        description={error}
        onRetry={reload}
      />
    );
  }

  return (
    <Box2>
      <PageHeader
        title="Technicians"
        description="Manage your workshop technicians and their specializations"
        primaryAction={
          canEdit
            ? { label: "Add Technician", testId: "technicians-add-btn", onClick: handleAddNew }
            : undefined
        }
      />

      <Box3 className="ss-panel">
        {/* Search */}
        <Box4>
          <Box5>
            <StyledSearchIcon size={16} />
            <TechniciansSearchInput
              data-testid="technicians-search-input"
              placeholder="Search by name, phone or location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <StyledButton
                variant="ghost"
                type="button"
                onClick={clearSearch}
                aria-label="Clear search"
              >
                <XIcon size={16} />
              </StyledButton>
            )}
          </Box5>
        </Box4>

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
              title="No technicians found"
              description={
                debouncedSearch
                  ? "Try adjusting your search query."
                  : "Get started by adding your first technician."
              }
              actionLabel={debouncedSearch ? "Clear Search" : "Add Technician"}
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
                        opacity: 60%;
                      `
                    : undefined
                }
              />


              {/* Mobile Cards */}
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

      <AddTechnicianModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSuccess={handleSuccess}
        specializations={specializations}
        onSpecializationAdded={handleSpecializationAdded}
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
      />
    </Box2>
  );
}
