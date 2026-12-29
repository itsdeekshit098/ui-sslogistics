import { parsePageParams } from "@/lib/pagination";
import { readAll } from "@/lib/readAll";
import { vehicleDieselTotals, type VehicleDieselTotals } from "./diesel.totals";
import { parseId } from "@/app/api/loans/loans.utils";
import { dieselInputProblem } from "./diesel.utils";
import { after } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { requireStrictAdminAuth, requireUserAuth } from "@/lib/auth";
import { logActivity } from "@/lib/activityLog";
import { formatCurrency } from "@ui/utils/formatCurrency";
import { plateText } from "@ui/utils/spacedPlate";
import { notifyRoles } from "@/lib/notifications";
import { ownDriver } from "@/lib/driverLogin";
import { normalizeName } from "@/lib/normalizeName";
import { apiSuccess, apiError, handleApiError, serverError, readJsonObject } from "@/lib/apiResponse";
import type { CreateDieselPayload } from "@/app/admin/diesel-records/dieselRecords.types";

const isBlankString = (value: unknown): value is string =>
  typeof value === "string" && value.trim() === "";

const parseFiniteNumber = (value: unknown): number | null => {
  if (value === null || value === undefined || isBlankString(value)) {
    return null;
  }

  const numberValue = Number(value);
  return Number.isFinite(numberValue) ? numberValue : null;
};

// ─── GET — Fetch diesel records for a vehicle (paginated) ───
export async function GET(req: Request) {
  try {
    const authUser = await requireUserAuth();

    const { searchParams } = new URL(req.url);
    const vehicleId = searchParams.get("vehicle_id");
    const { from, to } = parsePageParams(searchParams, {
      defaultPageSize: 10,
      maxPageSize: 200,
      // `pageSize` is what the screens send; `page_size` is what every other list route takes.
      sizeParam: searchParams.has("pageSize") ? "pageSize" : "page_size",
    });

    if (vehicleId && parseId(vehicleId) === null) {
      return apiError("Invalid vehicle_id", 400);
    }

    let query = supabaseAdmin
      .from("diesel_records")
      .select(
        "*, vehicles(vehicle_number, company, model, expected_kml, tank_capacity)",
        { count: "exact" },
      )
      .order("fill_date", { ascending: false })
      .order("id", { ascending: false })
      .range(from, to);

    if (vehicleId) {
      query = query.eq("vehicle_id", Number(vehicleId));
    }

    const { data, error, count } = await query;

    if (error) {
      return serverError(error);
    }

    // A driver sees every vehicle's fills but no other driver's name, and who
    // entered or checked a fill (a user id and an email address) only on their
    // own. The name stays text, not null: the app reads it as text.
    const own = authUser.role === "driver" ? await ownDriver(authUser.id) : null;
    const isOwn = (row: { driver_name: string | null; created_by: string | null }) =>
      row.created_by === authUser.id || (own !== null && normalizeName(row.driver_name ?? "") === normalizeName(own.name));
    const rows =
      authUser.role === "driver"
        ? (data ?? []).map((row) => ({
            ...row,
            driver_name: isOwn(row) ? row.driver_name : "Another driver",
            created_by: row.created_by === authUser.id ? row.created_by : null,
            verified_by: row.verified_by === authUser.email ? row.verified_by : null,
          }))
        : (data ?? []);

    // One vehicle's own figures, for the heading of its diesel page.
    let totals: VehicleDieselTotals | undefined;
    if (vehicleId && searchParams.get("include_totals") === "true") {
      const all = await readAll<Parameters<typeof vehicleDieselTotals>[0][number]>((start, end) =>
        supabaseAdmin
          .from("diesel_records")
          .select("fill_date, fuel_litres, amount, kml, cycle_distance, cycle_fuel")
          .eq("vehicle_id", Number(vehicleId))
          .order("fill_date", { ascending: true })
          .order("id", { ascending: true })
          .range(start, end),
      );
      totals = vehicleDieselTotals(all);
    }

    return apiSuccess({ data: rows, total: count ?? 0, ...(totals ? { totals } : {}) });
  } catch (err: unknown) {
    return handleApiError(err);
  }
}

