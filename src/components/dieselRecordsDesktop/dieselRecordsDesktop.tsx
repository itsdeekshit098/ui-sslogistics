"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { DieselRecordWithVehicle } from "@/app/admin/diesel-records/dieselRecords.types";
import type { VehicleDieselTotals } from "@/app/api/diesel-records/diesel.totals";
import { DeskPage, StatGrid } from "@/components/desktopParts";
import type { VehicleSummary } from "@/store/vehiclesSlice";
import { formatCurrency, formatDate } from "@/lib/format";
import { useVehicleLabel } from "@/hooks/useVehicleLabel";
import { vehicleKeywords } from "@/lib/vehicleLabel";
import { Badge } from "@ui/components/badge";
import { Button } from "@ui/components/button";
import { Combobox } from "@ui/components/combobox";
import { Modal } from "@ui/components/modal";
import { Pagination } from "@ui/components/pagination";
import { Text } from "@ui/components/text";
import { NameLink, TwoLine } from "@ui/components/twoLine";
import { DownloadIcon, FileTextIcon, FuelIcon, PencilIcon, Trash2Icon } from "@ui/icons";
import type { ColumnDef } from "@ui/patterns/dataTable";
import { EmptyState } from "@ui/patterns/emptyState";
import { ListTable } from "@ui/patterns/enterpriseTable";
import { ErrorState } from "@ui/patterns/errorState";
import { ListBar, ListCard, ListPager, ListSearch } from "@ui/patterns/listCard";
import { PageHeader } from "@ui/patterns/pageHeader";
import { FigureLines } from "@ui/patterns/recordParts";
import { RowEnd, RowMenu } from "@ui/patterns/rowMenu";
import { StatCard } from "@ui/patterns/statCard";
import { plateText } from "@ui/utils/spacedPlate";
import { fillFacts, kilometres, litres, litresProblem, mileageCell } from "./dieselRecordsDesktop.utils";
import { Mileage, OneLine } from "./dieselRecordsDesktop.styled";

export interface DieselRecordsDesktopProps {
  vehicles: VehicleSummary[];
  vehiclesLoading: boolean;
  vehicleEmptyMessage: string;
  /** The one vehicle being looked at, or "" for all of them. */
  vehicleId: string;
  onVehicle: (id: string) => void;
  records: DieselRecordWithVehicle[];
  totals?: VehicleDieselTotals;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  /** Admin: edit and delete. */
  canManage: boolean;
  /** Admin and staff: the file, and vehicles' own pages. */
  canExport: boolean;
  exporting: boolean;
  onExport: () => void;
  onAdd: () => void;
  onEdit: (r: DieselRecordWithVehicle) => void;
  onDelete: (r: DieselRecordWithVehicle) => void;
}

