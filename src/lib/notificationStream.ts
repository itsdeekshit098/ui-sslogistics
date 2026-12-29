/**
 * The live notifications stream, one connection however many parts of the page
 * listen: Chrome allows six per site, and each open page already holds one for
 * maintenance.
 */
interface Listener {
  /** Each new notification, as its saved row. */
  onRow: (row: unknown) => void;
  /** Connected, or connected again after a drop: anything in between was missed. */
  onOpen?: () => void;
}

const listeners = new Set<Listener>();
let source: EventSource | null = null;

export function listenForNotifications(listener: Listener): () => void {
  listeners.add(listener);
  if (!source) {
    source = new EventSource("/api/notifications/stream");
    source.addEventListener("notification", (event) => {
      const row: unknown = JSON.parse((event as MessageEvent).data);
      listeners.forEach((l) => l.onRow(row));
    });
    source.onopen = () => listeners.forEach((l) => l.onOpen?.());
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;
    source?.close();
    source = null;
  };
}
