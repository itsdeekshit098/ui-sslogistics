import { formatCurrency, formatDayMonth } from "@/lib/format";
import { describeDeployment } from "@/components/clientsPage/clientsPage.utils";
import type { ClientContact, ClientDeployment } from "@/components/clientsPage/clientsPage.types";

/** What a contact does there: "Accounts · Manager". */
export function contactRoleLine(contact: Pick<ClientContact, "role" | "designation">): string {
  return [contact.role, contact.designation].filter(Boolean).join(" · ");
}

/** A deployment's title: its plate, or "2 × Bus" when it isn't one of our vehicles. */
export function deploymentTitle(d: ClientDeployment): string {
  return d.vehicles?.vehicle_number ?? `${d.quantity} × ${describeDeployment(d).split(" · ")[0]}`;
}

/** The rate and dates of a deployment: "₹45,000 a month · from 1 Dec", "1 Dec to 3 Mar". */
export function deploymentTermsLine(d: Pick<ClientDeployment, "monthly_rate" | "start_date" | "end_date">): string {
  const rate = d.monthly_rate != null ? `${formatCurrency(d.monthly_rate)} a month` : null;
  const dates =
    d.start_date && d.end_date
      ? `${formatDayMonth(d.start_date)} to ${formatDayMonth(d.end_date)}`
      : d.start_date
        ? `from ${formatDayMonth(d.start_date)}`
        : d.end_date
          ? `until ${formatDayMonth(d.end_date)}`
          : null;
  return [rate, dates].filter(Boolean).join(" · ");
}
