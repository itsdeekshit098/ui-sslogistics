"use client";

import type { OpenRepairs } from "@/app/api/repair-records/repair.open";
import { DeskPage, StatGrid } from "@/components/desktopParts";
import { useVehicleLabel } from "@/hooks/useVehicleLabel";
import { todayInIndia } from "@/lib/dateOnly";
import { formatCurrency, formatDate, labelFromCode } from "@/lib/format";
import { statusLabel } from "@/lib/statusLabels";
import { vehicleKeywords } from "@/lib/vehicleLabel";
import type { VehicleSummary } from "@/store/vehiclesSlice";
import { Badge } from "@ui/components/badge";
import { Button } from "@ui/components/button";
import { Combobox } from "@ui/components/combobox";
import { Pagination } from "@ui/components/pagination";
import { NameLink, TwoLine } from "@ui/components/twoLine";
import { DownloadIcon, PencilIcon, SlidersHorizontalIcon, Trash2Icon, WrenchIcon } from "@ui/icons";
import type { ColumnDef } from "@ui/patterns/dataTable";
import { EmptyState } from "@ui/patterns/emptyState";
import { ListTable } from "@ui/patterns/enterpriseTable";
import { ErrorState } from "@ui/patterns/errorState";
import { ListBar, ListCard, ListFoot, ListPager, ListSearch } from "@ui/patterns/listCard";
import { PageHeader } from "@ui/patterns/pageHeader";
import { RowEnd, RowMenu } from "@ui/patterns/rowMenu";
import { StatCard } from "@ui/patterns/statCard";
import { plateText } from "@ui/utils/spacedPlate";
import { repairPartsLine, repairTitle } from "./repairPhoneRow";
import type { RepairRecordWithVehicle, RepairSummary } from "./repairRecordsPage.types";
import { offRoadText, stillOpenText } from "./repairsDesktop.utils";
import { OneLine } from "./repairRecordsPage.styled";

export interface RepairsDesktopProps {
  vehicles: VehicleSummary[];
  vehiclesLoading: boolean;
  vehicleEmptyMessage: string;
  vehicleId: string;
  onVehicle: (id: string) => void;
  records: RepairRecordWithVehicle[];
  summary: RepairSummary;
  open: OpenRepairs | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  filterCount: number;
  onOpenFilters: () => void;
  onClearAll: () => void;
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  canAdd: boolean;
  canManage: boolean;
  addDisabled: boolean;
  exporting: boolean;
  onExport: () => void;
  onAdd: () => void;
  onFixed: (r: RepairRecordWithVehicle) => void;
  onEdit: (r: RepairRecordWithVehicle) => void;
  onDelete: (r: RepairRecordWithVehicle) => void;
}

