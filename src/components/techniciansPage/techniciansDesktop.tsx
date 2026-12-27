"use client";

import { DeskPage } from "@/components/desktopParts";
import { statusLabel } from "@/lib/statusLabels";
import { Badge } from "@ui/components/badge";
import { CopyButton } from "@ui/components/copyButton";
import { Input } from "@ui/components/input";
import { Pagination } from "@ui/components/pagination";
import { NameLink, TwoLine } from "@ui/components/twoLine";
import { CheckIcon, PencilIcon, SearchIcon, Trash2Icon, XIcon, WrenchIcon } from "@ui/icons";
import type { ColumnDef } from "@ui/patterns/dataTable";
import { EmptyState } from "@ui/patterns/emptyState";
import { ListTable } from "@ui/patterns/enterpriseTable";
import { ErrorState } from "@ui/patterns/errorState";
import { ListBar, ListCard, ListFoot, ListPager, ListSearch } from "@ui/patterns/listCard";
import { PageHeader } from "@ui/patterns/pageHeader";
import { RowEnd, RowMenu } from "@ui/patterns/rowMenu";
import { PhoneCell, Tags } from "./techniciansDesktop.styled";
import type { Technician } from "./techniciansPage.types";

export interface TechniciansDesktopProps {
  technicians: Technician[];
  total: number;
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
  onEdit: (t: Technician) => void;
  onToggle: (t: Technician) => void;
  onDelete: (t: Technician) => void;
}

/** "98490 33120" */
const spacedPhone = (phone: string) => phone.replace(/^(\d{5})(\d{5})$/, "$1 $2");

/** Mechanics from 768px: who they are, how to reach them and what they work on. */
export function TechniciansDesktop(p: TechniciansDesktopProps) {
  const columns: ColumnDef<Technician>[] = [
    {
      key: "name",
      header: "Mechanic",
      width: 280,
      cell: (t) => (
        <TwoLine
          strong
          top={
            p.canManage ? (
              <NameLink onClick={() => p.onEdit(t)} data-testid={`technician-open-${t.id}`}>
                {t.name}
              </NameLink>
            ) : (
              t.name
            )
          }
          sub={t.location?.trim()}
        />
      ),
    },
    {
      key: "phone",
      header: "Phone",
      width: 180,
      cell: (t) =>
        t.phone ? (
          <PhoneCell>
            {spacedPhone(t.phone)}
            <CopyButton value={t.phone} label="Copy number" />
          </PhoneCell>
        ) : (
          "—"
        ),
    },
    {
      key: "works",
      header: "Works on",
      width: 300,
      cell: (t) =>
        t.specializations.length ? (
          <Tags>
            {t.specializations.map((s) => (
              <Badge key={s} variant="secondary">
                {s}
              </Badge>
            ))}
          </Tags>
        ) : (
          "—"
        ),
    },
    {
      key: "actions",
      header: "",
      align: "right",
      width: 150,
      cell: (t) => {
        const off = statusLabel("person", "inactive");
        return (
          <RowEnd>
            {!t.is_active && <Badge variant={off.variant}>{off.label}</Badge>}
            {p.canManage && (
              <RowMenu
                name={t.name}
                data-testid={`technician-more-${t.id}`}
                items={[
                  { key: "edit", label: "Edit details", icon: <PencilIcon size={16} />, onSelect: () => p.onEdit(t), "data-testid": `technicians-edit-btn-${t.id}` },
                  { key: "status", label: t.is_active ? "Mark not active" : "Mark active", icon: t.is_active ? <XIcon size={16} /> : <CheckIcon size={16} />, onSelect: () => p.onToggle(t), "data-testid": `technicians-toggle-status-btn-${t.id}` },
                  { key: "delete", label: "Delete mechanic", icon: <Trash2Icon size={16} />, tone: "danger", onSelect: () => p.onDelete(t), "data-testid": `technicians-delete-btn-${t.id}` },
                ]}
              />
            )}
          </RowEnd>
        );
      },
    },
  ];
  const looking = p.search.trim();

  return (
    <DeskPage>
      <PageHeader title="Mechanics" primaryAction={p.canAdd ? { label: "Add mechanic", testId: "technicians-add-btn", onClick: p.onAdd } : undefined} />
      <ListCard>
        <ListBar>
          <ListSearch>
            <Input
              type="search"
              data-testid="technicians-search-input"
              aria-label="Name, phone or place"
              placeholder="Name, phone or place"
              value={p.search}
              onChange={(e) => p.onSearch(e.target.value)}
              icon={<SearchIcon size={16} />}
              clearable
              clearLabel="Clear search"
              onClear={p.onClearSearch}
            />
          </ListSearch>
        </ListBar>
        {p.error ? (
          <ErrorState title="Mechanics did not load" description={p.error} onRetry={p.onRetry} retrying={p.loading} />
        ) : !p.loading && p.technicians.length === 0 ? (
          looking ? (
            <EmptyState title={`No mechanic matches “${looking}”`} description="Check the spelling, or try a part of the name." actionLabel="Clear search" onAction={p.onClearSearch} />
          ) : (
            <EmptyState icon={WrenchIcon} title="No mechanics yet" description="Add the mechanics who repair your vehicles." actionLabel={p.canAdd ? "Add mechanic" : undefined} onAction={p.onAdd} />
          )
        ) : (
          <ListTable caption="Mechanics" columns={columns} data={p.technicians} rowKey={(t) => String(t.id)} loading={p.loading} showActions={false} />
        )}
        {p.total > 0 && !p.error && <ListFoot>{p.total === 1 ? "1 mechanic" : `${p.total} mechanics`}</ListFoot>}
        <ListPager total={p.total}>
          <Pagination page={p.page} totalCount={p.total} pageSize={p.pageSize} loading={p.loading} onPageChange={p.onPageChange} onPageSizeChange={p.onPageSizeChange} />
        </ListPager>
      </ListCard>
    </DeskPage>
  );
}
