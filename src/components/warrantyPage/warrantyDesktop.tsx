"use client";

import { DeskPage } from "@/components/desktopParts";
import { useVehicleLabel } from "@/hooks/useVehicleLabel";
import { todayInIndia } from "@/lib/dateOnly";
import { formatCurrency, formatDate } from "@/lib/format";
import { vehicleKeywords } from "@/lib/vehicleLabel";
import type { VehicleSummary } from "@/store/vehiclesSlice";
import { Badge } from "@ui/components/badge";
import { Button } from "@ui/components/button";
import { Combobox } from "@ui/components/combobox";
import { Input } from "@ui/components/input";
import { FormField } from "@ui/components/formField";
import { Pagination } from "@ui/components/pagination";
import { SegmentedControl } from "@ui/components/segmentedControl";
import { NameLink, TwoLine } from "@ui/components/twoLine";
import { SearchIcon, PackageIcon, PencilIcon, SlidersHorizontalIcon, Trash2Icon } from "@ui/icons";
import type { ColumnDef } from "@ui/patterns/dataTable";
import { EmptyState } from "@ui/patterns/emptyState";
import { ListTable } from "@ui/patterns/enterpriseTable";
import { ErrorState } from "@ui/patterns/errorState";
import { ListBar, ListCard, ListFoot, ListPager, ListSearch } from "@ui/patterns/listCard";
import { PageHeader } from "@ui/patterns/pageHeader";
import { RowEnd, RowMenu } from "@ui/patterns/rowMenu";
import { plateText } from "@ui/utils/spacedPlate";
import { WideField } from "./warrantyPage.styled";
import { daysLeftText, warrantyBadge, warrantyLength } from "./warrantyPhoneRow.utils";
import type { WarrantyItem, WarrantyStatusFilter } from "./warrantyPage.types";

export interface WarrantyFilters {
  status: WarrantyStatusFilter;
  vehicleId: string;
}

/** The two choices of the desktop's "Filter parts". */
export function WarrantyFilterFields({ value, onChange, vehicles, vehicleEmptyMessage }: { value: WarrantyFilters; onChange: (next: WarrantyFilters) => void; vehicles: VehicleSummary[]; vehicleEmptyMessage: string }) {
  const labelVehicle = useVehicleLabel();
  return (
    <>
      <WideField label="Warranty">
        <SegmentedControl
          fullWidth
          aria-label="Warranty"
          idPrefix="warranty-filter-status"
          items={[
            { key: "all", label: "All" },
            { key: "active", label: "Still covered" },
            { key: "expiring_soon", label: "Ending soon" },
            { key: "expired", label: "Ended" },
          ]}
          value={value.status}
          onValueChange={(status) => onChange({ ...value, status: status as WarrantyStatusFilter })}
        />
      </WideField>
      <FormField label="Vehicle" htmlFor="warranty-filter-vehicle">
        <Combobox
          id="warranty-filter-vehicle"
          options={vehicles}
          value={value.vehicleId}
          onValueChange={(vehicleId) => onChange({ ...value, vehicleId })}
          getOptionValue={(v) => String(v.id)}
          getOptionLabel={labelVehicle}
          getOptionKeywords={vehicleKeywords}
          placeholder="Any vehicle"
          emptyMessage={vehicleEmptyMessage}
        />
      </FormField>
    </>
  );
}

export interface WarrantyDesktopProps {
  items: WarrantyItem[];
  total: number;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  search: string;
  onSearch: (text: string) => void;
  filterCount: number;
  onOpenFilters: () => void;
  onClearAll: () => void;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  /** Why parts can't be added or edited yet: the form's own lists did not load. */
  blocked: string | null;
  waiting: boolean;
  onAdd: () => void;
  onEdit: (item: WarrantyItem) => void;
  onDelete: (item: WarrantyItem) => void;
}

