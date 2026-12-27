"use client";

import { deleteWords } from "@/lib/confirmWords";
import { PhoneSearch } from "@ui/mobile/phoneSearch";
import { FilterDrawer } from "@ui/patterns/filterDrawer";
import { entitiesList } from "@/store/lists";
import { useAppDispatch } from "@/store/hooks";
import { TruncatedText } from "@ui/components/truncatedText";
import { useOptionalToast } from "@ui/components/toast";
import React, { useState, useEffect, useCallback, useRef } from "react";
import { useLatestOnly } from "@/hooks/useLatestOnly";
import { callApi } from "@/lib/callApi";
import { useChangeData } from "@/hooks/useChangeData";
import { lazyModal } from "@/lib/lazyModal";
import { SearchIcon, PencilIcon, Trash2Icon, Building2Icon, UserIcon } from "@ui/icons";
import { FilterChips } from "@ui/mobile/filterChips";
import { EntitiesDesktop, EntityDeleteDesktop, EntityFilterFields, NO_ENTITY_FILTERS, type EntityFilters } from "./entitiesDesktop";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { ListRow } from "@ui/mobile/listRow";
import { telHref } from "@/lib/format";
import { useAuth } from "@/context/AuthContext";
import { canEdit as canEditRole, isAdmin as isAdminRole } from "@/lib/routePermissions";
import { invalidateVehicleOwnersCache } from "@/hooks/useVehicleOwners";
import { Badge } from "@ui/components/badge";
import { PageHeader } from "@ui/patterns/pageHeader";
import { PageSkeleton } from "@ui/patterns/pageSkeleton";
import { ErrorState } from "@ui/patterns/errorState";
import { EmptyState } from "@ui/patterns/emptyState";
import { ListTable } from "@ui/patterns/enterpriseTable";
import type { ColumnDef, RowAction } from "@ui/patterns/dataTable";
import {
  getEntityKindLabel,
  getRelationshipLabel,
  type Entity,
} from "./entitiesPage.types";
import { entityLine } from "./entitiesPage.utils";
import { Box2, Box3, Box4, Box5, Box6, EntitiesSearchInput, Stack, Text2, Text3, Text4, Text5, PhoneChips } from "./entitiesPage.styled";

// Lazy-loaded: only needed once a user opens one of these, so they shouldn't
// bloat the initial page chunk that has to load before anything can paint.
const EntityModal = lazyModal(() => import("@/components/entityModal").then((m) => m.EntityModal));
const ConfirmModal = lazyModal(() => import("@ui/patterns/confirmModal").then((m) => m.ConfirmModal));

