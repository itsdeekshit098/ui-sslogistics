import { dateParamsProblem } from "@/lib/dateParams";
import { tripInputProblem, validateCostItems } from "@/app/api/external-trips/trip.utils";
import { isValidDateString, parseId } from "@/app/api/loans/loans.utils";
import { checkClashes } from "./trip-clash.utils";
import { after } from "next/server";
import { parsePageParams } from "@/lib/pagination";
import { readAll } from "@/lib/readAll";
import { todayInIndia } from "@/lib/dateOnly";
import { supabaseAdmin } from "@/lib/supabase";
import { requireAdminAuth, requireStrictAdminAuth } from "@/lib/auth";
import { logActivity } from "@/lib/activityLog";
import { apiSuccess, apiError, handleApiError, serverError, readJsonObject } from "@/lib/apiResponse";
import { likeOrPattern } from "@/lib/escapeLike";
import { VEHICLE_TYPES, SEATING_CAPACITY_TYPES } from "@/components/vehiclesPage/vehiclesPage.types";
import type { VehicleType } from "@/components/vehiclesPage/vehiclesPage.types";
import type {
  CreateTripBookingPayload,
  TripBookingStatus,
} from "@/components/tripBookingsPage/tripBookingsPage.types";

// ─── Helpers ───

const VALID_VEHICLE_TYPES: VehicleType[] = VEHICLE_TYPES.map((t) => t.value);
const VALID_STATUSES: TripBookingStatus[] = ["confirmed", "completed", "cancelled"];
const VALID_TRIP_TYPES = ["company_oncall", "external_user"];
const PHONE_REGEX = /^[6-9]\d{9}$/;

function todayStr(): string {
  return todayInIndia();
}

interface TripMoney {
  total_cost: number | string | null;
  amount_received: number | string | null;
}

function addUp(trips: TripMoney[]): { cost: number; received: number } {
  return {
    cost: trips.reduce((sum, trip) => sum + Number(trip.total_cost ?? 0), 0),
    received: trips.reduce((sum, trip) => sum + Number(trip.amount_received ?? 0), 0),
  };
}

/** The `.or()` that finds a trip by its customer, phone or either place. */
function searchFilter(search: string): string {
  const pattern = likeOrPattern(search);
  return ["customer_name", "customer_phone", "from_location", "to_location"].map((column) => `${column}.ilike.${pattern}`).join(",");
}

// ─── GET ───