/** Repairs from 768px: what was spent and what is still open, then one table. */
export function RepairsDesktop(p: RepairsDesktopProps) {
  const labelVehicle = useVehicleLabel();
  const today = todayInIndia();
  const narrowed = p.filterCount > 0 || p.vehicleId !== "";
  const waiting = p.loading && !p.open;
  const off = p.open ? offRoadText(p.open, today) : null;

  const columns: ColumnDef<RepairRecordWithVehicle>[] = [
    {
      key: "repair",
      header: "Repair",
      width: 460,
      cell: (r) => (
        <TwoLine
          top={
            p.canManage ? (
              <NameLink onClick={() => p.onEdit(r)} data-testid={`repair-open-${r.id}`}>
                {repairTitle(r)}
              </NameLink>
            ) : (
              repairTitle(r)
            )
          }
          strong
          sub={[labelFromCode(r.category.toUpperCase()), r.description?.trim()].filter(Boolean).join(" · ")}
        />
      ),
    },
    {
      key: "vehicle",
      header: "Vehicle",
      width: 160,
      cell: (r) => (
        <TwoLine
          top={r.vehicles?.vehicle_number ? plateText(r.vehicles.vehicle_number) : "—"}
          sub={r.status !== "Closed" && r.vehicles?.status === "Maintenance" ? "In maintenance" : undefined}
        />
      ),
    },
    { key: "date", header: "Date", width: 130, cell: (r) => formatDate(r.repair_date) },
    { key: "mechanic", header: "Mechanic", width: 170, cell: (r) => <TwoLine top={r.technicians?.name || "—"} sub={r.technicians?.phone && <OneLine>{r.technicians.phone}</OneLine>} /> },
    { key: "cost", header: "Cost", align: "right", width: 130, cell: (r) => <TwoLine align="right" top={formatCurrency(r.cost)} sub={repairPartsLine(r)?.split(" · ")[0]} /> },
    {
      key: "actions",
      header: "",
      align: "right",
      width: 190,
      cell: (r) => {
        const fixed = r.status === "Closed";
        const { label, variant } = statusLabel("repair", fixed ? "fixed" : "open");
        return (
          <RowEnd>
            {!fixed && p.canManage ? (
              <Button variant="outline" onClick={() => p.onFixed(r)} data-testid={`repair-records-fix-btn-${r.id}`}>
                Mark fixed
              </Button>
            ) : (
              <Badge variant={variant}>{label}</Badge>
            )}
            {p.canManage && (
              <RowMenu
                name={repairTitle(r)}
                data-testid={`repair-more-${r.id}`}
                items={[
                  { key: "edit", label: "Edit repair", icon: <PencilIcon size={16} />, onSelect: () => p.onEdit(r), "data-testid": `repair-records-edit-btn-${r.id}` },
                  { key: "delete", label: "Delete repair", icon: <Trash2Icon size={16} />, tone: "danger", onSelect: () => p.onDelete(r), "data-testid": `repair-records-delete-btn-${r.id}` },
                ]}
              />
            )}
          </RowEnd>
        );
      },
    },
  ];

  return (
    <DeskPage>
      <PageHeader
        title="Repairs"
        actions={
          <Button variant="outline" icon={<DownloadIcon size={16} />} onClick={p.onExport} loading={p.exporting} disabled={p.loading} data-testid="repair-records-export-btn">
            Export
          </Button>
        }
        primaryAction={p.canAdd ? { label: "Log a repair", testId: "repair-records-add-btn", onClick: p.onAdd, disabled: p.addDisabled } : undefined}
      />

      <StatGrid $columns={3} data-testid="repair-records-summary" aria-busy={p.loading}>
        <StatCard
          icon={null}
          loading={waiting}
          title={narrowed ? "Spent on these repairs" : "Spent on repairs"}
          value={formatCurrency(p.summary.totalCost)}
          subtext={p.summary.totalCost > 0 ? `Mechanical ${formatCurrency(p.summary.mechanicalCost)} · Electrical ${formatCurrency(p.summary.electricalCost)}` : narrowed ? "None match" : "All time"}
        />
        <StatCard icon={null} loading={waiting} title="Still open" value={p.open?.still_open.count ?? "—"} subtext={p.open ? stillOpenText(p.open) : undefined} />
        <StatCard icon={null} loading={waiting} title="Off the road" value={off?.value ?? "—"} subtext={off?.sub} />
      </StatGrid>

      <ListCard>
        <ListBar
          tools={
            <Button variant="outline" icon={<SlidersHorizontalIcon size={16} />} onClick={p.onOpenFilters} data-testid="repair-records-filters-btn">
              {p.filterCount ? `Filters · ${p.filterCount}` : "Filters"}
            </Button>
          }
        >
          <ListSearch>
            <Combobox
              id="repairVehicleFilter"
              aria-label="Vehicle number"
              options={p.vehicles}
              value={p.vehicleId}
              onValueChange={p.onVehicle}
              getOptionValue={(v) => String(v.id)}
              getOptionLabel={labelVehicle}
              getOptionKeywords={vehicleKeywords}
              placeholder="Vehicle number"
              loading={p.vehiclesLoading}
              loadingMessage="Loading vehicles…"
              emptyMessage={p.vehicleEmptyMessage}
            />
          </ListSearch>
        </ListBar>
        {p.error ? (
          <ErrorState title="Repairs did not load" onRetry={p.onRetry} retrying={p.loading} />
        ) : !p.loading && p.records.length === 0 ? (
          narrowed ? (
            <EmptyState title="No repairs match" description="Try fewer filters or clear them." actionLabel="Clear all" onAction={p.onClearAll} />
          ) : (
            <EmptyState icon={WrenchIcon} title="No repairs yet" description="Log the first one: what was wrong, who fixed it and what it cost." actionLabel={p.canAdd ? "Log a repair" : undefined} onAction={p.onAdd} />
          )
        ) : (
          <ListTable caption="Repairs" columns={columns} data={p.records} rowKey={(r) => String(r.id)} loading={p.loading} showActions={false} />
        )}
        {p.total > 0 && !p.error && (
          <ListFoot>
            {p.total === 1 ? "1 repair" : `${p.total} repairs`} · {p.summary.openCount} open · {p.summary.closedCount} fixed
          </ListFoot>
        )}
        <ListPager total={p.total}>
          <Pagination page={p.page} totalCount={p.total} pageSize={p.pageSize} loading={p.loading} onPageChange={p.onPageChange} onPageSizeChange={p.onPageSizeChange} />
        </ListPager>
      </ListCard>
    </DeskPage>
  );
}
