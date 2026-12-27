"use client";

import { useRouter } from "next/navigation";
import { DeskPage } from "@/components/desktopParts";
import { PhoneCell } from "@/components/techniciansPage/techniciansDesktop.styled";
import { statusLabel } from "@/lib/statusLabels";
import { Badge } from "@ui/components/badge";
import { Button } from "@ui/components/button";
import { CopyButton } from "@ui/components/copyButton";
import { Input } from "@ui/components/input";
import { Pagination } from "@ui/components/pagination";
import { NameLink, TwoLine } from "@ui/components/twoLine";
import { PencilIcon, SearchIcon, SmartphoneIcon, Trash2Icon, WalletIcon, XIcon } from "@ui/icons";
import { FilterChips } from "@ui/mobile/filterChips";
import type { ColumnDef } from "@ui/patterns/dataTable";
import { EmptyState } from "@ui/patterns/emptyState";
import { ListTable } from "@ui/patterns/enterpriseTable";
import { ErrorState } from "@ui/patterns/errorState";
import { ListBar, ListCard, ListFoot, ListPager, ListSearch } from "@ui/patterns/listCard";
import { PageHeader } from "@ui/patterns/pageHeader";
import { RowEnd, RowMenu } from "@ui/patterns/rowMenu";
import { spacedPhone } from "./driverPhoneRow.utils";
import type { Driver } from "./driversPage.types";

export type DriverChip = "active" | "inactive";
export type DriverCounts = Record<DriverChip, number>;

export interface DriversDesktopProps {
  drivers: Driver[];
  total: number;
  counts?: DriverCounts;
  chip: DriverChip;
  onChip: (chip: DriverChip) => void;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  search: string;
  onSearch: (text: string) => void;
  onClearSearch: () => void;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  canAdd: boolean;
  canManage: boolean;
  onAdd: () => void;
  onEdit: (d: Driver) => void;
  onLogin: (d: Driver) => void;
  /** Marks active at once; not active is asked about first. */
  onToggle: (d: Driver) => void;
  onDelete: (d: Driver) => void;
}