export async function GET(req: Request) {
  try {
    // Not drivers: customer phones, costs and profit, and no driver screen reads it.
    await requireAdminAuth();

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const onDate = searchParams.get("on_date");
    const fromDate = searchParams.get("from_date");
    const toDate = searchParams.get("to_date");
    const dateProblem = dateParamsProblem(searchParams, ["on_date", "from_date", "to_date"]);
    if (dateProblem) return dateProblem;
    const search = searchParams.get("search")?.trim();
    // Trips with any day between the two, unlike from_date/to_date, which look at the first day only.
    const daysFrom = searchParams.get("days_from");
    const daysTo = searchParams.get("days_to");
    for (const day of [daysFrom, daysTo]) {
      if (day !== null && !isValidDateString(day)) return apiError("Invalid date", 400);
    }
    const upcoming = searchParams.get("upcoming") === "true";
    const { from: offset, to: rangeEnd, pageSize } = parsePageParams(searchParams, {
      defaultPageSize: 10,
      maxPageSize: 200,
    });

    const includeSummary = searchParams.get("include_summary") === "true";

    let summary;
    if (includeSummary) {
      const today = todayStr();

      const [upcomingRes, overdueRes, completedRes, cancelledRes, finance] = await Promise.all([
        supabaseAdmin
          .from("trip_bookings")
          .select("id", { count: "exact", head: true })
          .eq("status", "confirmed")
          .gte("start_date", today),
        supabaseAdmin
          .from("trip_bookings")
          .select("id", { count: "exact", head: true })
          .eq("status", "confirmed")
          .lt("start_date", today),
        supabaseAdmin
          .from("trip_bookings")
          .select("id", { count: "exact", head: true })
          .eq("status", "completed"),
        supabaseAdmin
          .from("trip_bookings")
          .select("id", { count: "exact", head: true })
          .eq("status", "cancelled"),
        readAll<TripMoney>((start, end) =>
          supabaseAdmin
            .from("trip_bookings")
            .select("total_cost, amount_received")
            .eq("status", "completed")
            .order("id", { ascending: true })
            .range(start, end),
        ),
      ]);

      for (const res of [upcomingRes, overdueRes, completedRes, cancelledRes]) {
        if (res.error) {
          return serverError(res.error);
        }
      }

      const { cost: totalCost, received: totalReceived } = addUp(finance);
      summary = {
        upcomingCount: upcomingRes.count ?? 0,
        overdueCount: overdueRes.count ?? 0,
        completedCount: completedRes.count ?? 0,
        cancelledCount: cancelledRes.count ?? 0,
        totalCost,
        totalReceived,
        totalProfit: totalReceived - totalCost,
      };
    }


    let dataQuery = supabaseAdmin
      .from("trip_bookings")
      .select(
        `
        *,
        vehicles (vehicle_number, company, model),
        drivers (id, name, phone)
      `,
        { count: "exact" },
      )
      .range(offset, rangeEnd);

    // Completed/cancelled are history views — most recent first. Everything
    // else (confirmed, including overdue/upcoming) is soonest-first so the
    // most urgent booking surfaces at the top.
    const sortAscending = !(status === "completed" || status === "cancelled");

    if (upcoming) {
      dataQuery = dataQuery
        .eq("status", "confirmed")
        .gte("start_date", todayStr())
        .order("start_date", { ascending: true })
        .order("id", { ascending: true });
    } else {
      dataQuery = dataQuery
        .order("start_date", { ascending: sortAscending })
        .order("id", { ascending: sortAscending });
    }

    if (status && VALID_STATUSES.includes(status as TripBookingStatus)) {
      dataQuery = dataQuery.eq("status", status);
    }
    const idParam = searchParams.get("id");
    if (idParam !== null) {
      const id = parseId(idParam);
      if (id === null) return apiError("Invalid booking id", 400);
      dataQuery = dataQuery.eq("id", id);
    }
    const vehicleParam = searchParams.get("vehicle_id");
    if (vehicleParam !== null) {
      const vehicleId = parseId(vehicleParam);
      if (vehicleId === null) return apiError("Invalid vehicle_id", 400);
      dataQuery = dataQuery.eq("vehicle_id", vehicleId);
    }
    if (onDate) {
      // Exact-date match takes precedence over the from/to range — the two
      // are alternative ways to narrow by date, not meant to be combined.
      dataQuery = dataQuery.eq("start_date", onDate);
    } else {
      if (fromDate) {
        dataQuery = dataQuery.gte("start_date", fromDate);
      }
      if (toDate) {
        dataQuery = dataQuery.lte("start_date", toDate);
      }
    }
    // The trip's last day (its first, when it has no other) is on or after the start of the range.
    const runsInto = daysFrom ? `end_date.gte.${daysFrom},and(end_date.is.null,start_date.gte.${daysFrom})` : null;
    if (daysTo) dataQuery = dataQuery.lte("start_date", daysTo);
    if (runsInto) dataQuery = dataQuery.or(runsInto);
    if (search) {
      // Raw text in an .or() string is parsed as filter syntax: a comma
      // 500s, and crafted text can add its own OR conditions.
      dataQuery = dataQuery.or(searchFilter(search));
    }

    const { data, error, count } = await dataQuery;

    if (error) {
      return serverError(error);
    }

    // What the trips in the list add up to, all pages of them.
    let listTotals;
    if (searchParams.get("include_list_totals") === "true") {
      const rows = await readAll<TripMoney>((start, end) => {
        let q = supabaseAdmin
          .from("trip_bookings")
          .select("total_cost, amount_received")
          .eq("status", "completed")
          .order("id", { ascending: true })
          .range(start, end);
        if (daysTo) q = q.lte("start_date", daysTo);
        if (runsInto) q = q.or(runsInto);
        if (search) q = q.or(searchFilter(search));
        return q;
      });
      const { received, cost } = addUp(rows);
      listTotals = { received, cost, profit: received - cost };
    }

    return apiSuccess({
      data: data || [],
      total: count ?? 0,
      summary,
      ...(listTotals ? { list_totals: listTotals } : {}),
    });
  } catch (err: unknown) {
    return handleApiError(err);
  }
}