// ─── POST — Create diesel record with cycle logic ───
export async function POST(req: Request) {
  try {
    const authUser = await requireUserAuth();
    const body: CreateDieselPayload = (await readJsonObject(req)) as Awaited<ReturnType<Request["json"]>>;
    if (!body) return apiError("Invalid request body", 400);
    // A driver's fill is always their own, whatever name was sent.
    if (authUser.role === "driver") {
      const own = await ownDriver(authUser.id);
      if (!own) return apiError("Your login isn't linked to a driver yet. Ask the office to link it.", 403, "DRIVER_NOT_LINKED");
      body.driver_name = own.name;
    }
    const inputError = dieselInputProblem(body);
    if (inputError) return inputError;

    // ── 1. Validate required fields ──
    if (
      body.vehicle_id === null ||
      body.vehicle_id === undefined ||
      !body.driver_name?.trim() ||
      !body.fill_type ||
      body.fuel_litres === null ||
      body.fuel_litres === undefined ||
      body.current_odo === null ||
      body.current_odo === undefined
    ) {
      return apiError("Missing required fields", 400);
    }

    if (!["full", "partial"].includes(body.fill_type)) {
      return apiError("fill_type must be 'full' or 'partial'", 400);
    }

    const vehicleId = parseFiniteNumber(body.vehicle_id);
    const currentOdo = parseFiniteNumber(body.current_odo);
    const fuelLitres = parseFiniteNumber(body.fuel_litres);

    if (vehicleId === null || !Number.isInteger(vehicleId) || vehicleId <= 0) {
      return apiError("Invalid vehicle_id", 400);
    }
    if (currentOdo === null || currentOdo < 0) {
      return apiError("Invalid odometer reading", 400);
    }
    if (fuelLitres === null || fuelLitres <= 0) {
      return apiError("Invalid fuel litres", 400);
    }

    let pricePerL = 0;
    if (body.price_per_l !== undefined && body.price_per_l !== null) {
      const parsedPricePerL = parseFiniteNumber(body.price_per_l);
      if (parsedPricePerL === null || parsedPricePerL < 0) {
        return apiError("Invalid price per litre", 400);
      }
      pricePerL = parsedPricePerL;
    }

    // ── 2. Fetch vehicle master (expected_kml, tank_capacity) ──
    const { data: vehicle, error: vErr } = await supabaseAdmin
      .from("vehicles")
      .select("id, vehicle_number, expected_kml, tank_capacity")
      .eq("id", vehicleId)
      .single();

    if (vErr || !vehicle) {
      return apiError("Vehicle not found", 404);
    }

    // ── 3. Tank capacity warning (non-blocking, return in response) ──
    const warnings: string[] = [];
    if (vehicle.tank_capacity && fuelLitres > vehicle.tank_capacity) {
      warnings.push(
        `Fuel added (${fuelLitres}L) exceeds tank capacity (${vehicle.tank_capacity}L)`,
      );
    }
    if (
      body.fill_type === "full" &&
      vehicle.tank_capacity &&
      fuelLitres < vehicle.tank_capacity * 0.3
    ) {
      warnings.push(
        `Only ${fuelLitres}L for a full fill? Tank capacity is ${vehicle.tank_capacity}L`,
      );
    }

    // ── 4. Get last entry for this vehicle (prev odo + cycle context) ──
    const { data: lastEntry, error: lastEntryErr } = await supabaseAdmin
      .from("diesel_records")
      .select("id, current_odo, cycle_id, fill_type, cycle_status, fill_date")
      .eq("vehicle_id", vehicleId)
      .order("fill_date", { ascending: false })
      .order("id", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (lastEntryErr) {
      return serverError(lastEntryErr);
    }

    // ── 5. Validate odometer is increasing (also catches duplicates) ──
    // DB unique index on (vehicle_id, current_odo) is the final safety net
    if (lastEntry && currentOdo <= lastEntry.current_odo) {
      return apiError(
        `Odometer must be greater than previous reading (${lastEntry.current_odo} km)`,
        400,
      );
    }

    // ── 5b. Validate fill_date is not older than the previous record's ──
    if (lastEntry) {
      const newFillDate = new Date(body.fill_date || Date.now());
      const lastFillDate = new Date(lastEntry.fill_date);
      if (newFillDate.getTime() < lastFillDate.getTime()) {
        return apiError(
          `Fill date cannot be earlier than the previous entry's date (${formatDisplayDateTime(lastFillDate)})`,
          400,
        );
      }
    }

    // ── 6. First fill must be a full fill ──
    if (!lastEntry && body.fill_type === "partial") {
      return apiError("First fill for this vehicle must be a Full fill", 400);
    }

    // ── 7. Calculate derived fields ──
    const amount = round2(fuelLitres * pricePerL);
    const prevOdo = lastEntry ? lastEntry.current_odo : null;
    const distance = prevOdo !== null ? round1(currentOdo - prevOdo) : null;
    const expectedKml = vehicle.expected_kml ?? null;

    let kml: number | null = null;
    let devPct: number | null = null;
    let costPerKm: number | null = null;
    let cycleId: number;
    let cycleStatus: "open" | "closed";
    let cycleDistanceTotal: number | null = null;
    let cycleFuelTotal: number | null = null;

    if (body.fill_type === "partial") {
      // ── PARTIAL FILL — just accumulate, keep cycle open ──
      cycleId = lastEntry ? lastEntry.cycle_id : 1;
      cycleStatus = "open";
    } else {
      // ── FULL FILL ──
      if (!lastEntry) {
        // Very first fill ever for this vehicle — opens first cycle
        cycleId = 1;
        cycleStatus = "open";
      } else {
        // There IS a previous entry — close the cycle

        // Find the last FULL fill for this vehicle (start of current cycle)
        const { data: lastFullFill, error: lastFullErr } = await supabaseAdmin
          .from("diesel_records")
          .select("id, current_odo, cycle_id, fill_date")
          .eq("vehicle_id", vehicleId)
          .eq("fill_type", "full")
          .order("fill_date", { ascending: false })
          .order("id", { ascending: false })
          .limit(1)
          .maybeSingle();

        if (lastFullErr) {
          return serverError(lastFullErr);
        }

        if (lastFullFill) {
          // There's a previous full fill — we can close the cycle
          const cycleDistance = currentOdo - lastFullFill.current_odo;

          // Sum all litres from entries AFTER the last full fill + this fill
          const { data: cycleEntries, error: cycleEntriesErr } =
            await supabaseAdmin
              .from("diesel_records")
              .select("fuel_litres, amount")
              .eq("vehicle_id", vehicleId)
              .gt("id", lastFullFill.id)
              .order("id", { ascending: true });

          if (cycleEntriesErr) {
            return serverError(cycleEntriesErr);
          }

          const intermediateLitres = cycleEntries
            ? cycleEntries.reduce((sum, e) => sum + Number(e.fuel_litres), 0)
            : 0;
          const intermediateAmount = cycleEntries
            ? cycleEntries.reduce((sum, e) => sum + Number(e.amount), 0)
            : 0;

          const cycleLitres = intermediateLitres + fuelLitres;
          const cycleAmount = intermediateAmount + amount;

          cycleDistanceTotal = round1(cycleDistance);
          cycleFuelTotal = round2(cycleLitres);

          if (cycleDistance > 0 && cycleLitres > 0) {
            kml = round2(cycleDistance / cycleLitres);
            costPerKm = round2(cycleAmount / cycleDistance);
            if (expectedKml && expectedKml > 0) {
              devPct = round2(((kml - expectedKml) / expectedKml) * 100);
            }
          }

          cycleId = lastFullFill.cycle_id + 1;
          cycleStatus = "closed";
        } else {
          // No previous full fill found (all previous were partial) — this full fill opens cycle
          cycleId = lastEntry.cycle_id;
          cycleStatus = "open";
        }
      }
    }

    // ── 8. Insert the record ──
    const insertPayload = {
      vehicle_id: vehicleId,
      driver_name: body.driver_name.trim(),
      fill_date: body.fill_date || new Date().toISOString(),
      fill_type: body.fill_type,
      fuel_litres: fuelLitres,
      price_per_l: pricePerL,
      current_odo: currentOdo,
      station: body.station?.trim() || null,
      payment_method: body.payment_method || null,
      receipt_number: body.receipt_number?.trim() || null,
      notes: body.notes?.trim() || null,
      amount,
      prev_odo: prevOdo,
      distance,
      kml,
      expected_kml: expectedKml,
      dev_pct: devPct,
      cost_per_km: costPerKm,
      cycle_distance: cycleDistanceTotal,
      cycle_fuel: cycleFuelTotal,
      cycle_id: cycleId,
      cycle_status: cycleStatus,
      verified_by: authUser.email,
      created_by: authUser.id,
    };

    const { data: newRecord, error: insertErr } = await supabaseAdmin
      .from("diesel_records")
      .insert([insertPayload])
      .select("id")
      .single();

    if (insertErr) {
      return serverError(insertErr);
    }

    // ── 9. Audit log ──
    after(() =>
      logActivity({
        action: "CREATE_DIESEL_RECORD",
        userId: authUser.id,
        userEmail: authUser.email,
        userDisplayName: authUser.displayName,
        tableName: "diesel_records",
        recordId: newRecord?.id || null,
        details: {
          vehicle_id: vehicleId,
          fill_type: body.fill_type,
          fuel_litres: fuelLitres,
          current_odo: currentOdo,
          cycle_id: cycleId,
          cycle_status: cycleStatus,
          kml,
        },
      }),
    );

    // ── 10. Notify admin/staff so they can review the record ──
    after(() =>
      notifyRoles({
        roles: ["superadmin", "admin", "staff"],
        type: "diesel_record_created",
        title: `${authUser.displayName} added ${fuelLitres.toLocaleString("en-IN", { maximumFractionDigits: 2 })} L`,
        body: amount ? `${plateText(vehicle.vehicle_number)} · ${formatCurrency(amount)}` : plateText(vehicle.vehicle_number),
        bodyWithoutAmounts: plateText(vehicle.vehicle_number),
        linkPath: `/admin/diesel-records?vehicle_id=${vehicleId}`,
        metadata: {
          record_id: newRecord?.id,
          vehicle_id: vehicleId,
          vehicle_number: vehicle.vehicle_number,
          actor: authUser.displayName,
          actor_id: authUser.id,
          litres: fuelLitres,
        },
        excludeUserId: authUser.id,
      }),
    );

    return apiSuccess(
      {
        id: newRecord?.id,
        cycle_id: cycleId,
        cycle_status: cycleStatus,
        kml,
        dev_pct: devPct,
        cost_per_km: costPerKm,
        warnings,
      },
      "Diesel record created successfully",
      201,
    );
  } catch (err: unknown) {
    return handleApiError(err);
  }
}

// ─── PUT — Update diesel record (admin only) with cycle recalculation ───
export async function PUT(req: Request) {
  try {
    const authUser = await requireStrictAdminAuth();

    const body = (await readJsonObject(req)) as Awaited<ReturnType<Request["json"]>>;
    if (!body) return apiError("Invalid request body", 400);
    const inputError = dieselInputProblem(body);
    if (inputError) return inputError;
    const {
      id,
      driver_name,
      fuel_litres,
      price_per_l,
      station,
      payment_method,
      receipt_number,
      notes,
    } = body;

    if (parseId(id) === null) {
      return apiError("Missing record ID", 400);
    }

    if (!driver_name || !fuel_litres) {
      return apiError("Driver name and fuel litres are required", 400);
    }

    // ── 1. Fetch existing record before update ──
    const { data: existing, error: existingErr } = await supabaseAdmin
      .from("diesel_records")
      .select("*")
      .eq("id", Number(id))
      .single();

    if (existingErr || !existing) {
      return !existing && !existingErr
        ? apiError("Record not found", 404)
        : serverError(existingErr);
    }

    const fuelLitres = Number(fuel_litres);
    if (!Number.isFinite(fuelLitres) || fuelLitres <= 0) {
      return apiError("Invalid fuel litres", 400);
    }

    let pricePerL = 0;
    if (
      price_per_l !== undefined &&
      price_per_l !== null &&
      price_per_l !== ""
    ) {
      pricePerL = Number(price_per_l);
      if (isNaN(pricePerL) || !isFinite(pricePerL) || pricePerL < 0) {
        return apiError("Invalid price per litre", 400);
      }
    }

    const amount = round2(fuelLitres * pricePerL);

    // ── 2. Update the record ──
    const updatePayload: Record<string, unknown> = {
      driver_name: driver_name.trim(),
      fuel_litres: fuelLitres,
      price_per_l: pricePerL,
      amount,
      station: station?.trim() || null,
      payment_method: payment_method || null,
      receipt_number: receipt_number?.trim() || null,
      notes: notes?.trim() || null,
    };

    const { error } = await supabaseAdmin
      .from("diesel_records")
      .update(updatePayload)
      .eq("id", Number(id));

    if (error) {
      return serverError(error);
    }

    // ── 3. Recalculate cycle if fuel or price changed ──
    const fuelChanged = fuelLitres !== Number(existing.fuel_litres);
    const priceChanged = pricePerL !== Number(existing.price_per_l);

    if (fuelChanged || priceChanged) {
      // Determine which closing record needs recalculation
      let closingRecordId: number | null = null;
      let closingOdo: number;
      let closingFuelLitres: number;
      let closingAmount: number;

      if (existing.cycle_status === "closed") {
        // This record IS the cycle-closing full fill
        closingRecordId = existing.id;
        closingOdo = existing.current_odo;
        closingFuelLitres = fuelLitres; // use new value
        closingAmount = amount; // use new value
      } else {
        // Find the next cycle-closing record after this one
        const { data: nextClosed, error: nextClosedErr } = await supabaseAdmin
          .from("diesel_records")
          .select("id, current_odo, fuel_litres, amount")
          .eq("vehicle_id", existing.vehicle_id)
          .eq("cycle_status", "closed")
          .gt("id", existing.id)
          .order("id", { ascending: true })
          .limit(1)
          .maybeSingle();

        if (nextClosedErr) {
          return serverError(nextClosedErr);
        }

        if (nextClosed) {
          closingRecordId = nextClosed.id;
          closingOdo = nextClosed.current_odo;
          closingFuelLitres = Number(nextClosed.fuel_litres);
          closingAmount = Number(nextClosed.amount);
        }
      }

      if (closingRecordId) {
        const failed = await recalculateCycle(existing.vehicle_id, {
          id: closingRecordId,
          current_odo: closingOdo!,
          fuel_litres: closingFuelLitres!,
          amount: closingAmount!,
        });
        if (failed) return failed;
      }
    }

    after(() =>
      logActivity({
        action: "UPDATE_DIESEL_RECORD",
        userId: authUser.id,
        userEmail: authUser.email,
        userDisplayName: authUser.displayName,
        tableName: "diesel_records",
        recordId: Number(id),
        details: updatePayload,
      }),
    );

    return apiSuccess(null, "Record updated");
  } catch (err: unknown) {
    return handleApiError(err);
  }
}

/**
 * Works out a closed full-to-full cycle again from the entries now stored, after
 * one of them was edited or deleted. If no earlier full fill is left to open the
 * cycle, the figures are cleared rather than left describing a deleted entry.
 * Returns an error response, or null when done.
 */
async function recalculateCycle(
  vehicleId: number,
  closing: { id: number; current_odo: number; fuel_litres: number; amount: number },
): Promise<Response | null> {
  // The opening full fill: the last full fill before the closing one.
  const { data: openingFull, error: openingErr } = await supabaseAdmin
    .from("diesel_records")
    .select("id, current_odo, fill_date")
    .eq("vehicle_id", vehicleId)
    .eq("fill_type", "full")
    .lt("id", closing.id)
    .order("fill_date", { ascending: false })
    .order("id", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (openingErr) return serverError(openingErr);

  let figures: Record<string, number | null> = {
    kml: null,
    dev_pct: null,
    cost_per_km: null,
    cycle_distance: null,
    cycle_fuel: null,
  };

  if (openingFull) {
    const cycleDistance = closing.current_odo - openingFull.current_odo;

    // Entries between the opening and closing fills.
    const { data: intermediates, error: intermediatesErr } = await supabaseAdmin
      .from("diesel_records")
      .select("fuel_litres, amount")
      .eq("vehicle_id", vehicleId)
      .gt("id", openingFull.id)
      .lt("id", closing.id)
      .order("id", { ascending: true });
    if (intermediatesErr) return serverError(intermediatesErr);

    const cycleLitres =
      (intermediates ?? []).reduce((sum, e) => sum + Number(e.fuel_litres), 0) + closing.fuel_litres;
    const cycleAmount = (intermediates ?? []).reduce((sum, e) => sum + Number(e.amount), 0) + closing.amount;

    const { data: vehicle, error: vehicleErr } = await supabaseAdmin
      .from("vehicles")
      .select("expected_kml")
      .eq("id", vehicleId)
      .single();
    if (vehicleErr) return serverError(vehicleErr);
    const expectedKml = vehicle?.expected_kml ?? null;

    let kml: number | null = null;
    let devPct: number | null = null;
    let costPerKm: number | null = null;
    if (cycleDistance > 0 && cycleLitres > 0) {
      kml = round2(cycleDistance / cycleLitres);
      costPerKm = round2(cycleAmount / cycleDistance);
      if (expectedKml && expectedKml > 0) devPct = round2(((kml - expectedKml) / expectedKml) * 100);
    }
    figures = {
      kml,
      dev_pct: devPct,
      cost_per_km: costPerKm,
      expected_kml: expectedKml,
      cycle_distance: round1(cycleDistance),
      cycle_fuel: round2(cycleLitres),
    };
  }

  const { error } = await supabaseAdmin.from("diesel_records").update(figures).eq("id", closing.id);
  return error ? serverError(error) : null;
}

// ── Helpers ──
function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

// Formats a date for user-facing error messages, e.g. "10 Jul 2026, 01:39 PM".
// Explicit Asia/Kolkata timezone since this runs server-side (unlike the
// client-side en-IN formatters elsewhere, which implicitly rely on the
// browser being in IST) — this is a logistics company operating in India.
function formatDisplayDateTime(date: Date): string {
  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  });
}

