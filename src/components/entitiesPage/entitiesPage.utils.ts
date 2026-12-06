import { getEntityKindLabel, type Entity } from "./entitiesPage.types";

/** Under a firm or person on a phone: what it is and how many of our vehicles are in its name. */
export function entityLine(entity: Pick<Entity, "entity_kind" | "vehicle_count">): string {
  const n = entity.vehicle_count ?? 0;
  const vehicles = n === 0 ? "no vehicles" : n === 1 ? "1 vehicle" : `${n} vehicles`;
  return `${getEntityKindLabel(entity.entity_kind)} · ${vehicles}`;
}
