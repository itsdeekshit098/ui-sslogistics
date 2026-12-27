"use client";

import { NumberPlate } from "@ui/components/numberPlate";
import { DataTable, type RowAction } from "@ui/patterns/dataTable";
import { PencilIcon, Trash2Icon, TruckIcon, UserIcon } from "@ui/icons";
import { describeDeployment } from "@/components/clientsPage/clientsPage.utils";
import type { ClientContact, ClientDeployment } from "@/components/clientsPage/clientsPage.types";
import { Inline } from "@/components/phoneList";
import { ListRow } from "@ui/mobile/listRow";
import { telHref } from "@/lib/format";
import { contactRoleLine, deploymentTermsLine, deploymentTitle } from "./clientTabsPhone.utils";

interface TabProps<T> {
  rows: T[];
  canManage: boolean;
  onEdit: (row: T) => void;
  onRemove: (row: T) => void;
}

function actions<T>(name: (row: T) => string, onEdit: (row: T) => void, onRemove: (row: T) => void): RowAction<T>[] {
  return [
    { key: "edit", label: (row) => `Edit ${name(row)}`, icon: <PencilIcon size={16} />, onClick: onEdit },
    { key: "remove", label: (row) => `Remove ${name(row)}`, icon: <Trash2Icon size={16} />, variant: "danger", onClick: onRemove },
  ];
}

/** A company's people on a phone: one row each with a call button; tapping a row offers edit and remove. */
export function ClientContactsPhone({ rows, canManage, onEdit, onRemove }: TabProps<ClientContact>) {
  return (
    <DataTable
      columns={[{ key: "name", header: "Contact", cell: (c: ClientContact) => c.name }]}
      data={rows}
      rowKey={(c) => c.id}
      showActions={canManage}
      rowActions={canManage ? actions((c) => c.name, onEdit, onRemove) : undefined}
      mobileCard={(c) => (
        <ListRow
          variant="bare"
          testId={`client-contact-${c.id}`}
          icon={<UserIcon size={20} />}
          title={c.name}
          lines={[contactRoleLine(c), c.alt_phone && `Also ${c.alt_phone}`, c.email]}
          badge={c.is_primary ? { label: "Main contact", variant: "secondary" } : null}
          callHref={telHref(c.phone)}
          callLabel={c.name}
        />
      )}
    />
  );
}

/** The vehicles running for a client on a phone: plate or type, what it is, its rate and dates. */
export function ClientVehiclesPhone({ rows, canManage, onEdit, onRemove }: TabProps<ClientDeployment>) {
  return (
    <DataTable
      columns={[{ key: "vehicle", header: "Vehicle", cell: (d: ClientDeployment) => deploymentTitle(d) }]}
      data={rows}
      rowKey={(d) => d.id}
      showActions={canManage}
      rowActions={canManage ? actions(deploymentTitle, onEdit, onRemove) : undefined}
      mobileCard={(d) => (
        <ListRow
          variant="bare"
          testId={`client-deployment-${d.id}`}
          icon={<TruckIcon size={20} />}
          tone={d.is_active ? "success" : "neutral"}
          title={
            d.vehicles?.vehicle_number ? (
              <Inline>
                <NumberPlate>{d.vehicles.vehicle_number}</NumberPlate>
              </Inline>
            ) : (
              deploymentTitle(d)
            )
          }
          lines={[describeDeployment(d), deploymentTermsLine(d)]}
          badge={
            !d.is_active
              ? { label: "Ended", variant: "secondary" }
              : !d.vehicle_id
                ? { label: "Not in fleet", variant: "outline" }
                : null
          }
        />
      )}
    />
  );
}