export function EntitiesPage() {
  const { toast } = useOptionalToast();
  const { userRole, loading: authLoading } = useAuth();
  const dispatch = useAppDispatch();
  const canEdit = canEditRole(userRole);
  // Edit/delete are admin-tier only (staff can add but not modify existing records).
  const canManage = isAdminRole(userRole);

  const isMobile = useIsMobile();
  // On a phone the whole list is loaded once and split here, so the
  // segments can show their counts.
  const [phoneShow, setPhoneShow] = useState<"all" | "INTERNAL" | "EXTERNAL">("all");
  const [entities, setEntities] = useState<Entity[]>([]);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Wide screens only: a phone splits the list with its chips.
  const [filters, setFilters] = useState<EntityFilters>(NO_ENTITY_FILTERS);
  const [searchQuery, setSearchQuery] = useState("");
  // What the drawer shows while it is open; nothing changes until Apply.
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [draft, setDraft] = useState<EntityFilters>(NO_ENTITY_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [showModal, setShowModal] = useState(false);
  const [entityToEdit, setEntityToEdit] = useState<Entity | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<Entity | null>(null);
  const remove = useChangeData();

  const startRequest = useLatestOnly();
  const fetchEntities = useCallback(
    async (opts?: { overrideSearch?: string; overrideFilters?: EntityFilters }) => {
      const search = opts?.overrideSearch ?? debouncedSearch;
      const { kind, whose } = opts?.overrideFilters ?? filters;

      setFetching(true);
      setError(null);
      const isLatest = startRequest();

      const params = new URLSearchParams({ with_counts: "true" });
      if (search) params.set("search", search);
      if (kind) params.set("entity_kind", kind);
      if (whose) params.set("relationship", whose);

      const result = await callApi<{ data: Entity[] }>(`/api/entities?${params}`, { fallbackError: "Failed to fetch" });
      if (!isLatest()) return;
      if (result.ok) {
        setEntities(result.data?.data ?? []);
        setDebouncedSearch(search);
      } else {
        setError(result.error);
      }
      setFetching(false);
    },
    [debouncedSearch, filters, startRequest],
  );

  // Debounce search
  useEffect(() => {
    if (searchQuery === debouncedSearch) return;

    debounceRef.current = setTimeout(() => {
      fetchEntities({ overrideSearch: searchQuery });
    }, 500);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery]);

  const initialFetchDone = useRef(false);
  useEffect(() => {
    if (!authLoading && !initialFetchDone.current) {
      initialFetchDone.current = true;
      fetchEntities();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading]);

  const applyFilters = (next: EntityFilters, search = searchQuery) => {
    setFiltersOpen(false);
    setFilters(next);
    if (search !== searchQuery) setSearchQuery(search);
    fetchEntities({ overrideFilters: next, overrideSearch: search });
  };

  const handleSuccess = () => {
    // A rename cascades onto vehicles server-side, and the proprietor column
    // may now resolve differently — refetch rather than patch in place.
    fetchEntities();
  };

  const handleEdit = (entity: Entity) => {
    setEntityToEdit(entity);
    setShowModal(true);
  };

  const handleAddNew = () => {
    setEntityToEdit(null);
    setShowModal(true);
  };

  const handleDeleted = () => {
    toast({ title: "Firm or person deleted", tone: "success" });
    invalidateVehicleOwnersCache();
    dispatch(entitiesList.clear());
    setEntities((prev) => prev.filter((e) => e.id !== deleteTarget?.id));
    setDeleteTarget(null);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const result = await remove.send(`/api/entities?id=${deleteTarget.id}`, { method: "DELETE", fallbackError: "Failed to delete" });
    if (result.ok) handleDeleted();
  };

  const columns: ColumnDef<Entity>[] = [
    {
      key: "name",
      header: "Name",
      cell: (entity) => (
        <Stack>
          <Text2><TruncatedText text={entity.name} maxWidth="16rem" /></Text2>
          {entity.proprietor_name && (
            <Text3>
              <TruncatedText text={`Proprietor: ${entity.proprietor_name}`} maxWidth="16rem" />
            </Text3>
          )}
        </Stack>
      ),
    },
    {
      key: "entity_kind",
      header: "Type",
      mobile: "trailing",
      cell: (entity) => (
        <Badge variant="secondary">{getEntityKindLabel(entity.entity_kind)}</Badge>
      ),
    },
    {
      key: "relationship",
      header: "Relationship",
      cell: (entity) => (
        <Badge variant={entity.relationship === "EXTERNAL" ? "outline" : "secondary"}>
          {getRelationshipLabel(entity.relationship)}
        </Badge>
      ),
    },
    {
      key: "phone",
      header: "Phone",
      cell: (entity) => entity.phone ?? <Text4>—</Text4>,
    },
    {
      key: "vehicle_count",
      header: "Vehicles",
      align: "right",
      cell: (entity) =>
        entity.vehicle_count ? (
          <Text5>{entity.vehicle_count}</Text5>
        ) : (
          <Text4>—</Text4>
        ),
    },
  ];

  const rowActions: RowAction<Entity>[] = [
    {
      key: "edit",
      label: "Edit entity",
      icon: <PencilIcon size={14} />,
      hidden: () => !canManage,
      onClick: handleEdit,
    },
    {
      key: "delete",
      label: "Delete entity",
      icon: <Trash2Icon size={14} />,
      variant: "danger",
      hidden: () => !canManage,
      onClick: (entity) => setDeleteTarget(entity),
    },
  ];

  if (authLoading) return <PageSkeleton variant="admin" />;

  const ours = entities.filter((e) => e.relationship === "INTERNAL").length;
  const shownEntities =
    phoneShow !== "all" ? entities.filter((e) => e.relationship === phoneShow) : entities;

  if (!isMobile) {
    return (
      <>
        <EntitiesDesktop
          entities={entities}
          loading={fetching}
          error={error}
          onRetry={() => fetchEntities()}
          search={searchQuery}
          onSearch={setSearchQuery}
          filterCount={Object.values(filters).filter(Boolean).length}
          onOpenFilters={() => {
            setDraft(filters);
            setFiltersOpen(true);
          }}
          onClearAll={() => applyFilters(NO_ENTITY_FILTERS, "")}
          canAdd={canEdit}
          canManage={canManage}
          onAdd={handleAddNew}
          onEdit={handleEdit}
          onDelete={setDeleteTarget}
        />
        <FilterDrawer open={filtersOpen} title="Filter firms and owners" onClose={() => setFiltersOpen(false)} onApply={() => applyFilters(draft)} onClear={() => applyFilters(NO_ENTITY_FILTERS)}>
          <EntityFilterFields value={draft} onChange={setDraft} />
        </FilterDrawer>
        <EntityModal isOpen={showModal} onClose={() => setShowModal(false)} onSuccess={handleSuccess} entityToEdit={entityToEdit} />
        {deleteTarget && <EntityDeleteDesktop entity={deleteTarget} onClose={() => setDeleteTarget(null)} onDeleted={handleDeleted} />}
      </>
    );
  }

  if (error && entities.length === 0) {
    return <ErrorState title="Error" description={error} onRetry={() => fetchEntities()} />;
  }

  const clearSearch = () => {
    setSearchQuery("");
    fetchEntities({ overrideSearch: "" });
  };

  return (
    <Box2>
      <PageHeader
        title="Firms & Owners"
        description="Our proprietorships and the people behind them, plus external parties whose vehicles we run. Loans are recorded against these names."
        primaryAction={
          canEdit
            ? { label: "Add", testId: "entities-add-btn", onClick: handleAddNew }
            : undefined
        }
      />

      <Box3 className="ss-panel">
        <PhoneSearch label="Search firms and owners" active={searchQuery !== ""} onCancel={clearSearch}>
          <Box4>
            <Box5>
              <EntitiesSearchInput
                data-testid="entities-search-input"
                placeholder={"Search name or phone"}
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
        <PhoneChips>
          <FilterChips
            label="Show"
            testIdPrefix="entities-show"
            value={phoneShow}
            onChange={(key) => setPhoneShow(key as typeof phoneShow)}
            items={[
              { key: "all", label: "All", count: fetching ? undefined : entities.length },
              { key: "INTERNAL", label: "Ours", count: fetching ? undefined : ours },
              { key: "EXTERNAL", label: "Outside", count: fetching ? undefined : entities.length - ours },
            ]}
          />
        </PhoneChips>

        <Box6>
          {error ? (
            <ErrorState
              title="Couldn't load"
              description={error}
              onRetry={() => fetchEntities()}
            />
          ) : !fetching && shownEntities.length === 0 ? (
            <EmptyState
              title="Nothing here yet"
              description={
                debouncedSearch
                  ? "Try adjusting your search query."
                  : "Add your firms and the people behind them to get started."
              }
              actionLabel={debouncedSearch ? "Clear Search" : "Add Firm or Person"}
              onAction={debouncedSearch ? clearSearch : handleAddNew}
              icon={SearchIcon}
            />
          ) : (
            <>
              {/* Table — ListTable renders it as cards below md */}
              <ListTable caption="Firms and owners"
                columns={columns}
                data={shownEntities}
                rowKey={(e) => String(e.id)}
                loading={fetching}
                showActions={canManage}
                rowActions={rowActions}
                mobileCard={(e) => (
                  <ListRow
                    variant="bare"
                    testId={`entity-row-${e.id}`}
                    icon={e.entity_kind === "FIRM" ? <Building2Icon size={20} /> : <UserIcon size={20} />}
                    tone={e.relationship === "INTERNAL" ? "primary" : "violet"}
                    title={e.name}
                    lines={[entityLine(e), e.proprietor_name ? `Proprietor: ${e.proprietor_name}` : null]}
                    badge={{ label: e.relationship === "INTERNAL" ? "Ours" : "Outside", variant: e.relationship === "INTERNAL" ? "info-subtle" : "secondary" }}
                    callHref={telHref(e.phone)}
                    callLabel={e.name}
                  />
                )}
              />
            </>
          )}
        </Box6>
      </Box3>

      <EntityModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSuccess={handleSuccess}
        entityToEdit={entityToEdit}
      />

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => {
          setDeleteTarget(null);
          remove.clearError();
        }}
        onConfirm={handleDelete}
        title="Delete Entity"
        description={`Are you sure you want to delete ${deleteTarget?.name}? This action cannot be undone.`}
        confirmText="Delete"
        isLoading={remove.loading}
        error={remove.error}
        phone={
          deleteTarget && {
            ...deleteWords(deleteTarget.entity_kind === "FIRM" ? "firm" : "owner", {
              name: deleteTarget.name,
              lines: [entityLine(deleteTarget)],
              text: "Only possible while no vehicle, loan, client or bank account uses this name.",
            }),
            icon: deleteTarget.entity_kind === "FIRM" ? <Building2Icon size={20} /> : <UserIcon size={20} />,
            tone: deleteTarget.relationship === "INTERNAL" ? "primary" : "violet",
          }
        }
      />
    </Box2>
  );
}