/** Parts under warranty from 768px, the one ending soonest first (the server's order). */
export function WarrantyDesktop(p: WarrantyDesktopProps) {
  const today = todayInIndia();
  const narrowed = p.search.trim() !== "" || p.filterCount > 0;
  const locked = p.waiting || Boolean(p.blocked);

  const columns: ColumnDef<WarrantyItem>[] = [
    {
      key: "part",
      header: "Part",
      width: 260,
      cell: (r) => (
        <TwoLine
          strong
          top={
            <NameLink onClick={() => p.onEdit(r)} disabled={locked} data-testid={`warranty-open-${r.id}`}>
              {r.part_name}
            </NameLink>
          }
          sub={[r.vendors?.name, r.notes?.trim()].filter(Boolean).join(" · ")}
        />
      ),
    },
    { key: "vehicle", header: "Vehicle", width: 150, cell: (r) => (r.vehicles ? plateText(r.vehicles.vehicle_number) : "—") },
    { key: "bought", header: "Bought", width: 140, cell: (r) => <TwoLine top={formatDate(r.purchase_date)} sub={`For ${warrantyLength(r)}`} /> },
    { key: "ends", header: "Warranty ends", width: 160, cell: (r) => <TwoLine top={formatDate(r.warranty_expiry)} sub={daysLeftText(r, today)} /> },
    { key: "cost", header: "Cost", align: "right", width: 120, cell: (r) => formatCurrency(r.cost) },
    {
      key: "actions",
      header: "",
      align: "right",
      width: 150,
      cell: (r) => (
        <RowEnd>
          {r.warranty_status !== "active" && <Badge variant={warrantyBadge(r, today).variant}>{r.warranty_status === "expired" ? "Ended" : "Ending soon"}</Badge>}
          <RowMenu
            name={r.part_name}
            data-testid={`warranty-more-${r.id}`}
            items={[
              !locked && { key: "edit", label: "Edit part", icon: <PencilIcon size={16} />, onSelect: () => p.onEdit(r), "data-testid": `warranty-edit-btn-${r.id}` },
              { key: "delete", label: "Delete part", icon: <Trash2Icon size={16} />, tone: "danger", onSelect: () => p.onDelete(r), "data-testid": `warranty-delete-btn-${r.id}` },
            ]}
          />
        </RowEnd>
      ),
    },
  ];

  return (
    <DeskPage>
      <PageHeader
        title="Warranty"
        description={p.blocked ?? "Parts bought with a warranty. The one ending soonest is first."}
        primaryAction={{ label: "Add a part", testId: "warranty-add-btn", onClick: p.onAdd, disabled: locked }}
      />
      <ListCard>
        <ListBar
          tools={
            <Button variant="outline" icon={<SlidersHorizontalIcon size={16} />} onClick={p.onOpenFilters} data-testid="warranty-filters-btn">
              {p.filterCount ? `Filters · ${p.filterCount}` : "Filters"}
            </Button>
          }
        >
          <ListSearch>
            <Input
              type="search"
              data-testid="warranty-search-input"
              aria-label="Part name"
              placeholder="Part name"
              value={p.search}
              onChange={(e) => p.onSearch(e.target.value)}
              icon={<SearchIcon size={16} />}
              clearable
              clearLabel="Clear search"
            />
          </ListSearch>
        </ListBar>
        {p.error ? (
          <ErrorState title="Parts did not load" description={p.error} onRetry={p.onRetry} retrying={p.loading} />
        ) : !p.loading && p.items.length === 0 ? (
          narrowed ? (
            <EmptyState title={p.search.trim() ? `No part matches “${p.search.trim()}”` : "No parts match"} description="Check the spelling, or clear the search and filters." actionLabel="Clear all" onAction={p.onClearAll} />
          ) : (
            <EmptyState icon={PackageIcon} title="No parts with a warranty yet" description="Add one here, or while you log the repair it was bought for." actionLabel="Add a part" onAction={p.onAdd} />
          )
        ) : (
          <ListTable caption="Parts" columns={columns} data={p.items} rowKey={(r) => r.id} loading={p.loading} showActions={false} />
        )}
        {p.total > 0 && !p.error && <ListFoot>{p.total === 1 ? "1 part" : `${p.total} parts`}</ListFoot>}
        <ListPager total={p.total}>
          <Pagination page={p.page} totalCount={p.total} pageSize={p.pageSize} loading={p.loading} onPageChange={p.onPageChange} onPageSizeChange={p.onPageSizeChange} />
        </ListPager>
      </ListCard>
    </DeskPage>
  );
}
