"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import type { DieselRecord } from "@/app/admin/diesel-records/dieselRecords.types";
import type { Loan } from "@/components/loansPage/loansPage.types";
import { RowsSkeleton } from "@/components/rowsSkeleton";
import type { RepairRecordWithVehicle } from "@/components/repairRecordsPage/repairRecordsPage.types";
import { desktopPhase, shortSpan } from "@/components/tripBookingsPage/tripBookingsDesktop.utils";
import { tripPhase } from "@/components/tripBookingsPage/tripBookingsPhone.utils";
import type { TripBookingWithDetails } from "@/components/tripBookingsPage/tripBookingsPage.types";
import { daysAway } from "@/components/vehiclesPage/vehiclePapersDesktop.utils";
import { getOwnerTypeLabel, getVehicleSubDetail, getVehicleTypeLabel } from "@/components/vehiclesPage/vehiclesPage.utils";
import { FUEL_TYPES, type Vehicle } from "@/components/vehiclesPage/vehiclesPage.types";
import { todayInIndia } from "@/lib/dateOnly";
import { DATED_PAPERS } from "@/lib/datedPapers";
import { formatCurrency, formatDate, labelFromCode } from "@/lib/format";
import { statusLabel } from "@/lib/statusLabels";
import { Badge } from "@ui/components/badge";
import { Button } from "@ui/components/button";
import { Skeleton } from "@ui/components/skeleton";
import { TwoLine } from "@ui/components/twoLine";
import { FuelIcon, GridIcon, PencilIcon, PlusIcon, Trash2Icon, WrenchIcon } from "@ui/icons";
import type { ColumnDef } from "@ui/patterns/dataTable";
import { ListTable } from "@ui/patterns/enterpriseTable";
import { ErrorState } from "@ui/patterns/errorState";
import { ListBody, ListCard, ListHead } from "@ui/patterns/listCard";
import { PageHeader } from "@ui/patterns/pageHeader";
import { FigureLines } from "@ui/patterns/recordParts";
import { RowMenu } from "@ui/patterns/rowMenu";
import { plateText } from "@ui/utils/spacedPlate";
import { papersCard, shortDay } from "./vehicleDetailPhone.utils";
import { BarPart, Column, Columns, DeskPage, Missing, MissingButtons, MoreLink, NextLine, PaperBar, PlainName, Quiet, RowLine, SeeAll, When } from "./vehicleDetailDesktop.styled";

interface Listed<T> {
  data?: { data: T[]; total: number };
  loading: boolean;
  error: string | null;
  reload?: () => void;
}

export interface VehicleDetailDesktopProps {
  vehicle: Vehicle | undefined;
  loading: boolean;
  diesel: Listed<DieselRecord>;
  repairs: Listed<RepairRecordWithVehicle> & { data?: { summary?: { totalCost: number; openCount: number } } };
  trips: Listed<TripBookingWithDetails>;
  loans: Listed<Loan>;
  seesMoney: boolean;
  /** Admin and staff: papers, diesel and repairs. */
  canEdit: boolean;
  onPaper: (key: string) => void;
  onAllPapers: () => void;
  onPhotos: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  /** Admins: marks an open repair fixed. */
  onMarkFixed?: (repair: RepairRecordWithVehicle) => void;
}

/** One card of the page: loading, could not load, nothing yet, or the rows. */
function Part<T>({ title, list, link, empty, children }: { title: string; list: Listed<T>; link?: ReactNode; empty: string; children: (rows: T[]) => ReactNode }) {
  const rows = list.data?.data ?? [];
  return (
    <ListCard data-testid={`vehicle-history-${title.toLowerCase()}`} aria-label={title}>
      <ListHead title={title} action={link} plain />
      {list.loading ? (
        <ListBody>
          <RowsSkeleton rows={3} />
        </ListBody>
      ) : list.error ? (
        <ErrorState title={`${title} did not load`} description={list.error} onRetry={() => list.reload?.()} />
      ) : (
        <ListBody>{rows.length === 0 ? <Quiet>{empty}</Quiet> : children(rows)}</ListBody>
      )}
    </ListCard>
  );
}

