"use client";

import { WideField } from "@/components/warrantyPage/warrantyPage.styled";
import { DeleteCheckModal } from "@/components/deleteCheckModal";
import { DeskPage } from "@/components/desktopParts";
import { spacedPhone } from "@/components/driversPage/driverPhoneRow.utils";
import { Quiet } from "@/components/loansPage/loansDesktop.styled";
import { PhoneCell } from "@/components/techniciansPage/techniciansDesktop.styled";
import type { EntityUsage } from "@/app/api/entities/entityUsage";
import { useChangeData } from "@/hooks/useChangeData";
import { useLoadData } from "@/hooks/useLoadData";
import { Badge } from "@ui/components/badge";
import { CopyButton } from "@ui/components/copyButton";
import { Input } from "@ui/components/input";
import { SegmentedControl } from "@ui/components/segmentedControl";
import { Paragraph } from "@ui/components/text";
import { NameLink, TwoLine } from "@ui/components/twoLine";
import { PencilIcon, SearchIcon, Trash2Icon } from "@ui/icons";
import type { ColumnDef } from "@ui/patterns/dataTable";
import { EmptyState } from "@ui/patterns/emptyState";
import { ListTable } from "@ui/patterns/enterpriseTable";
import { ErrorState } from "@ui/patterns/errorState";
import { FilterButton } from "@ui/patterns/filterButton";
import { ListBar, ListCard, ListSearch } from "@ui/patterns/listCard";
import { PageHeader } from "@ui/patterns/pageHeader";
import { RowEnd, RowMenu } from "@ui/patterns/rowMenu";
import type { Entity } from "./entitiesPage.types";
import { usageWords } from "./entitiesPage.utils";

export interface EntityFilters {
  /** "FIRM", "PERSON" or "" for both. */
  kind: string;
  /** "INTERNAL", "EXTERNAL" or "" for both. */
  whose: string;
}
export const NO_ENTITY_FILTERS: EntityFilters = { kind: "", whose: "" };

export function EntityFilterFields({ value, onChange }: { value: EntityFilters; onChange: (next: EntityFilters) => void }) {
  return (
    <>
      <WideField label="What is it?">
        <SegmentedControl
          fullWidth
          aria-label="What is it?"
          idPrefix="entity-filter-kind"
          items={[
            { key: "all", label: "All" },
            { key: "FIRM", label: "Firm" },
            { key: "PERSON", label: "Person" },
          ]}
          value={value.kind || "all"}
          onValueChange={(kind) => onChange({ ...value, kind: kind === "all" ? "" : kind })}
        />
      </WideField>
      <WideField label="Whose?">
        <SegmentedControl
          fullWidth
          aria-label="Whose?"
          idPrefix="entity-filter-whose"
          items={[
            { key: "all", label: "All" },
            { key: "INTERNAL", label: "Ours" },
            { key: "EXTERNAL", label: "Outside" },
          ]}
          value={value.whose || "all"}
          onValueChange={(whose) => onChange({ ...value, whose: whose === "all" ? "" : whose })}
        />
      </WideField>
    </>
  );
}

