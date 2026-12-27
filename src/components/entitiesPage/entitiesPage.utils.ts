import type { EntityUsage } from "@/app/api/entities/entityUsage";
import { countWords, listWords } from "@/components/clientsPage/clientsDesktop.utils";
import { getEntityKindLabel, type Entity } from "./entitiesPage.types";

/** Under a firm or person on a phone: what it is and how many of our vehicles are in its name. */
export function entityLine(entity: Pick<Entity, "entity_kind" | "vehicle_count">): string {
  const n = entity.vehicle_count ?? 0;
  const vehicles = n === 0 ? "no vehicles" : n === 1 ? "1 vehicle" : `${n} vehicles`;
  return `${getEntityKindLabel(entity.entity_kind)} · ${vehicles}`;
}

/** What still uses a firm or person: "2 vehicles, 3 loans and a bank account", or "" for nothing. */
export function usageWords(usage: EntityUsage): string {
  return listWords(
    [
      countWords(usage.vehicles, "vehicle"),
      countWords(usage.loans, "loan"),
      countWords(usage.fundings, "private loan"),
      countWords(usage.bankAccounts, "bank account"),
      countWords(usage.clients, "client account"),
      countWords(usage.firms, "firm that belongs to them", "firms that belong to them"),
    ].filter((words): words is string => words !== null),
  );
}
