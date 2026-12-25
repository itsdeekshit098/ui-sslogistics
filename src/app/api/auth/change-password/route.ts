import { createClient } from "@/utils/supabase/server";
import { supabaseAdmin } from "@/lib/supabase";
import { AuthUnavailableError, isAuthOutage } from "@/lib/authOutage";
import { apiError, apiSuccess, handleApiError, readJsonObject, serverError } from "@/lib/apiResponse";
import { newPasswordProblem } from "@/lib/passwordRules";

/**
 * POST /api/auth/change-password  { password }
 *
 * Someone signed in with a first password an admin gave them chooses their
 * own. Until they do, the middleware refuses everything else. It only works in
 * that state: any other password is changed by an admin, so a phone left open
 * can't be used to lock its owner out.
 */
export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();
    if (isAuthOutage(userError)) throw new AuthUnavailableError();
    if (!user) return apiError("Not authenticated", 401, "SESSION_INVALID");
    if (user.app_metadata?.must_change_password !== true) {
      return apiError("Ask an admin to change your password", 403);
    }

    const body = await readJsonObject(req);
    if (!body) return apiError("Invalid request body", 400);
    const problem = newPasswordProblem(body.password);
    if (problem) return apiError(problem, 400);

    const { error } = await supabase.auth.updateUser({ password: body.password as string });
    if (error) {
      if (error.code === "same_password") {
        return apiError("Choose a password different from the one you were given", 400);
      }
      if (error.code === "weak_password") {
        return apiError("This password is too easy to guess. Try a longer one, with letters and numbers.", 400);
      }
      if (error.code === "reauthentication_needed") {
        return apiError("Sign out, sign in again, then choose your password", 400);
      }
      return serverError(error, { op: "choose own password" });
    }

    // Supabase keeps the flag's other neighbours (role): it merges app_metadata.
    const clear = () =>
      supabaseAdmin.auth.admin.updateUserById(user.id, { app_metadata: { must_change_password: false } });
    let { error: flagError } = await clear();
    if (flagError) ({ error: flagError } = await clear());
    if (flagError) return serverError(flagError, { op: "clear first password" }, "Your password was changed, but we couldn't finish. Choose another one to try again.");

    // New cookies, so the middleware looks this person up afresh instead of
    // answering from the few seconds it remembers them for.
    await supabase.auth.refreshSession();

    return apiSuccess(null, "Password saved");
  } catch (err: unknown) {
    return handleApiError(err);
  }
}