// ─── POST ───

export async function POST(req: Request) {
  try {
    const authUser = await requireAdminAuth();
    const body: CreateTripBookingPayload = (await readJsonObject(req)) as Awaited<ReturnType<Request["json"]>>;
    if (!body) return apiError("Invalid request body", 400);
    const inputError = tripInputProblem(body);
    if (inputError) return inputError;

    const customerName = body.customer_name?.trim();
    if (!customerName) {
      return apiError("Customer name is required", 400);
    }

    const fromLocation = body.from_location?.trim();
    const toLocation = body.to_location?.trim();
    if (!fromLocation || !toLocation) {
      return apiError("From and to locations are required", 400);
    }

    if (!body.start_date) {
      return apiError("Start date is required", 400);
    }

    if (!body.vehicle_type || !VALID_VEHICLE_TYPES.includes(body.vehicle_type)) {
      return apiError("A valid vehicle_type is required", 400);
    }

    if (body.end_date && new Date(body.end_date) < new Date(body.start_date)) {
      return apiError("End date cannot be before start date", 400);
    }

    let seatingCapacity: number | null = null;
    if (body.seating_capacity !== undefined && body.seating_capacity !== null) {
      if (!SEATING_CAPACITY_TYPES.includes(body.vehicle_type)) {
        return apiError(
          "seating_capacity only applies to Car, Bus, or Tempo Traveller",
          400,
        );
      }
      seatingCapacity = Number(body.seating_capacity);
      if (!Number.isFinite(seatingCapacity) || seatingCapacity <= 0) {
        return apiError("seating_capacity must be a positive number", 400);
      }
    }

    if (body.vehicle_id) {
      const { data: vehicle, error: vErr } = await supabaseAdmin
        .from("vehicles")
        .select("id")
        .eq("id", Number(body.vehicle_id))
        .single();

      if (vErr || !vehicle) {
        return apiError("Vehicle not found", 400);
      }
    }

    if (body.driver_id) {
      const { data: driver, error: dErr } = await supabaseAdmin
        .from("drivers")
        .select("id, is_active")
        .eq("id", Number(body.driver_id))
        .single();

      if (dErr || !driver) {
        return apiError("Driver not found", 400);
      }
      if (!driver.is_active) {
        return apiError("Selected driver is inactive", 400);
      }
    }

    const customerPhone = body.customer_phone?.trim();
    if (customerPhone && !PHONE_REGEX.test(customerPhone)) {
      return apiError(
        "Invalid customer phone number (must be 10 digits starting with 6-9)",
        400,
      );
    }

    if (body.quoted_amount !== undefined && body.quoted_amount !== null) {
      const quoted = Number(body.quoted_amount);
      if (!Number.isFinite(quoted) || quoted < 0) {
        return apiError("Quoted amount must be a non-negative number", 400);
      }
    }

    const advanceAmount = Number(body.advance_amount ?? 0);
    if (!Number.isFinite(advanceAmount) || advanceAmount < 0) {
      return apiError("Advance amount must be a non-negative number", 400);
    }

    const notes = body.notes?.trim() || null;
    if (notes && notes.length > 500) {
      return apiError("Notes must be 500 characters or fewer", 400);
    }

    // Asked last, once the rest of the booking is known to be good.
    const { refusal, bookedOver } = await checkClashes(
      {
        vehicleId: body.vehicle_id ? Number(body.vehicle_id) : null,
        driverId: body.driver_id ? Number(body.driver_id) : null,
        startDate: body.start_date,
        endDate: body.end_date || null,
      },
      body,
    );
    if (refusal) return refusal;

    const insertPayload = {
      customer_name: customerName,
      customer_phone: customerPhone || null,
      from_location: fromLocation,
      to_location: toLocation,
      start_date: body.start_date,
      end_date: body.end_date || null,
      vehicle_type: body.vehicle_type,
      seating_capacity: seatingCapacity,
      vehicle_id: body.vehicle_id ? Number(body.vehicle_id) : null,
      driver_id: body.driver_id ? Number(body.driver_id) : null,
      status: "confirmed" as const,
      quoted_amount:
        body.quoted_amount !== undefined && body.quoted_amount !== null
          ? Number(body.quoted_amount)
          : null,
      advance_amount: advanceAmount,
      notes,
      created_by: authUser.id,
      updated_by: authUser.id,
    };

    const { data: newBooking, error } = await supabaseAdmin
      .from("trip_bookings")
      .insert([insertPayload])
      .select("*")
      .single();

    if (error) {
      return serverError(error);
    }

    after(async () => {
      await logActivity({
        action: "CREATE_TRIP_BOOKING",
        userId: authUser.id,
        userEmail: authUser.email,
        userDisplayName: authUser.displayName,
        tableName: "trip_bookings",
        recordId: newBooking.id,
        details: {
          vehicle_type: insertPayload.vehicle_type,
          start_date: insertPayload.start_date,
          ...(bookedOver.length > 0 ? { double_booked_with: bookedOver } : {}),
        },
      });
    });

    return apiSuccess({ booking: newBooking }, "Booking created", 201);
  } catch (err: unknown) {
    return handleApiError(err);
  }
}