// ─── DELETE — Delete diesel record (admin only) ───
export async function DELETE(req: Request) {
  try {
    const authUser = await requireStrictAdminAuth();

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id || parseId(id) === null) {
      return apiError("Missing record ID", 400);
    }

    const { data: record, error: recordErr } = await supabaseAdmin
      .from("diesel_records")
      .select(
        "id, vehicle_id, driver_name, fill_type, fuel_litres, current_odo, cycle_id",
      )
      .eq("id", Number(id))
      .single();

    if (recordErr || !record) {
      return !record && !recordErr
        ? apiError("Record not found", 404)
        : serverError(recordErr);
    }

    const { error } = await supabaseAdmin
      .from("diesel_records")
      .delete()
      .eq("id", Number(id));

    if (error) {
      return serverError(error);
    }

    // The next fill was measured from this one; measure it from the fill before instead.
    const beside = (after: boolean) => {
      const query = supabaseAdmin.from("diesel_records").select("id, current_odo").eq("vehicle_id", record.vehicle_id);
      return (after ? query.gt("id", record.id) : query.lt("id", record.id)).order("id", { ascending: after }).limit(1).maybeSingle();
    };
    const [{ data: before, error: beforeErr }, { data: next, error: nextErr }] = await Promise.all([beside(false), beside(true)]);
    if (beforeErr || nextErr) return serverError(beforeErr ?? nextErr);
    if (next) {
      const { error: linkErr } = await supabaseAdmin
        .from("diesel_records")
        .update({ prev_odo: before?.current_odo ?? null, distance: before ? round1(next.current_odo - before.current_odo) : null })
        .eq("id", next.id);
      if (linkErr) return serverError(linkErr);
    }

    // The next cycle-closing fill after the removed one counted it, so work it out again.
    const { data: nextClosed, error: nextClosedErr } = await supabaseAdmin
      .from("diesel_records")
      .select("id, current_odo, fuel_litres, amount")
      .eq("vehicle_id", record.vehicle_id)
      .eq("cycle_status", "closed")
      .gt("id", record.id)
      .order("id", { ascending: true })
      .limit(1)
      .maybeSingle();
    if (nextClosedErr) return serverError(nextClosedErr);
    if (nextClosed) {
      const failed = await recalculateCycle(record.vehicle_id, {
        id: nextClosed.id,
        current_odo: nextClosed.current_odo,
        fuel_litres: Number(nextClosed.fuel_litres),
        amount: Number(nextClosed.amount),
      });
      if (failed) return failed;
    }

    after(() =>
      logActivity({
        action: "DELETE_DIESEL_RECORD",
        userId: authUser.id,
        userEmail: authUser.email,
        userDisplayName: authUser.displayName,
        tableName: "diesel_records",
        recordId: Number(id),
        details: {
          vehicle_id: record.vehicle_id,
          driver_name: record.driver_name,
          fill_type: record.fill_type,
          fuel_litres: record.fuel_litres,
          current_odo: record.current_odo,
          cycle_id: record.cycle_id,
        },
      }),
    );

    return apiSuccess(null, "Record deleted");
  } catch (err: unknown) {
    return handleApiError(err);
  }
}
