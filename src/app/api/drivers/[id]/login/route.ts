import { after } from "next/server";
import type { User } from "@supabase/supabase-js";
import { requireStrictAdminAuth, type AuthUser } from "@/lib/auth";
import { logActivity, type AuditAction } from "@/lib/activityLog";
import { apiError, apiSuccess, handleApiError, readJsonObject, serverError } from "@/lib/apiResponse";
import { isBlocked, isMissingLoginTable, loginUserId, turnLoginOff, turnLoginOn } from "@/lib/driverLogin";
import { logger } from "@/lib/logger";
import { supabaseAdmin } from "@/lib/supabase";
import { parseId } from "@/app/api/loans/loans.utils";
import type { DriverLogin } from "@/components/appLoginModal/appLoginModal.types";
import { firstPassword, parseEmail } from "./login.utils";

// A driver's app login (sql/57, decision 0040): admin only, every method.
// A password is made here, answered once, and never stored or logged.

type Params = { params: Promise<{ id: string }> };

const notReady = () => apiError("App logins are not ready yet. The database update sql/57 must be applied first.", 503, "LOGINS_NOT_READY");

function describe(user: User): DriverLogin {
  return {
    email: user.email ?? "",
    last_sign_in_at: user.last_sign_in_at ?? null,
    first_password: user.app_metadata?.must_change_password === true,
    blocked: isBlocked(user),
  };
}

async function loadDriver(id: number) {
  const { data, error } = await supabaseAdmin.from("drivers").select("id, name, is_active").eq("id", id).maybeSingle();
  if (error) throw error;
  return data as { id: number; name: string; is_active: boolean } | null;
}

/** The auth user linked to a driver, or null when there is no login. */
async function loadLogin(driverId: number): Promise<User | null> {
  const userId = await loginUserId(driverId);
  if (!userId) return null;
  const { data, error } = await supabaseAdmin.auth.admin.getUserById(userId);
  if (error || !data?.user) throw error ?? new Error("Login not found");
  return data.user;
}

/** Supabase can't look a user up by email, so this pages through them. */
async function findUserByEmail(email: string): Promise<User | null> {
  const perPage = 200;
  for (let page = 1; ; page++) {
    const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage });
    if (error) throw error;
    const found = data.users.find((u) => u.email?.toLowerCase() === email);
    if (found) return found;
    if (data.users.length < perPage) return null;
  }
}

function audit(action: AuditAction, admin: AuthUser, driver: { id: number; name: string }, email: string | undefined) {
  after(() =>
    logActivity({
      action,
      userId: admin.id,
      userEmail: admin.email,
      userDisplayName: admin.displayName,
      tableName: "driver_logins",
      recordId: driver.id,
      details: { name: driver.name, login_email: email },
    }),
  );
}

// ─── GET ─── the driver's login, or null.

export async function GET(_req: Request, { params }: Params) {
  try {
    await requireStrictAdminAuth();
    const id = parseId((await params).id);
    if (!id) return apiError("Invalid driver ID", 400);
    const user = await loadLogin(id);
    return apiSuccess({ login: user ? describe(user) : null });
  } catch (err: unknown) {
    return handleApiError(err);
  }
}

// ─── POST ─── { email, link_existing? }
// Makes a login, or links one that exists. An email that already has a driver
// login answers 409 LOGIN_EXISTS; sending it again with link_existing links it.

