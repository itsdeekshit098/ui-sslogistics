"use client";

import { deleteWords } from "@/lib/confirmWords";
import { PhoneSearch } from "@ui/mobile/phoneSearch";
import { Button } from "@ui/components/button";
import { FilterDrawer } from "@ui/patterns/filterDrawer";
import { FilterButton } from "@ui/patterns/filterButton";
import { FormField } from "@ui/components/formField";
import { Select, SelectContent, SelectItem, SelectValue } from "@ui/components/select";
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
import { Box2, Box3, Box4, Box5, Box6, EntitiesSearchInput, Stack, Text2, Text3, Text4, Text5, ToolbarActions, DrawerSelectTrigger, PhoneChips } from "./entitiesPage.styled";

// Lazy-loaded: only needed once a user opens one of these, so they shouldn't
// bloat the initial page chunk that has to load before anything can paint.
const EntityModal = lazyModal(() => import("@/components/entityModal").then((m) => m.EntityModal));
const ConfirmModal = lazyModal(() => import("@ui/patterns/confirmModal").then((m) => m.ConfirmModal));

const FILTER_TABS = [
  { key: "all", label: "All" },
  { key: "FIRM", label: "Firms" },
  { key: "PERSON", label: "People" },
  { key: "EXTERNAL", label: "External" },
];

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

  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  // What the drawer shows while it is open; nothing changes until Apply.
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [draftTab, setDraftTab] = useState("all");
  const openFilters = () => {
    setDraftTab(activeTab);
    setFiltersOpen(true);
  };
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [showModal, setShowModal] = useState(false);
  const [entityToEdit, setEntityToEdit] = useState<Entity | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<Entity | null>(null);
  const remove = useChangeData();

  const startRequest = useLatestOnly();
  const fetchEntities = useCallback(
    async (opts?: { overrideSearch?: string; overrideTab?: string }) => {
      const search = opts?.overrideSearch ?? debouncedSearch;
      const tab = opts?.overrideTab ?? activeTab;

      setFetching(true);
      setError(null);
      const isLatest = startRequest();

      const params = new URLSearchParams({ with_counts: "true" });
      if (search) params.set("search", search);
      // "External" cuts across both kinds, so it filters on relationship
      // rather than entity_kind.
      if (tab === "FIRM" || tab === "PERSON") params.set("entity_kind", tab);
      if (tab === "EXTERNAL") params.set("relationship", "EXTERNAL");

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
    [debouncedSearch, activeTab, startRequest],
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

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    fetchEntities({ overrideTab: tab });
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

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const result = await remove.send(`/api/entities?id=${deleteTarget.id}`, { method: "DELETE", fallbackError: "Failed to delete" });
    if (!result.ok) return;
    toast({ title: "Firm or person deleted", tone: "success" });
    invalidateVehicleOwnersCache();
    dispatch(entitiesList.clear());
    setEntities((prev) => prev.filter((e) => e.id !== deleteTarget.id));
    setDeleteTarget(null);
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
    isMobile && phoneShow !== "all" ? entities.filter((e) => e.relationship === phoneShow) : entities;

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
            ? { label: isMobile ? "Add" : "Add Firm or Person", testId: "entities-add-btn", onClick: handleAddNew }
            : undefined
        }
      />

      <FilterDrawer
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        onApply={() => {
          setFiltersOpen(false);
          handleTabChange(draftTab);
        }}
        onClear={() => {
          setFiltersOpen(false);
          handleTabChange("all");
        }}
      >
        <FormField label="Type" htmlFor="entity-filter-kind">
          <Select value={draftTab} onValueChange={setDraftTab}>
            <DrawerSelectTrigger id="entity-filter-kind">
              <SelectValue />
            </DrawerSelectTrigger>
            <SelectContent>
              {FILTER_TABS.map((option) => (
                <SelectItem key={option.key} value={option.key}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
      </FilterDrawer>

      <Box3 className="ss-panel">
        <PhoneSearch label="Search firms and owners" active={searchQuery !== ""} onCancel={clearSearch}>
          <Box4>
            <Box5>
              <EntitiesSearchInput
                data-testid="entities-search-input"
                placeholder={isMobile ? "Search name or phone" : "Search by name or phone..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                icon={<SearchIcon size={16} />}
                clearable
                clearLabel="Clear search"
                onClear={clearSearch}
              />
            </Box5>

            {!isMobile && <ToolbarActions>
              {activeTab !== "all" && (
                <Button variant="ghost" size="sm" onClick={() => handleTabChange("all")}>
                  Clear all
                </Button>
              )}
              <FilterButton onClick={openFilters} showLabel="desktop" count={activeTab === "all" ? 0 : 1} />
            </ToolbarActions>}
          </Box4>
        </PhoneSearch>
        {isMobile && activeTab === "all" && (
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
        )}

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
