const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/**
 * Why a client can't be deleted, in a line for the client page's menu, or null
 * when they can. The same gates as `DELETE /api/clients`: any statement entry
 * (undone ones too), then contacts and vehicles.
 */
export function deleteBlock({ entries, contacts, vehicles }: { entries: number; contacts: number; vehicles: number }): string | null {
  if (entries > 0) return "Not possible: there are bills or payments";
  const attached = [contacts > 0 && count(contacts, "contact", "contacts"), vehicles > 0 && count(vehicles, "vehicle", "vehicles")].filter(Boolean);
  return attached.length > 0 ? `Not possible until you remove the ${attached.join(" and ")}` : null;
}