export async function POST(req: Request, { params }: Params) {
  try {
    const admin = await requireStrictAdminAuth();
    const id = parseId((await params).id);
    if (!id) return apiError("Invalid driver ID", 400);
    const body = await readJsonObject(req);
    if (!body) return apiError("The request body must be a JSON object", 400);
    const email = parseEmail(body.email);
    if (!email) return apiError("Enter a valid email address", 400);

    const driver = await loadDriver(id);
    if (!driver) return apiError("Driver not found", 404);
    if (!driver.is_active) return apiError("Mark this driver active before giving them a login", 400);

    // Before anything is created: a missing table, or a login they already have.
    const { data: linked, error: linkedErr } = await supabaseAdmin
      .from("driver_logins")
      .select("id")
      .eq("driver_id", id)
      .maybeSingle();
    if (isMissingLoginTable(linkedErr)) return notReady();
    if (linkedErr) return serverError(linkedErr);
    if (linked) return apiError("This driver already has a login", 409, "HAS_LOGIN");

    const link = (userId: string) =>
      supabaseAdmin.from("driver_logins").insert([{ driver_id: id, user_id: userId, created_by: admin.id }]);

    if (body.link_existing === true) {
      const user = await findUserByEmail(email);
      if (!user) return apiError("No login uses this email any more. Create it instead.", 404);
      const problem = await linkProblem(user);
      if (problem) return problem;
      if (isBlocked(user) && user.app_metadata?.turned_off !== true) {
        return apiError("This login was blocked by a super admin. It must be unblocked on the Sessions page first.", 409);
      }
      const { error } = await link(user.id);
      if (error?.code === "23505") return apiError("This driver or this email already has a login", 409);
      if (error) return serverError(error);
      await turnLoginOn(user.id);
      audit("LINK_DRIVER_LOGIN", admin, driver, email);
      return apiSuccess({ login: { ...describe(user), blocked: false } }, "Login linked", 201);
    }

    const password = firstPassword();
    const { data: made, error: makeErr } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      app_metadata: { role: "driver", must_change_password: true },
      user_metadata: { display_name: driver.name },
    });
    if (makeErr || !made?.user) {
      // Two at the same moment: Supabase calls the loser's error only "unexpected_failure".
      const raced = makeErr?.code === "unexpected_failure";
      const user = raced ? await findUserByEmail(email) : null;
      if (user || makeErr?.code === "email_exists" || makeErr?.code === "user_already_exists") {
        const existing = user ?? (await findUserByEmail(email));
        const problem = existing ? await linkProblem(existing) : null;
        return (
          problem ??
          apiError("This email already has a driver login. You can link that login to this driver.", 409, "LOGIN_EXISTS")
        );
      }
      if (makeErr?.code === "email_address_invalid" || makeErr?.code === "validation_failed") {
        return apiError("Enter a valid email address", 400);
      }
      return serverError(makeErr ?? new Error("createUser returned no user"), { op: "create driver login" });
    }

    const { error: linkErr } = await link(made.user.id);
    if (linkErr) {
      // Created a moment ago and never used: without its link it is only in the way.
      const { error: undoErr } = await supabaseAdmin.auth.admin.deleteUser(made.user.id);
      if (undoErr) logger.error("A driver login was left without its driver", { userId: made.user.id, driverId: id });
      if (linkErr.code === "23505") return apiError("This driver already has a login", 409, "HAS_LOGIN");
      return serverError(linkErr);
    }

    audit("CREATE_DRIVER_LOGIN", admin, driver, email);
    return apiSuccess({ login: describe(made.user), password }, "Login created", 201);
  } catch (err: unknown) {
    return handleApiError(err);
  }
}

/** Why an existing login can't be this driver's, or null when it can. */
async function linkProblem(user: User): Promise<Response | null> {
  if (user.app_metadata?.role !== "driver") {
    return apiError("This email belongs to an office login. Use another email for the driver.", 409);
  }
  const { data, error } = await supabaseAdmin
    .from("driver_logins")
    .select("drivers (name)")
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) return serverError(error);
  if (!data) return null;
  const name = (data as unknown as { drivers: { name: string } | null }).drivers?.name ?? "another driver";
  return apiError(`This email is already the login of ${name}`, 409);
}

// ─── PATCH ─── a new first password; the old one, and every phone signed in with it, stops working.

export async function PATCH(_req: Request, { params }: Params) {
  try {
    const admin = await requireStrictAdminAuth();
    const id = parseId((await params).id);
    if (!id) return apiError("Invalid driver ID", 400);
    const [driver, user] = await Promise.all([loadDriver(id), loadLogin(id)]);
    if (!driver) return apiError("Driver not found", 404);
    if (!user) return apiError("This driver has no login", 404);
    // An account since given an office role must not be taken over from here.
    if (user.app_metadata?.role !== "driver") {
      return apiError("This is an office login now. Its password can't be changed here.", 409);
    }

    const password = firstPassword();
    const { data, error } = await supabaseAdmin.auth.admin.updateUserById(user.id, {
      password,
      app_metadata: { must_change_password: true },
    });
    if (error || !data?.user) return serverError(error, { op: "new driver password" });
    const { error: sessionErr } = await supabaseAdmin.rpc("revoke_user_sessions", { target_user_id: user.id });
    if (sessionErr) logger.error("New driver password set, but old sessions stay", { driverId: id });

    audit("RESET_DRIVER_LOGIN", admin, driver, user.email);
    return apiSuccess({ login: describe(data.user), password }, "New password made");
  } catch (err: unknown) {
    return handleApiError(err);
  }
}

// ─── DELETE ─── blocks the login and unlinks it. The account stays, since old records name it.

export async function DELETE(_req: Request, { params }: Params) {
  try {
    const admin = await requireStrictAdminAuth();
    const id = parseId((await params).id);
    if (!id) return apiError("Invalid driver ID", 400);
    const [driver, user] = await Promise.all([loadDriver(id), loadLogin(id)]);
    if (!driver) return apiError("Driver not found", 404);
    if (!user) return apiError("This driver has no login", 404);

    // Blocked first: if unlinking then fails, the driver is shut out, not left in.
    await turnLoginOff(user.id);
    const { error } = await supabaseAdmin.from("driver_logins").delete().eq("driver_id", id);
    if (error) return serverError(error);

    audit("REMOVE_DRIVER_LOGIN", admin, driver, user.email);
    return apiSuccess({ login: null }, "Login removed");
  } catch (err: unknown) {
    return handleApiError(err);
  }
}
