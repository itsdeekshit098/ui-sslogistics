"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { todayInIndia } from "@/lib/dateOnly";
import { statusLabel } from "@/lib/statusLabels";
import { Badge } from "@ui/components/badge";
import { Button } from "@ui/components/button";
import { Input } from "@ui/components/input";
import { Pagination } from "@ui/components/pagination";
import { NameLink, TwoLine } from "@ui/components/twoLine";
import { GridIcon, PencilIcon, SearchIcon, SlidersHorizontalIcon, Trash2Icon } from "@ui/icons";
import { FilterChips } from "@ui/mobile/filterChips";
import type { ColumnDef } from "@ui/patterns/dataTable";
import { EmptyState } from "@ui/patterns/emptyState";
import { ListTable } from "@ui/patterns/enterpriseTable";
import { ErrorState } from "@ui/patterns/errorState";
import { ListBar, ListCard, ListFoot, ListPager, ListSearch } from "@ui/patterns/listCard";
import { PageHeader } from "@ui/patterns/pageHeader";
import { RowEnd, RowMenu } from "@ui/patterns/rowMenu";
import { plateText } from "@ui/utils/spacedPlate";
import { getOwnerTypeLabel } from "./vehiclesPage.utils";
import type { Vehicle } from "./vehiclesPage.types";
import { papersCell, vehicleTypeCell } from "./vehiclePapersDesktop.utils";
import { DesktopPage } from "./vehiclesPage.styled";

/** Which chip is on. */
export type VehicleChip = "all" | "papers" | "Active" | "Idle" | "Maintenance";

export interface VehicleChipCounts {
  all: number;
  papers_due: number;
  active: number;
  idle: number;
  maintenance: number;
}

export interface VehiclesDesktopProps {
  vehicles: Vehicle[];
  loading: boolean;
  error: string | null;
  chips: VehicleChipCounts | null;
  chip: VehicleChip;
  onChip: (chip: VehicleChip) => void;
  search: string;
  onSearch: (text: string) => void;
  onClearSearch: () => void;
  filterCount: number;
  onOpenFilters: () => void;
  onClearAll: () => void;
  onRetry: () => void;
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  canEdit: boolean;
  canManage: boolean;
  onAdd: () => void;
  onPapers: (v: Vehicle, only?: string) => void;
  onPhotos: (v: Vehicle) => void;
  onEdit: (v: Vehicle) => void;
  onDelete: (v: Vehicle) => void;
}

