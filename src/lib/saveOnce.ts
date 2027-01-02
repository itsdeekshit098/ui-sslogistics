import { apiSuccess } from "@/lib/apiResponse";
import { logger } from "@/lib/logger";
import { supabaseAdmin } from "@/lib/supabase";

/** The one-time number a client sends with a save, and sends again when it repeats that save. */
export const SAVE_ID_HEADER = "X-Save-Id";

type LedgerTable = "loan_payments" | "funding_entries" | "client_ledger_entries" | "driver_salary_entries";
type Row = Record<string, unknown> & { id: number };
type DbError = { code?: string; message?: string };

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** True until sql/61 is applied: saving then works as before, without the protection. */
const isMissingSaveId = (error: DbError | null) =>
  (error?.code === "PGRST204" || error?.code === "42703") && /save_id/.test(error.message ?? "");

/**
 * Keeps one money save from being recorded twice when it is sent twice.
 * `owner` is whose ledger it is (`{ loan_id: 5 }`), so a number only ever finds
 * a row of that same loan, client or driver.
 *
 * Call `find` before any check on the amount: once an EMI is paid, a repeat
 * would otherwise be told "already fully paid" instead of "it was saved".
 */
export function saveOnce(req: Request, table: LedgerTable, owner: Record<string, number>) {
  const sent = req.headers.get(SAVE_ID_HEADER);
  const saveId = sent && UUID.test(sent) ? sent.toLowerCase() : null;

  async function find(): Promise<Row | null> {
    if (!saveId) return null;
    const { data, error } = await supabaseAdmin.from(table).select("*").match({ ...owner, save_id: saveId }).maybeSingle();
    if (isMissingSaveId(error)) return null;
    // Not knowing is not "not saved": stop rather than risk a second row.
    if (error) throw new Error(`Could not check for an earlier save: ${error.message}`);
    return data as Row | null;
  }

  const add = (row: Record<string, unknown>) => supabaseAdmin.from(table).insert([row]).select("*").single();

  /** Adds the row. `repeated` is true when it was there already and nothing was added. */
  async function insert(row: Record<string, unknown>) {
    if (!saveId) return { ...(await add(row)), repeated: false };
    const added = await add({ ...row, save_id: saveId });
    if (isMissingSaveId(added.error)) {
      logger.warn("save_id is missing: apply sql/61", { table });
      return { ...(await add(row)), repeated: false };
    }
    // The same save arrived twice at one moment, and the other one got there first.
    if (added.error?.code === "23505") {
      const earlier = await find();
      if (earlier) return { data: earlier, error: null, repeated: true };
    }
    return { ...added, repeated: false };
  }

  return { find, insert };
}

/** The answer to a repeated save: the row that is already there. `already_saved` lets the screen say so. */
export const alreadySaved = (data: Record<string, unknown>) =>
  apiSuccess({ ...data, already_saved: true }, "Already saved. It was not added again.");