/** Diesel from 768px: every fill in one table, or one vehicle's with its averages above. */
export function DieselRecordsDesktop(p: DieselRecordsDesktopProps) {
  const labelVehicle = useVehicleLabel();
  const router = useRouter();
  const [open, setOpen] = useState<DieselRecordWithVehicle | null>(null);
  const one = p.vehicleId !== "";
  const vehicle = p.vehicles.find((v) => String(v.id) === p.vehicleId);
  const plate = plateText(vehicle?.vehicle_number ?? p.records[0]?.vehicles?.vehicle_number ?? "");
  const waiting = p.loading && !p.totals;

  const columns: ColumnDef<DieselRecordWithVehicle>[] = [
    { key: "date", header: "Date", width: 130, cell: (r) => formatDate(r.fill_date) },
    one
      ? { key: "odometer", header: "Odometer", width: 130, cell: (r) => kilometres(r.current_odo) }
      : {
          key: "vehicle",
          header: "Vehicle",
          width: 180,
          cell: (r) => (
            <TwoLine
              top={
                r.vehicles?.vehicle_number ? (
                  <NameLink onClick={() => p.onVehicle(String(r.vehicle_id))} data-testid={`diesel-vehicle-filter-${r.id}`}>
                    {plateText(r.vehicles.vehicle_number)}
                  </NameLink>
                ) : (
                  "—"
                )
              }
              sub={r.driver_name}
            />
          ),
        },
    // With every vehicle listed, the driver sits under the number to leave room for the figures.
    ...(one ? [{ key: "driver", header: "Driver", width: 170, cell: (r: DieselRecordWithVehicle) => r.driver_name || "—" }] : []),
    { key: "driven", header: "Driven", align: "right", width: 110, cell: (r) => <OneLine>{kilometres(r.distance)}</OneLine> },
    {
      key: "litres",
      header: "Diesel",
      align: "right",
      width: 130,
      cell: (r) => {
        const problem = litresProblem(r);
        return <TwoLine align="right" top={litres(r.fuel_litres)} sub={problem ?? (r.fill_type === "full" ? undefined : "Part tank")} subTone={problem ? "warning" : undefined} />;
      },
    },
    {
      key: "paid",
      header: "Paid",
      align: "right",
      width: 130,
      cell: (r) => <TwoLine align="right" top={formatCurrency(r.amount)} sub={r.price_per_l ? `${formatCurrency(r.price_per_l)} a litre` : undefined} />,
    },
    {
      key: "kml",
      header: "Mileage",
      align: "right",
      width: 210,
      cell: (r) => {
        const { text, low } = mileageCell(r);
        return (
          <Mileage>
            {low && <Badge variant="warning">Below usual</Badge>}
            <Text>{text}</Text>
          </Mileage>
        );
      },
    },
    {
      key: "actions",
      header: "",
      align: "right",
      width: 70,
      cell: (r) => (
        <RowEnd>
          <RowMenu
            name={`fill of ${formatDate(r.fill_date)}`}
            data-testid={`diesel-more-${r.id}`}
            items={[
              { key: "details", label: "Details", icon: <FileTextIcon size={16} />, onSelect: () => setOpen(r), "data-testid": `diesel-details-btn-${r.id}` },
              p.canManage && { key: "edit", label: "Edit fill", icon: <PencilIcon size={16} />, onSelect: () => p.onEdit(r), "data-testid": `diesel-desktop-edit-btn-${r.id}` },
              p.canManage && {
                key: "delete",
                label: "Delete fill",
                icon: <Trash2Icon size={16} />,
                tone: "danger" as const,
                onSelect: () => p.onDelete(r),
                "data-testid": `diesel-desktop-delete-btn-${r.id}`,
              },
            ]}
          />
        </RowEnd>
      ),
    },
  ];

  return (
    <DeskPage>
      <PageHeader
        backHref={one ? "/admin/diesel-records" : undefined}
        backLabel="All diesel"
        title={one ? `Diesel · ${plate}` : "Diesel"}
        description={
          one
            ? [vehicle && [vehicle.company, vehicle.model].filter(Boolean).join(" "), vehicle?.expected_kml ? `Usually gives ${vehicle.expected_kml} km/L` : null].filter(Boolean).join(" · ") || undefined
            : "Every fill, newest first. Mileage is worked out between two full tanks."
        }
        actions={
          <>
            {p.canExport && (
              <Button variant="outline" icon={<DownloadIcon size={16} />} onClick={p.onExport} loading={p.exporting} data-testid="diesel-export-btn">
                Export
              </Button>
            )}
            {one && p.canExport && (
              <Button variant="outline" onClick={() => router.push(`/admin/vehicles/${p.vehicleId}`)}>
                Vehicle page
              </Button>
            )}
          </>
        }
        primaryAction={{ label: "Add diesel", testId: "admin-diesel-add-btn", onClick: p.onAdd, disabled: p.vehiclesLoading }}
      />

      {one && (
        <StatGrid $columns={3} data-testid="diesel-vehicle-totals">
          <StatCard icon={null} loading={waiting} title="Average mileage" value={p.totals?.average_kml != null ? `${p.totals.average_kml.toFixed(2)} km/L` : "—"} subtext={p.totals?.average_kml != null ? "Between full tanks" : "Needs two full tanks"} />
          <StatCard icon={null} loading={waiting} title="Diesel" value={litres(p.totals?.litres ?? 0)} subtext={p.total === 1 ? "1 fill" : `${p.total} fills`} />
          <StatCard icon={null} loading={waiting} title="Paid" value={formatCurrency(p.totals?.amount ?? 0)} subtext={p.totals?.since ? `Since ${formatDate(p.totals.since)}` : undefined} />
        </StatGrid>
      )}

      <ListCard>
        {!one && (
          <ListBar>
            <ListSearch>
              <Combobox
                id="diesel-records-vehicle"
                data-testid="diesel-records-vehicle-typeahead"
                aria-label="Vehicle number"
                options={p.vehicles}
                value=""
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
        )}
        {p.error ? (
          <ErrorState title="Diesel did not load" onRetry={p.onRetry} retrying={p.loading} />
        ) : !p.loading && p.records.length === 0 ? (
          <EmptyState
            icon={FuelIcon}
            title={one ? "No diesel for this vehicle yet" : "No diesel yet"}
            description="Add the first fill. Mileage shows after the second full tank."
            actionLabel="Add diesel"
            onAction={p.onAdd}
          />
        ) : (
          <ListTable caption="Diesel fills" columns={columns} data={p.records} rowKey={(r) => String(r.id)} loading={p.loading} showActions={false} />
        )}
        <ListPager total={p.total}>
          <Pagination page={p.page} totalCount={p.total} pageSize={p.pageSize} loading={p.loading} pageSizeOptions={[10, 20, 50, 100]} onPageChange={p.onPageChange} onPageSizeChange={p.onPageSizeChange} />
        </ListPager>
      </ListCard>

      <Modal
        open={open !== null}
        onOpenChange={(next) => !next && setOpen(null)}
        title={open?.vehicles?.vehicle_number ? `Diesel · ${plateText(open.vehicles.vehicle_number)}` : "Diesel"}
        width={520}
        secondaryAction={{ label: "Close" }}
      >
        {open && <FigureLines lines={fillFacts(open)} />}
      </Modal>
    </DeskPage>
  );
}