/** Vehicles from 768px: a chip for each state, then one table, ended papers first. */
export function VehiclesDesktop(p: VehiclesDesktopProps) {
  const { userRole } = useAuth();
  const today = todayInIndia();
  const n = p.chips;
  const chips: { key: VehicleChip; label: string; count?: number }[] = [
    { key: "all", label: "All", count: n?.all },
    { key: "papers", label: "Papers to renew", count: n?.papers_due },
    { key: "Active", label: "Active", count: n?.active },
    { key: "Idle", label: "Idle", count: n?.idle },
    { key: "Maintenance", label: "Maintenance", count: n?.maintenance },
  ];

  const columns: ColumnDef<Vehicle>[] = [
    {
      key: "vehicle",
      header: "Vehicle",
      width: 160,
      cell: (v) => (
        <NameLink href={`/admin/vehicles/${v.id}`} linkAs={Link} data-testid={`vehicle-open-${v.id}`}>
          {plateText(v.vehicle_number)}
        </NameLink>
      ),
    },
    { key: "type", header: "Type", width: 260, cell: (v) => <TwoLine {...vehicleTypeCell(v)} /> },
    {
      key: "status",
      header: "Status",
      width: 130,
      cell: (v) => {
        const { label, variant } = statusLabel("vehicle", v.status.toLowerCase() as "active" | "idle" | "maintenance");
        return <Badge variant={variant}>{label}</Badge>;
      },
    },
    {
      key: "papers",
      header: "Papers",
      width: 260,
      cell: (v) => {
        const { top, sub, tone } = papersCell(v, today);
        return <TwoLine top={top} tone={tone} strong={Boolean(tone)} sub={sub} />;
      },
    },
    { key: "owner", header: "Owner", width: 200, cell: (v) => v.owner_name || (v.owner_type ? getOwnerTypeLabel(v.owner_type) : "Not set") },
    {
      key: "actions",
      header: "",
      align: "right",
      width: 150,
      cell: (v) => {
        const { due, only } = papersCell(v, today);
        return (
          <RowEnd>
            {p.canEdit && (
              <Button variant={due ? "default" : "outline"} onClick={() => p.onPapers(v, only)} data-testid={`desktop-doc-btn-${v.id}`}>
                {due ? "Renew" : "Papers"}
              </Button>
            )}
            <RowMenu
              name={plateText(v.vehicle_number)}
              data-testid={`vehicle-more-${v.id}`}
              items={[
                p.canManage && { key: "edit", label: "Edit details", icon: <PencilIcon size={16} />, onSelect: () => p.onEdit(v), "data-testid": `edit-btn-${v.id}` },
                userRole !== "driver" && { key: "photos", label: "Photos", icon: <GridIcon size={16} />, onSelect: () => p.onPhotos(v), "data-testid": `desktop-images-btn-${v.id}` },
                p.canManage && {
                  key: "delete",
                  label: "Delete vehicle",
                  icon: <Trash2Icon size={16} />,
                  tone: "danger" as const,
                  onSelect: () => p.onDelete(v),
                  "data-testid": `delete-btn-${v.id}`,
                },
              ]}
            />
          </RowEnd>
        );
      },
    },
  ];

  const narrowed = p.chip !== "all" || p.filterCount > 0;

  return (
    <DesktopPage>
      <PageHeader title="Vehicles" primaryAction={p.canEdit ? { label: "Add vehicle", testId: "vehicles-add-btn", onClick: p.onAdd } : undefined} />
      <ListCard>
        <ListBar
          tools={
            <>
              <ListSearch>
                <Input
                  type="search"
                  data-testid="vehicles-search-input"
                  aria-label="Search vehicle number"
                  placeholder="Vehicle number"
                  value={p.search}
                  onChange={(e) => p.onSearch(e.target.value)}
                  icon={<SearchIcon size={16} />}
                  clearable
                  clearLabel="Clear search"
                  clearTestId="vehicles-search-clear-btn"
                  onClear={p.onClearSearch}
                />
              </ListSearch>
              <Button variant="outline" icon={<SlidersHorizontalIcon size={16} />} onClick={p.onOpenFilters} data-testid="vehicles-filters-btn">
                {p.filterCount ? `More filters · ${p.filterCount}` : "More filters"}
              </Button>
            </>
          }
        >
          <FilterChips label="Vehicles" items={chips} value={p.chip} onChange={p.onChip} testIdPrefix="vehicles-chip" />
        </ListBar>
        {p.error ? (
          <ErrorState onRetry={p.onRetry} retrying={p.loading} />
        ) : !p.loading && p.vehicles.length === 0 ? (
          p.search ? (
            <EmptyState title={`No vehicles match “${p.search}”`} description="Try fewer letters or numbers." actionLabel="Clear search" onAction={p.onClearSearch} />
          ) : narrowed ? (
            <EmptyState
              title={p.chip === "papers" && !p.filterCount ? "No papers to renew" : "No vehicles match these filters"}
              description={p.chip === "papers" && !p.filterCount ? "Every paper with an end date is fine for the next 30 days." : "Try fewer filters or clear them."}
              actionLabel="Show all"
              onAction={p.onClearAll}
            />
          ) : (
            <EmptyState title="No vehicles yet" description="Add your first vehicle. Its papers and photos come after." actionLabel={p.canEdit ? "Add vehicle" : undefined} onAction={p.onAdd} />
          )
        ) : (
          <ListTable caption="Vehicles" columns={columns} data={p.vehicles} rowKey={(v) => String(v.id)} loading={p.loading} showActions={false} />
        )}
        {p.vehicles.length > 0 && !p.error && <ListFoot>Vehicles with an ended paper come first.</ListFoot>}
        <ListPager total={p.total}>
          <Pagination page={p.page} totalCount={p.total} pageSize={p.pageSize} loading={p.loading} onPageChange={p.onPageChange} onPageSizeChange={p.onPageSizeChange} />
        </ListPager>
      </ListCard>
    </DesktopPage>
  );
}
