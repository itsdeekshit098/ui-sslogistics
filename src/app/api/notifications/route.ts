import { parsePageParams } from "@/lib/pagination";
import { supabaseAdmin } from "@/lib/supabase";
import { requireUserAuth } from "@/lib/auth";
import { apiSuccess, handleApiError, serverError } from "@/lib/apiResponse";

// ─── GET — List the caller's notifications (paginated) + unread count ───
export async function GET(req: Request) {
  try {
    const authUser = await requireUserAuth();

    const { searchParams } = new URL(req.url);
    const { from, to } = parsePageParams(searchParams, {
      defaultPageSize: 20,
      maxPageSize: 100,
      sizeParam: "pageSize",
    });


    const { data, error, count } = await supabaseAdmin
      .from("notifications")
      .select("*", { count: "exact" })
      .eq("user_id", authUser.id)
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error) {
      return serverError(error);
    }

    const { count: unreadCount, error: unreadError } = await supabaseAdmin
      .from("notifications")
      .select("*", { count: "exact", head: true })
      .eq("user_id", authUser.id)
      .is("read_at", null);

    if (unreadError) {
      return serverError(unreadError);
    }

    return apiSuccess({ data: data ?? [], total: count ?? 0, unreadCount: unreadCount ?? 0 });
  } catch (err: unknown) {
    return handleApiError(err);
  }
}
