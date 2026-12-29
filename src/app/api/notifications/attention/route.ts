import { requireUserAuth } from "@/lib/auth";
import { apiSuccess, handleApiError } from "@/lib/apiResponse";
import { canEdit, isAdmin } from "@/lib/routePermissions";
import { getStatusDates } from "@/utils/expiryStatus";
import { byDate, loadEmiItems, loadTripItems, loadVehiclePapers, paperItems, type AttentionItem } from "@/services/attention";
import type { Attention } from "./attention.types";

// The Notifications page's Late and Coming up. Read-only and worked out on
// every call, so a row stays until the job is done, not until it is read.
// Roles as on the pages the rows open: trips and papers for the office, EMIs
// for admins, nothing for drivers.
export async function GET() {
  try {
    const user = await requireUserAuth();
    const { today, cutoff } = getStatusDates();
    if (!canEdit(user.role)) return apiSuccess<Attention>({ today, late: [], coming_up: [], next: null });

    const [vehicles, trips, emis] = await Promise.all([loadVehiclePapers(), loadTripItems(today), isAdmin(user.role) ? loadEmiItems(today) : null]);
    if (vehicles.error) throw vehicles.error;
    const papers = paperItems(vehicles.data ?? [], today, cutoff);

    const later = [papers.later, trips.later, emis?.later].filter((i): i is AttentionItem => !!i).sort(byDate);
    return apiSuccess<Attention>({
      today,
      late: [...papers.late, ...(emis?.late ?? [])].sort(byDate),
      coming_up: [...papers.coming, ...trips.coming, ...(emis?.coming ?? [])].sort(byDate),
      next: later[0] ?? null,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