export interface EntitiesDesktopProps {
  entities: Entity[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  search: string;
  onSearch: (text: string) => void;
  filterCount: number;
  onOpenFilters: () => void;
  onClearAll: () => void;
  canAdd: boolean;
  canManage: boolean;
  onAdd: () => void;
  onEdit: (entity: Entity) => void;
  onDelete: (entity: Entity) => void;
}

/** Firms and owners from 768px. */
export function EntitiesDesktop(p: EntitiesDesktopProps) {
  const looking = p.search.trim();
  const columns: ColumnDef<Entity>[] = [
    {
      key: "name",
      header: "Name",
      width: "38%",
      cell: (e) => (
        <TwoLine
          strong
          top={p.canManage ? <NameLink onClick={() => p.onEdit(e)}>{e.name}</NameLink> : e.name}
          sub={[e.entity_kind === "FIRM" ? "Firm" : "Person", e.proprietor_name && `belongs to ${e.proprietor_name}`].filter(Boolean).join(" · ")}
        />
      ),
    },
    { key: "whose", header: "Whose", width: "14%", cell: (e) => <Badge variant={e.relationship === "INTERNAL" ? "info-subtle" : "secondary"}>{e.relationship === "INTERNAL" ? "Ours" : "Outside"}</Badge> },
    {
      key: "phone",
      header: "Phone",
      width: "22%",
      cell: (e) =>
        e.phone ? (
          <PhoneCell>
            {spacedPhone(e.phone)}
            <CopyButton value={e.phone} label="Copy number" />
          </PhoneCell>
        ) : (
          <Quiet>Not added</Quiet>
        ),
    },
    { key: "vehicles", header: "Vehicles", align: "right", width: "14%", cell: (e) => (e.vehicle_count ? e.vehicle_count : <Quiet>None</Quiet>) },
  ];
  if (p.canManage) {
    columns.push({
      key: "actions",
      header: "",
      align: "right",
      width: "12%",
      cell: (e) => (
        <RowEnd>
          <RowMenu
            name={e.name}
            data-testid={`entities-more-${e.id}`}
            items={[
              { key: "edit", label: "Edit details", icon: <PencilIcon size={16} />, onSelect: () => p.onEdit(e) },
              { key: "delete", label: "Delete", icon: <Trash2Icon size={16} />, tone: "danger", onSelect: () => p.onDelete(e) },
            ]}
          />
        </RowEnd>
      ),
    });
  }

  return (
    <DeskPage>
      <PageHeader
        title="Firms and owners"
        description="Your firms, family, and outside owners whose vehicles you run."
        primaryAction={p.canAdd ? { label: "Add firm or person", testId: "entities-add-btn", onClick: p.onAdd } : undefined}
      />
      <ListCard>
        <ListBar tools={<FilterButton onClick={p.onOpenFilters} showLabel="desktop" count={p.filterCount} />}>
          <ListSearch>
            <Input
              type="search"
              data-testid="entities-search-input"
              aria-label="Name or phone"
              placeholder="Name or phone"
              value={p.search}
              onChange={(e) => p.onSearch(e.target.value)}
              icon={<SearchIcon size={16} />}
              clearable
              clearLabel="Clear search"
              onClear={() => p.onSearch("")}
            />
          </ListSearch>
        </ListBar>
        {p.error ? (
          <ErrorState title="Firms and owners did not load" description={p.error} onRetry={p.onRetry} retrying={p.loading} />
        ) : !p.loading && p.entities.length === 0 ? (
          looking || p.filterCount > 0 ? (
            <EmptyState title={looking ? `Nobody matches “${looking}”` : "Nobody matches these filters"} description="Check the spelling, or clear the filters." actionLabel="Clear all" onAction={p.onClearAll} />
          ) : (
            <EmptyState title="Nobody added yet" description="Add your firms, and the people behind them." actionLabel={p.canAdd ? "Add firm or person" : undefined} onAction={p.onAdd} />
          )
        ) : (
          <ListTable caption="Firms and owners" columns={columns} data={p.entities} rowKey={(e) => String(e.id)} loading={p.loading} showActions={false} />
        )}
      </ListCard>
    </DeskPage>
  );
}

/** Deleting a firm or person from 768px: what still uses the name is said first. */
export function EntityDeleteDesktop({ entity, onClose, onDeleted }: { entity: Entity; onClose: () => void; onDeleted: () => void }) {
  const check = useLoadData<EntityUsage>(`/api/entities/${entity.id}/usage`, { fallbackError: "Could not check what uses this name" });
  const remove = useChangeData();
  const used = check.data ? usageWords(check.data) : "";
  return (
    <DeleteCheckModal
      title={used ? `${entity.name} cannot be deleted yet` : `Delete ${entity.name}?`}
      onClose={onClose}
      checking={check.loading}
      checkError={check.error}
      onRetry={check.reload}
      keepText={used ? "Close" : "Keep it"}
      action={
        used
          ? undefined
          : {
              label: "Delete",
              variant: "destructive",
              loading: remove.loading,
              "data-testid": "entity-delete-confirm",
              onClick: async () => {
                const result = await remove.send(`/api/entities?id=${entity.id}`, { method: "DELETE", fallbackError: "Failed to delete" });
                if (result.ok) onDeleted();
              },
            }
      }
      busy={remove.loading}
      error={remove.error}
    >
      <Paragraph>{used ? `It has ${used}. Move those to another firm first.` : "No vehicles, loans or bank accounts use this name. This cannot be undone."}</Paragraph>
    </DeleteCheckModal>
  );
}
