import { requireStrictAdminAuth } from "@/lib/auth";
import { apiError, apiSuccess, handleApiError, serverError } from "@/lib/apiResponse";
import { parseId } from "../../../loans/loans.utils";
import { entityUsage } from "../../entityUsage";

// What still uses a firm or person, so a screen can say why it can't be
// deleted before anyone tries. The counts are the delete's own.

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireStrictAdminAuth();
    const id = parseId((await params).id);
    if (id === null) return apiError("Invalid entity ID", 400);
    const { error, ...usage } = await entityUsage(id);
    if (error) return serverError(error);
    return apiSuccess(usage);
  } catch (err: unknown) {
    return handleApiError(err);
  }
}
