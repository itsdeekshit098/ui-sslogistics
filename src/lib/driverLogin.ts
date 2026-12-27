// Whose login a driver login is (sql/57), and switching that login on and off.
// Server only.

import { logger } from "@/lib/logger";
import { supabaseAdmin } from "@/lib/supabase";

export interface OwnDriver {
  id: number;
  name: string;
}

/** About a hundred years: Supabase has no "for ever". */
const BLOCKED = "876600h";

/** sql/ files are applied by hand, so the table may not be there yet. */
export function isMissingLoginTable(error: { code?: string } | null | undefined): boolean {
  return error?.code === "PGRST205" || error?.code === "42P01";
}

/**
 * The driver a login belongs to, or null when it is not linked to anyone, or
 * to someone marked not active. Null must always mean "show nothing about any
 * driver", never "show everyone". A failed read throws.
 */
export async function ownDriver(userId: string): Promise<OwnDriver | null> {
  const { data, error } = await supabaseAdmin
    .from("driver_logins")
    .select("driver_id, drivers (id, name, is_active)")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) {
    if (isMissingLoginTable(error)) return null;
    throw error;
  }
  const driver = (data as unknown as { drivers: (OwnDriver & { is_active: boolean }) | null } | null)?.drivers;
  return driver?.is_active ? { id: driver.id, name: driver.name } : null;
}

/** Which of these drivers have a login. Null when the table isn't there yet. */
export async function driversWithLogin(driverIds: number[]): Promise<Set<number> | null> {
  if (driverIds.length === 0) return new Set();
  const { data, error } = await supabaseAdmin.from("driver_logins").select("driver_id").in("driver_id", driverIds);
  if (error) {
    if (isMissingLoginTable(error)) return null;
    throw error;
  }
  return new Set(((data ?? []) as { driver_id: number }[]).map((row) => row.driver_id));
}

/**
 * Blocks a login and ends its sessions, so a phone that is signed in stops
 * working too. `turned_off` marks the block as ours: a block a super admin
 * made on the Sessions page has no such mark, and `turnLoginOn` leaves it.
 */
export async function turnLoginOff(userId: string): Promise<void> {
  const { data, error: readError } = await supabaseAdmin.auth.admin.getUserById(userId);
  if (readError || !data?.user) throw readError ?? new Error("Login not found");
  // Someone since given an office role keeps their login; only the link goes.
  if (data.user.app_metadata?.role !== "driver") return;
  if (!isBlocked(data.user)) {
    const { error } = await supabaseAdmin.auth.admin.updateUserById(userId, {
      ban_duration: BLOCKED,
      app_metadata: { turned_off: true },
    });
    if (error) throw error;
  }
  const { error: sessionError } = await supabaseAdmin.rpc("revoke_user_sessions", { target_user_id: userId });
  if (sessionError) throw sessionError;
}

/** Lifts our own block. Returns false when the login was blocked by someone else, and stays so. */
export async function turnLoginOn(userId: string): Promise<boolean> {
  const { data, error: readError } = await supabaseAdmin.auth.admin.getUserById(userId);
  if (readError || !data?.user) throw readError ?? new Error("Login not found");
  if (!isBlocked(data.user)) return true;
  if (data.user.app_metadata?.turned_off !== true) return false;
  const { error } = await supabaseAdmin.auth.admin.updateUserById(userId, {
    ban_duration: "none",
    app_metadata: { turned_off: false },
  });
  if (error) throw error;
  return true;
}

export function isBlocked(user: { banned_until?: string | null }): boolean {
  return !!user.banned_until && new Date(user.banned_until) > new Date();
}

/** The login of a driver, or null. Throws when the read fails. */
export async function loginUserId(driverId: number): Promise<string | null> {
  const { data, error } = await supabaseAdmin
    .from("driver_logins")
    .select("user_id")
    .eq("driver_id", driverId)
    .maybeSingle();
  if (error) {
    if (isMissingLoginTable(error)) return null;
    throw error;
  }
  return (data as { user_id: string } | null)?.user_id ?? null;
}

/**
 * Follows a driver being marked active or not. False means the login did not
 * follow; the reason is logged.
 */
export async function setDriverLoginActive(driverId: number, active: boolean): Promise<boolean> {
  try {
    const userId = await loginUserId(driverId);
    if (!userId) return true;
    if (active) return await turnLoginOn(userId);
    await turnLoginOff(userId);
    return true;
  } catch (err) {
    logger.error("A driver's login could not be switched", {
      driverId,
      active,
      message: err instanceof Error ? err.message : String((err as { message?: string })?.message ?? err),
    });
    return false;
  }
}