// ─── PUT ───

export async function PUT(req: Request) {
  try {
    const authUser = await requireStrictAdminAuth();
    const body = (await readJsonObject(req)) as Awaited<ReturnType<Request["json"]>>;
    if (!body) return apiError("Invalid request body", 400);
    const inputError = tripInputProblem(body);
    if (inputError) return inputError;
    const { id, ...fields } = body;

    if (parseId(id) === null) {
      return apiError("Missing booking ID", 400);
    }

    const { data: existing, error: existingErr } = await supabaseAdmin
      .from("trip_bookings")
      .select("id, status, vehicle_type, start_date, end_date, vehicle_id, driver_id")
      .eq("id", Number(id))
      .single();

    if (existingErr || !existing) {
      return apiError("Booking not found", 404);
    }

    // A completed trip can be corrected, but stays completed (decision 0020).
    const isCompleted = existing.status === "completed";
    if (isCompleted && fields.status !== undefined) {
      return apiError("A completed trip cannot change status", 400);
    }
    if (isCompleted && fields.vehicle_id !== undefined && !fields.vehicle_id) {
      return apiError("A completed trip needs a vehicle", 400);
    }

    const updatePayload: Record<string, unknown> = {
      updated_by: authUser.id,
    };

    if (fields.status !== undefined) {
      if (fields.status !== "cancelled") {
        return apiError(
          "status can only be set to 'cancelled' here — completion happens via trip creation",
          400,
        );
      }
      updatePayload.status = "cancelled";
    }

    if (fields.customer_name !== undefined) {
      const name = fields.customer_name?.trim();
      if (!name) {
        return apiError("Customer name cannot be empty", 400);
      }
      updatePayload.customer_name = name;
    }

    if (fields.customer_phone !== undefined) {
      const phone = fields.customer_phone?.trim();
      if (phone && !PHONE_REGEX.test(phone)) {
        return apiError(
          "Invalid customer phone (must be 10 digits starting with 6-9)",
          400,
        );
      }
      updatePayload.customer_phone = phone || null;
    }

    if (fields.from_location !== undefined) {
      const loc = fields.from_location?.trim();
      if (!loc) {
        return apiError("From location cannot be empty", 400);
      }
      updatePayload.from_location = loc;
    }

    if (fields.to_location !== undefined) {
      const loc = fields.to_location?.trim();
      if (!loc) {
        return apiError("To location cannot be empty", 400);
      }
      updatePayload.to_location = loc;
    }

    if (fields.start_date !== undefined) {
      if (!fields.start_date) {
        return apiError("Start date cannot be empty", 400);
      }
      updatePayload.start_date = fields.start_date;
    }

    if (fields.end_date !== undefined) {
      updatePayload.end_date = fields.end_date || null;
    }

    const effectiveVehicleType =
      (updatePayload.vehicle_type as VehicleType | undefined) ??
      fields.vehicle_type ??
      existing.vehicle_type;

    if (fields.vehicle_type !== undefined) {
      if (!VALID_VEHICLE_TYPES.includes(fields.vehicle_type)) {
        return apiError("A valid vehicle_type is required", 400);
      }
      updatePayload.vehicle_type = fields.vehicle_type;
    }

    if (fields.seating_capacity !== undefined) {
      if (fields.seating_capacity === null) {
        updatePayload.seating_capacity = null;
      } else {
        if (!SEATING_CAPACITY_TYPES.includes(effectiveVehicleType)) {
          return apiError(
            "seating_capacity only applies to Car, Bus, or Tempo Traveller",
            400,
          );
        }
        const seating = Number(fields.seating_capacity);
        if (!Number.isFinite(seating) || seating <= 0) {
          return apiError("seating_capacity must be a positive number", 400);
        }
        updatePayload.seating_capacity = seating;
      }
    }

    if (fields.vehicle_id !== undefined) {
      if (fields.vehicle_id) {
        const { data: vehicle, error: vErr } = await supabaseAdmin
          .from("vehicles")
          .select("id")
          .eq("id", Number(fields.vehicle_id))
          .single();

        if (vErr || !vehicle) {
          return apiError("Vehicle not found", 400);
        }
      }
      updatePayload.vehicle_id = fields.vehicle_id ? Number(fields.vehicle_id) : null;
    }

    if (fields.driver_id !== undefined) {
      if (fields.driver_id) {
        const { data: driver, error: dErr } = await supabaseAdmin
          .from("drivers")
          .select("id, is_active")
          .eq("id", Number(fields.driver_id))
          .single();

        if (dErr || !driver) {
          return apiError("Driver not found", 400);
        }
        // The driver who made a finished trip may have left since.
        const keptDriver = isCompleted && Number(fields.driver_id) === existing.driver_id;
        if (!driver.is_active && !keptDriver) {
          return apiError("Selected driver is inactive", 400);
        }
      }
      updatePayload.driver_id = fields.driver_id ? Number(fields.driver_id) : null;
    }

    if (fields.quoted_amount !== undefined) {
      if (fields.quoted_amount === null) {
        updatePayload.quoted_amount = null;
      } else {
        const quoted = Number(fields.quoted_amount);
        if (!Number.isFinite(quoted) || quoted < 0) {
          return apiError("Quoted amount must be a non-negative number", 400);
        }
        updatePayload.quoted_amount = quoted;
      }
    }

    if (fields.advance_amount !== undefined) {
      const advance = Number(fields.advance_amount);
      if (!Number.isFinite(advance) || advance < 0) {
        return apiError("Advance amount must be a non-negative number", 400);
      }
      updatePayload.advance_amount = advance;
    }

    if (fields.notes !== undefined) {
      const notes = fields.notes?.trim() || null;
      if (notes && notes.length > 500) {
        return apiError("Notes must be 500 characters or fewer", 400);
      }
      updatePayload.notes = notes;
    }

    if (isCompleted) {
      if (fields.trip_type !== undefined) {
        if (!VALID_TRIP_TYPES.includes(fields.trip_type)) {
          return apiError("A valid trip_type is required", 400);
        }
        updatePayload.trip_type = fields.trip_type;
      }
      if (fields.cost_items !== undefined) {
        const costs = validateCostItems(fields.cost_items);
        if (!costs.valid) return apiError(costs.error, 400);
        updatePayload.cost_items = costs.parsed;
        updatePayload.total_cost = costs.parsed.reduce((total, item) => total + item.amount, 0);
      }
      if (fields.amount_received !== undefined) {
        // `Number(null)` and `Number("")` are 0: a blank amount must not be saved as nothing received.
        const received = Number(fields.amount_received);
        if (fields.amount_received === null || fields.amount_received === "" || !Number.isFinite(received) || received < 0) {
          return apiError("Amount received must be a non-negative number", 400);
        }
        updatePayload.amount_received = received;
      }
    }

    // Compare with what is stored, so changing one date alone cannot put the end first.
    // Only when a date is being changed: a row already stored the wrong way round
    // must still be cancellable.
    if (fields.start_date !== undefined || fields.end_date !== undefined) {
      const startDate = (updatePayload.start_date ?? existing.start_date) as string | null;
      const endDate = (fields.end_date !== undefined ? updatePayload.end_date : existing.end_date) as string | null;
      if (startDate && endDate && new Date(endDate) < new Date(startDate)) {
        return apiError("End date cannot be before start date", 400);
      }
    }

    // Asks only about what this edit changes: a new phone number on a trip
    // booked twice on purpose must not ask again, nor must giving it a driver
    // ask about its vehicle. New days ask about both.
    let bookedOver: number[] = [];
    if (existing.status === "confirmed" && updatePayload.status === undefined) {
      const vehicleId = (fields.vehicle_id !== undefined ? updatePayload.vehicle_id : existing.vehicle_id) as number | null;
      const driverId = (fields.driver_id !== undefined ? updatePayload.driver_id : existing.driver_id) as number | null;
      const startDate = (updatePayload.start_date ?? existing.start_date) as string;
      const endDate = (fields.end_date !== undefined ? updatePayload.end_date : existing.end_date) as string | null;
      const newDays = startDate !== existing.start_date || endDate !== existing.end_date;
      const check = await checkClashes(
        {
          vehicleId: newDays || vehicleId !== existing.vehicle_id ? vehicleId : null,
          driverId: newDays || driverId !== existing.driver_id ? driverId : null,
          startDate,
          endDate,
          exceptId: existing.id,
        },
        fields,
      );
      if (check.refusal) return check.refusal;
      bookedOver = check.bookedOver;
    }

    const { data: updated, error } = await supabaseAdmin
      .from("trip_bookings")
      .update(updatePayload)
      .eq("id", Number(id))
      .select("*")
      .single();

    if (error) {
      return serverError(error);
    }

    after(async () => {
      await logActivity({
        action: "UPDATE_TRIP_BOOKING",
        userId: authUser.id,
        userEmail: authUser.email,
        userDisplayName: authUser.displayName,
        tableName: "trip_bookings",
        recordId: Number(id),
        details: bookedOver.length > 0 ? { ...updatePayload, double_booked_with: bookedOver } : updatePayload,
      });
    });

    return apiSuccess({ booking: updated }, "Booking updated");
  } catch (err: unknown) {
    return handleApiError(err);
  }
}

// ─── DELETE ───

export async function DELETE(req: Request) {
  try {
    const authUser = await requireStrictAdminAuth();

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id || parseId(id) === null) {
      return apiError("Missing booking ID", 400);
    }

    const { error } = await supabaseAdmin
      .from("trip_bookings")
      .delete()
      .eq("id", Number(id));

    if (error) {
      return serverError(error);
    }

    after(async () => {
      await logActivity({
        action: "DELETE_TRIP_BOOKING",
        userId: authUser.id,
        userEmail: authUser.email,
        userDisplayName: authUser.displayName,
        tableName: "trip_bookings",
        recordId: Number(id),
        details: { deleted: true },
      });
    });

    return apiSuccess(null, "Booking deleted");
  } catch (err: unknown) {
    return handleApiError(err);
  }
}
