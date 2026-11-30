import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { logger } from "@/lib/logger";
import { createClient } from "@/utils/supabase/server";
import { supabaseAdmin } from "@/lib/supabase";
import { apiSuccess, apiError, handleApiError, serverError, readJsonObject } from "@/lib/apiResponse";

/**
 * POST /api/auth/login
 *
 * Accepts { email, password } and authenticates the user
 * via the server-side Supabase client. This keeps the Supabase
 * URL and anon key off the browser entirely.
 *
 * After a successful login, old sessions for this user are revoked
 * so at most one active session exists at a time — except admins,
 * who are allowed 2 concurrent sessions (e.g. web + mobile). The
 * role-based cap is enforced inside the `revoke_old_user_sessions`
 * Supabase RPC, not here.
 */
export async function POST(req: Request) {
  try {
    const body = (await readJsonObject(req)) as Awaited<ReturnType<Request["json"]>>;
    if (!body) return apiError("Invalid request body", 400);
    const { email, password } = body;

    if (!email || typeof email !== "string" || !email.trim()) {
      return apiError("Email is required", 400);
    }

    if (!password || typeof password !== "string") {
      return apiError("Password is required", 400);
    }

    // ── Step 1: Authenticate and create new session ──
    // Retried once on AuthRetryableFetchError: a cold serverless function's
    // first outbound call to Supabase occasionally fails at the network
    // layer (not a credentials rejection), which previously surfaced to the
    // user as "something went wrong" on a correct password, resolved only
    // by resubmitting.
    const supabase = await createClient();
    let data: Awaited<ReturnType<typeof supabase.auth.signInWithPassword>>["data"];
    let authError: Awaited<ReturnType<typeof supabase.auth.signInWithPassword>>["error"];
    for (let attempt = 0; attempt < 2; attempt++) {
      ({ data, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      }));
      if (!authError || !isAuthRetryableFetchError(authError)) break;
    }

    if (authError!) {
      return apiError("Invalid credentials. Please check your email and password.", 401);
    }

    const userId = data!.user?.id;
    if (!userId) {
      return serverError(
        new Error("signInWithPassword succeeded but returned no user id"),
        undefined,
        "Authentication failed",
      );
    }

    // ── Step 2: Session-cap enforcement ──
    // Revoke old sessions by deleting from auth.sessions table.
    // Keeps 1 session normally, 2 for admins (see revoke_old_user_sessions RPC).
    try {
      const { error: revokeError } = await supabaseAdmin.rpc(
        "revoke_old_user_sessions",
        { target_user_id: userId },
      );

      if (revokeError) {
        logger.error("Failed to revoke old sessions", {
          userId,
          error: revokeError.message,
        });
      } else {
        logger.info("Revoked old sessions for user", { userId });
      }
    } catch (err) {
      logger.error("Exception while revoking old sessions", {
        userId,
        error: err instanceof Error ? err.message : String(err),
      });
    }

    return apiSuccess(null, "Login successful");
  } catch (err: unknown) {
    return handleApiError(err);
  }
}