/** Drivers from 768px, the active ones first; those who left are behind the second chip. */
export function DriversDesktop(p: DriversDesktopProps) {
  const router = useRouter();
  const looking = p.search.trim();
  const noLogin = statusLabel("person", "inactive").variant;
  const columns: ColumnDef<Driver>[] = [
    {
      key: "name",
      header: "Driver",
      width: 260,
      cell: (d) => (
        <TwoLine
          strong
          top={
            p.canManage ? (
              <NameLink onClick={() => p.onEdit(d)} data-testid={`drivers-open-${d.id}`}>
                {d.name}
              </NameLink>
            ) : (
              d.name
            )
          }
          sub={d.place}
        />
      ),
    },
    {
      key: "phone",
      header: "Phone",
      width: 180,
      cell: (d) =>
        d.phone ? (
          <PhoneCell>
            {spacedPhone(d.phone)}
            <CopyButton value={d.phone} label="Copy number" />
          </PhoneCell>
        ) : (
          "Not added"
        ),
    },
    { key: "licence", header: "Licence", width: 190, cell: (d) => d.dl_number || "Not added" },
  ];
  if (p.canManage) {
    columns.push({
      key: "login",
      header: "App login",
      width: 140,
      cell: (d) => <Badge variant={d.has_login && d.is_active ? "success-subtle" : noLogin}>{d.has_login ? (d.is_active ? "Can sign in" : "Turned off") : "No login"}</Badge>,
    });
    columns.push({
      key: "actions",
      header: "",
      align: "right",
      width: 190,
      cell: (d) => (
        <RowEnd>
          {!d.is_active ? (
            <Button variant="outline" onClick={() => p.onToggle(d)} data-testid={`drivers-toggle-status-btn-${d.id}`}>
              Make active
            </Button>
          ) : (
            !d.phone && (
              <Button variant="outline" onClick={() => p.onEdit(d)}>
                Add phone
              </Button>
            )
          )}
          <RowMenu
            name={d.name}
            data-testid={`drivers-more-${d.id}`}
            items={[
              { key: "edit", label: "Edit details", icon: <PencilIcon size={16} />, onSelect: () => p.onEdit(d), "data-testid": `drivers-edit-btn-${d.id}` },
              (d.is_active || d.has_login) && { key: "login", label: "App login", icon: <SmartphoneIcon size={16} />, onSelect: () => p.onLogin(d), "data-testid": `drivers-login-btn-${d.id}` },
              d.is_active && { key: "salary", label: "Salary", icon: <WalletIcon size={16} />, onSelect: () => router.push(`/admin/salaries?driver=${d.id}`) },
              d.is_active && { key: "status", label: "Mark not active", icon: <XIcon size={16} />, onSelect: () => p.onToggle(d), "data-testid": `drivers-toggle-status-btn-${d.id}` },
              { key: "delete", label: "Delete driver", icon: <Trash2Icon size={16} />, tone: "danger", onSelect: () => p.onDelete(d), "data-testid": `drivers-delete-btn-${d.id}` },
            ]}
          />
        </RowEnd>
      ),
    });
  }

  const other: DriverChip = p.chip === "active" ? "inactive" : "active";
  const elsewhere = p.counts?.[other] ?? 0;
  return (
    <DeskPage>
      <PageHeader title="Drivers" primaryAction={p.canAdd ? { label: "Add driver", testId: "drivers-add-btn", onClick: p.onAdd } : undefined} />
      <ListCard>
        <ListBar
          tools={
            <ListSearch wide>
              <Input
                type="search"
                data-testid="drivers-search-input"
                aria-label="Name, phone, place or licence"
                placeholder="Name, phone, place or licence"
                value={p.search}
                onChange={(e) => p.onSearch(e.target.value)}
                icon={<SearchIcon size={16} />}
                clearable
                clearLabel="Clear search"
                onClear={p.onClearSearch}
              />
            </ListSearch>
          }
        >
          <FilterChips
            label="Drivers"
            testIdPrefix="drivers-chip"
            value={p.chip}
            onChange={p.onChip}
            items={[
              { key: "active", label: "Active", count: p.counts?.active },
              { key: "inactive", label: "Not active", count: p.counts?.inactive },
            ]}
          />
        </ListBar>
        {p.error ? (
          <ErrorState title="Drivers did not load" description={p.error} onRetry={p.onRetry} retrying={p.loading} />
        ) : !p.loading && p.drivers.length === 0 ? (
          looking && elsewhere > 0 ? (
            <EmptyState
              title={`No ${p.chip === "active" ? "active driver" : "driver who left"} matches “${looking}”`}
              description={`${elsewhere} ${other === "active" ? "active" : "not active"} ${elsewhere === 1 ? "driver does" : "drivers do"}.`}
              actionLabel={other === "active" ? "Show active" : "Show not active"}
              onAction={() => p.onChip(other)}
            />
          ) : looking ? (
            <EmptyState title={`No driver matches “${looking}”`} description="Check the spelling, or try a part of the name." actionLabel="Clear search" onAction={p.onClearSearch} />
          ) : p.chip === "inactive" ? (
            <EmptyState title="Everyone is active" description="Drivers you mark not active are kept here, with their history." />
          ) : (
            <EmptyState title="No drivers yet" description="Only a name is needed to add the first one." actionLabel={p.canAdd ? "Add driver" : undefined} onAction={p.onAdd} />
          )
        ) : (
          <ListTable caption={p.chip === "active" ? "Drivers" : "Drivers who are not active"} columns={columns} data={p.drivers} rowKey={(d) => String(d.id)} loading={p.loading} showActions={false} />
        )}
        {p.chip === "inactive" && p.total > 0 && !p.error && <ListFoot>They keep their history, and do not show in trips, attendance or diesel.</ListFoot>}
        <ListPager total={p.total}>
          <Pagination page={p.page} totalCount={p.total} pageSize={p.pageSize} loading={p.loading} onPageChange={p.onPageChange} onPageSizeChange={p.onPageSizeChange} />
        </ListPager>
      </ListCard>
    </DeskPage>
  );
}
