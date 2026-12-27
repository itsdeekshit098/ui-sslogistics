import { textFieldsProblem } from "@/lib/textFields";
import { parseId } from "@/app/api/loans/loans.utils";
import { apiSuccess, apiError, handleApiError, serverError, readJsonObject } from "@/lib/apiResponse";
import { supabaseAdmin } from "@/lib/supabase";
import { likeOrPattern } from "@/lib/escapeLike";
import { requireAdminAuth, requireStrictAdminAuth } from "@/lib/auth";
import { logActivity } from "@/lib/activityLog";
import { after } from "next/server";
import type { CreateTechnicianPayload } from "@/components/techniciansPage";

const PHONE_REGEX = /^[6-9]\d{9}$/;

/** Longest each free-text field may be. */
const TEXT_LIMITS = { name: 100, phone: 20, location: 150 };

const isSkillList = (value: unknown): boolean =>
  Array.isArray(value) && value.length <= 50 && value.every((v) => typeof v === "string" && v.trim() !== "" && v.length <= 100);

export async function GET(req: Request) {
  try {
    // Not drivers: phone numbers of people outside the company, and no driver screen reads it.
    await requireAdminAuth();

    const { searchParams } = new URL(req.url);
    const includeInactive = searchParams.get("include_inactive") === "true";
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const pageSize = Math.min(
      200,
      Math.max(1, Number(searchParams.get("pageSize")) || 50),
    );
    const search = searchParams.get("search")?.trim() ?? "";

    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    let query = supabaseAdmin
      .from("technicians")
      .select("*", { count: "exact" })
      .order("name", { ascending: true });

    if (!includeInactive) {
      query = query.eq("is_active", true);
    }

    if (search) {
      // Escape characters that have special meaning in PostgREST filter syntax
      const pattern = likeOrPattern(search);
      query = query.or(
        `name.ilike.${pattern},phone.ilike.${pattern},location.ilike.${pattern}`,
      );
    }

    query = query.range(from, to);

    const { data, error, count } = await query;

    if (error) {
      return serverError(error);
    }

    return apiSuccess({ data: data ?? [], total: count ?? 0 });
  } catch (err: unknown) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const authUser = await requireAdminAuth();
    const body: CreateTechnicianPayload = (await readJsonObject(req)) as Awaited<ReturnType<Request["json"]>>;
    if (!body) return apiError("Invalid request body", 400);
    const textError = textFieldsProblem(body, TEXT_LIMITS);
    if (textError) return textError;

    if (!body.name || body.name.trim() === "") {
      return apiError("Name is required", 400);
    }

    const phone = body.phone?.trim();
    if (phone && !PHONE_REGEX.test(phone)) {
      return apiError("Invalid phone number (must be 10 digits)", 400);
    }

    if (!isSkillList(body.specializations)) {
      return apiError("Specializations must be a list of short names", 400);
    }

    const insertPayload = {
      name: body.name.trim(),
      phone: phone || null,
      location: body.location?.trim() || null,
      specializations: body.specializations,
      is_active: true,
      created_by: authUser.id,
      updated_by: authUser.id,
    };

    const { data: newTech, error } = await supabaseAdmin
      .from("technicians")
      .insert([insertPayload])
      .select("*")
      .single();

    if (error) {
      if (error.code === "23505") {
        return apiError("A technician with this name already exists", 409);
      }
      return serverError(error);
    }

    after(async () => {
      await logActivity({
        action: "CREATE_TECHNICIAN",
        userId: authUser.id,
        userEmail: authUser.email,
        userDisplayName: authUser.displayName,
        tableName: "technicians",
        recordId: newTech.id,
        details: insertPayload,
      });
    });

    return apiSuccess({ technician: newTech }, "Technician created", 201);
  } catch (err: unknown) {
    return handleApiError(err);
  }
}

export async function PUT(req: Request) {
  try {
    const authUser = await requireStrictAdminAuth();
    const body = (await readJsonObject(req)) as Awaited<ReturnType<Request["json"]>>;
    if (!body) return apiError("Invalid request body", 400);
    const textError = textFieldsProblem(body, TEXT_LIMITS);
    if (textError) return textError;
    const { id, ...fields } = body;

    if (parseId(id) === null) {
      return apiError("Missing technician ID", 400);
    }

    const updatePayload: Record<string, unknown> = {
      updated_by: authUser.id,
    };

    if (fields.name !== undefined) {
      if (!fields.name || fields.name.trim() === "") {
        return apiError("Name cannot be empty", 400);
      }
      updatePayload.name = fields.name.trim();
    }

    if (fields.phone !== undefined) {
      const phone = fields.phone?.trim();
      if (phone && !PHONE_REGEX.test(phone)) {
        return apiError("Invalid phone number (must be 10 digits)", 400);
      }
      updatePayload.phone = phone || null;
    }

    if (fields.location !== undefined) {
      updatePayload.location = fields.location?.trim() || null;
    }

    if (fields.specializations !== undefined) {
      if (!isSkillList(fields.specializations)) {
        return apiError("Specializations must be a list of short names", 400);
      }
      updatePayload.specializations = fields.specializations;
    }

    if (fields.is_active !== undefined) {
      // `Boolean("false")` is true, so only a real boolean is accepted.
      if (typeof fields.is_active !== "boolean") return apiError("is_active must be true or false", 400);
      updatePayload.is_active = fields.is_active;
    }

    const { data: updatedTech, error } = await supabaseAdmin
      .from("technicians")
      .update(updatePayload)
      .eq("id", Number(id))
      .select("*")
      .maybeSingle();

    if (error) {
      return serverError(error);
    }
    if (!updatedTech) return apiError("Technician not found", 404);

    after(async () => {
      await logActivity({
        action: "UPDATE_TECHNICIAN",
        userId: authUser.id,
        userEmail: authUser.email,
        userDisplayName: authUser.displayName,
        tableName: "technicians",
        recordId: Number(id),
        details: updatePayload,
      });
    });

    return apiSuccess({ technician: updatedTech }, "Technician updated", 200);
  } catch (err: unknown) {
    return handleApiError(err);
  }
}

export async function DELETE(req: Request) {
  try {
    const authUser = await requireStrictAdminAuth();

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id || parseId(id) === null) {
      return apiError("Missing technician ID", 400);
    }

    // Check if technician is used in repair records before deleting
    const { count, error: countErr } = await supabaseAdmin
      .from("repair_records")
      .select("id", { count: "exact", head: true })
      .eq("technician_id", Number(id));

    if (countErr) {
      return serverError(countErr);
    }

    if ((count ?? 0) > 0) {
      return apiError(
        "Cannot delete technician because they are linked to existing repair records. Deactivate them instead.",
        400,
      );
    }

    const { data: removed, error } = await supabaseAdmin
      .from("technicians")
      .delete()
      .eq("id", Number(id))
      .select("name");

    if (error) {
      return serverError(error);
    }

    after(async () => {
      await logActivity({
        action: "DELETE_TECHNICIAN",
        userId: authUser.id,
        userEmail: authUser.email,
        userDisplayName: authUser.displayName,
        tableName: "technicians",
        recordId: Number(id),
        details: { deleted: true, name: removed?.[0]?.name },
      });
    });

    return apiSuccess(null, "Technician deleted", 200);
  } catch (err: unknown) {
    return handleApiError(err);
  }
}