/** One vehicle from 768px: its papers, loan and facts on the left, its diesel, trips and repairs on the right. */
export function VehicleDetailDesktop(p: VehicleDetailDesktopProps) {
  const router = useRouter();
  const today = todayInIndia();
  const v = p.vehicle;
  const papers = v ? papersCard(v, today) : null;
  const plate = v ? plateText(v.vehicle_number) : "Vehicle";
  const status = v ? statusLabel("vehicle", v.status.toLowerCase() as "active") : null;
  const make = v ? [v.company, v.model].filter(Boolean).join(" ") : "";
  const summary = papers
    ? papers.allFine
      ? "All six papers are fine"
      : [...papers.counts.map((c) => c.text), papers.fineLine?.split(" · ")[0]].filter(Boolean).join(" · ")
    : "";
  const fullDate = (key: string) => {
    const paper = DATED_PAPERS.find((d) => d.url === key);
    const end = paper && v?.[paper.end];
    return end ? { text: formatDate(end), away: daysAway(end, today) } : null;
  };

  const lastKml = p.diesel.data?.data?.find((r) => r.kml != null)?.kml;
  const spend = p.repairs.data?.summary;
  const fuel = FUEL_TYPES.find((f) => f.value === v?.fuel_type)?.label;

  const fills: ColumnDef<DieselRecord>[] = [
    { key: "date", header: "Date", cell: (r) => <TwoLine top={shortDay(r.fill_date, today)} sub={`${Number(r.current_odo).toLocaleString("en-IN")} km`} /> },
    { key: "litres", header: "Diesel", align: "right", cell: (r) => `${r.fuel_litres} L` },
    { key: "paid", header: "Paid", align: "right", cell: (r) => formatCurrency(r.amount) },
    { key: "kml", header: "Mileage", align: "right", cell: (r) => (r.kml != null ? `${r.kml} km/L` : "—") },
  ];

  return (
    <DeskPage aria-busy={p.loading}>
      <PageHeader
        backHref="/admin/vehicles"
        backLabel="Vehicles"
        title={plate}
        badge={status ? <Badge variant={status.variant}>{status.label}</Badge> : undefined}
        description={v ? [getVehicleTypeLabel(v.vehicle_type), v.seating_capacity ? `${v.seating_capacity} seats` : getVehicleSubDetail(v), make, v.owner_name].filter(Boolean).join(" · ") : undefined}
        actions={
          v && (
            <>
              {p.canEdit && (
                <>
                  <Button variant="outline" icon={<WrenchIcon size={16} />} onClick={() => router.push(`/admin/repair-records?vehicle_id=${v.id}&new=repair`)}>
                    Log a repair
                  </Button>
                  <Button icon={<FuelIcon size={16} />} onClick={() => router.push(`/admin/diesel-records?vehicle_id=${v.id}&new=fill`)}>
                    Add diesel
                  </Button>
                </>
              )}
              <RowMenu
                name={plate}
                data-testid="vehicle-page-more"
                items={[
                  p.onEdit && { key: "edit", label: "Edit details", icon: <PencilIcon size={16} />, onSelect: p.onEdit },
                  p.canEdit && { key: "photos", label: "Photos", icon: <GridIcon size={16} />, onSelect: p.onPhotos },
                  p.onDelete && { key: "delete", label: "Delete vehicle", icon: <Trash2Icon size={16} />, tone: "danger" as const, onSelect: p.onDelete },
                ]}
              />
            </>
          )
        }
      />
      <Columns>
        <Column>
          <ListCard aria-label="Papers" data-testid="vehicle-papers">
            <ListHead title="Papers" plain />
            <ListBody>
              {!papers ? (
                <RowsSkeleton rows={3} />
              ) : (
                <>
                  <Quiet>{summary}</Quiet>
                  <PaperBar aria-hidden="true">
                    {papers.bar.map((state, i) => (
                      <BarPart key={i} $state={state} />
                    ))}
                  </PaperBar>
                  {papers.due.map((paper) => {
                    const when = fullDate(paper.key);
                    return (
                      <RowLine key={paper.key}>
                        <TwoLine strong top={paper.name} sub={`${paper.state === "expired" ? "Ended" : "Ends"} ${when?.away}`} subTone={paper.state === "expired" ? "danger" : "warning"} />
                        <When>{when?.text}</When>
                        {p.canEdit && (
                          <Button size="sm" onClick={() => p.onPaper(paper.key)} aria-label={`Renew ${paper.name}`}>
                            Renew
                          </Button>
                        )}
                      </RowLine>
                    );
                  })}
                  {papers.missing.length > 0 && (
                    <Missing>
                      <PlainName>Not uploaded yet</PlainName>
                      <MissingButtons>
                        {papers.missing.map((paper) =>
                          p.canEdit ? (
                            <Button key={paper.key} size="sm" variant="tonal" icon={<PlusIcon size={16} />} onClick={() => p.onPaper(paper.key)}>
                              {paper.name}
                            </Button>
                          ) : (
                            <Badge key={paper.key} variant="neutral-subtle">
                              {paper.name}
                            </Badge>
                          ),
                        )}
                      </MissingButtons>
                    </Missing>
                  )}
                  <NextLine>
                    <Quiet>{papers.allFine ? papers.allFine.next : papers.fineLine}</Quiet>
                    {p.canEdit && (
                      <SeeAll variant="link" onClick={p.onAllPapers}>
                        See all
                      </SeeAll>
                    )}
                  </NextLine>
                </>
              )}
            </ListBody>
          </ListCard>

          {p.seesMoney && (
            <Part title="Loan" list={p.loans} link={<MoreLink href="/admin/loans">All loans</MoreLink>} empty="No loan on this vehicle.">
              {(rows) =>
                rows.map((l) => {
                  const late = l.balance.overdue_count > 0;
                  const { label, variant } = late ? statusLabel("emi", "overdue") : statusLabel("loan", l.status.toLowerCase() as "active");
                  return (
                    <RowLine key={l.id}>
                      <TwoLine
                        top={<MoreLink href={`/admin/loans/${l.id}`}>{l.lenders?.name ?? labelFromCode(l.loan_type)}</MoreLink>}
                        sub={`EMI ${formatCurrency(l.emi_amount)} · ${formatCurrency(l.balance.outstanding)} left`}
                      />
                      <Badge variant={variant}>{late ? `${l.balance.overdue_count} ${label.toLowerCase()}` : label}</Badge>
                    </RowLine>
                  );
                })
              }
            </Part>
          )}

          <ListCard aria-label="About">
            <ListHead title="About" plain />
            <ListBody>
              {!v ? (
                <Skeleton />
              ) : (
                <FigureLines
                  lines={[
                    { label: "Make and model", value: make || "Not set" },
                    { label: "Owner", value: v.owner_name || (v.owner_type ? getOwnerTypeLabel(v.owner_type) : "Not set") },
                    { label: "Fuel", value: fuel ?? "Not set" },
                    v.tank_capacity != null && { label: "Tank size", value: `${v.tank_capacity} litres` },
                    v.expected_kml != null && { label: "Usual mileage", value: `${v.expected_kml} km/L` },
                    lastKml != null && { label: "Last mileage", value: `${lastKml} km/L`, tone: v.expected_kml && lastKml < v.expected_kml ? "warning" : undefined },
                    Boolean(v.last_service_date) && { label: "Last service", value: formatDate(v.last_service_date!) },
                    spend && spend.totalCost > 0 && { label: "Spent on repairs", value: formatCurrency(spend.totalCost) },
                  ]}
                />
              )}
            </ListBody>
          </ListCard>
        </Column>

        <Column>
          <ListCard aria-label="Diesel" data-testid="vehicle-history-diesel">
            <ListHead
              title="Diesel"
              action={v && p.diesel.data && p.diesel.data.total > 0 ? <MoreLink href={`/admin/diesel-records?vehicle_id=${v.id}`}>{p.diesel.data.total === 1 ? "See the fill" : `All ${p.diesel.data.total} fills`}</MoreLink> : undefined}
              plain={!p.diesel.data?.data.length}
            />
            {p.diesel.loading ? (
              <ListBody>
                <RowsSkeleton rows={3} />
              </ListBody>
            ) : p.diesel.error ? (
              <ErrorState title="Diesel did not load" description={p.diesel.error} onRetry={() => p.diesel.reload?.()} />
            ) : p.diesel.data?.data.length ? (
              <ListTable caption="Diesel" columns={fills} data={p.diesel.data.data} rowKey={(r) => String(r.id)} showActions={false} />
            ) : (
              <ListBody>
                <Quiet>No diesel recorded for this vehicle.</Quiet>
              </ListBody>
            )}
          </ListCard>

          <Part title="Trips" list={p.trips} link={<MoreLink href="/admin/trip-bookings">All trips</MoreLink>} empty="No trips yet.">
            {(rows) =>
              rows.map((t) => {
                const { label, variant } = desktopPhase(tripPhase(t, today));
                return (
                  <RowLine key={t.id}>
                    <TwoLine
                      top={<MoreLink href={`/admin/trip-bookings?id=${t.id}`}>{t.customer_name}</MoreLink>}
                      sub={[shortSpan(t.start_date, t.end_date, today), [t.from_location, t.to_location].filter(Boolean).join(" → ")].filter(Boolean).join(" · ")}
                    />
                    <Badge variant={variant}>{label}</Badge>
                  </RowLine>
                );
              })
            }
          </Part>

          <Part title="Repairs" list={p.repairs} link={<MoreLink href={v ? `/admin/repair-records?vehicle_id=${v.id}` : "/admin/repair-records"}>All repairs</MoreLink>} empty="No repairs recorded for this vehicle.">
            {(rows) =>
              rows.map((r) => {
                const open = r.status === "Open";
                const { label, variant } = statusLabel("repair", open ? "open" : "fixed");
                return (
                  <RowLine key={r.id}>
                    <TwoLine strong top={r.issues.join(", ") || labelFromCode(r.category)} sub={[shortDay(r.repair_date, today), formatCurrency(r.cost), r.technicians?.name].filter(Boolean).join(" · ")} />
                    {open && p.onMarkFixed ? (
                      <Button size="sm" variant="outline" onClick={() => p.onMarkFixed!(r)}>
                        Mark fixed
                      </Button>
                    ) : (
                      <Badge variant={variant}>{label}</Badge>
                    )}
                  </RowLine>
                );
              })
            }
          </Part>
        </Column>
      </Columns>
    </DeskPage>
  );
}
