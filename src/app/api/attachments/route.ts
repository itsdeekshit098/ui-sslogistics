import { uploadMimeType } from "@/lib/uploadMime";
import { extensionForMime } from "@/app/api/vehicles/documents/documents.utils";
import { parseId } from "@/app/api/loans/loans.utils";
import { randomUUID } from "crypto";
import { after } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { requireAdminAuth, requireStrictAdminAuth } from "@/lib/auth";
import { logActivity } from "@/lib/activityLog";
import { apiSuccess, apiError, handleApiError, serverError } from "@/lib/apiResponse";

// The first many-files-per-record attachment table (sql/38_add_attachments.sql).
// Vehicle photos and client payment proofs share one private bucket and one
// pair of routes, split only by which parent they attach to — the auth tier
// is stricter for a payment proof than for a vehicle photo, since a
// receivables ledger is as sensitive as the rest of the money modules.
//
// Unlike the vehicle-documents route (deterministic path, upsert: true, one
// file per slot), every object here gets a random UUID path so many files can
// sit against the same record without collision.

const BUCKET_NAME = "attachments";

const OWNER_TYPES = ["vehicle", "client_entry", "loan"] as const;
type OwnerType = (typeof OWNER_TYPES)[number];

function isOwnerType(value: string | null): value is OwnerType {
  return !!value && (OWNER_TYPES as readonly string[]).includes(value);
}

/** Max upload size: 10 MB — mirrors the vehicle-documents route. */
const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_CAPTION = 60;
/** The end of a longer name is kept, since that holds the extension. */
const MAX_FILE_NAME = 255;

const IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  // iPhone's default camera format — Chrome/Firefox can't render it as an
  // <img> preview (no browser HEIC decoder), so AttachmentsPanel's onError
  // handler falls back to a generic file icon for these; upload/download
  // still work fine.
  "image/heic",
  "image/heif",
] as const;

/** A vehicle photo is image-only; a payment proof or loan document is usually
 * a PDF, occasionally a plain-text note (e.g. a pasted statement excerpt). */
const ALLOWED_MIME_TYPES: Record<OwnerType, readonly string[]> = {
  vehicle: IMAGE_MIME_TYPES,
  client_entry: [...IMAGE_MIME_TYPES, "application/pdf", "text/plain"],
  loan: [...IMAGE_MIME_TYPES, "application/pdf", "text/plain"],
};

const OWNER_COLUMN: Record<OwnerType, "vehicle_id" | "client_entry_id" | "loan_id"> = {
  vehicle: "vehicle_id",
  client_entry: "client_entry_id",
  loan: "loan_id",
};

const SELECT_COLUMNS =
  "id, vehicle_id, client_entry_id, loan_id, storage_path, file_name, mime_type, size_bytes, caption, created_at";

/**
 * A client-entry or loan attachment is money-module data, gated the same as
 * every other money route (requireStrictAdminAuth, GET included). A vehicle
 * photo only needs the ordinary admin tier, matching the existing documents
 * routes.
 */
async function requireAuthFor(ownerType: OwnerType) {
  return ownerType === "vehicle" ? requireAdminAuth() : requireStrictAdminAuth();
}

async function parentExists(ownerType: OwnerType, ownerId: number): Promise<boolean> {
  const table =
    ownerType === "vehicle" ? "vehicles" : ownerType === "loan" ? "loans" : "client_ledger_entries";
  const { data } = await supabaseAdmin.from(table).select("id").eq("id", ownerId).maybeSingle();
  return !!data;
}

// ─── GET — list attachments for one owner ───

export async function GET(req: Request) {
  try {
    // Every owner type needs at least this; the stricter check follows below.
    await requireAdminAuth();

    const { searchParams } = new URL(req.url);
    const ownerType = searchParams.get("owner_type");
    const ownerIdParam = searchParams.get("owner_id");

    if (!isOwnerType(ownerType)) {
      return apiError(`owner_type must be one of: ${OWNER_TYPES.join(", ")}`, 400);
    }
    const ownerId = parseId(ownerIdParam);
    if (ownerId === null) {
      return apiError("Missing or invalid owner_id", 400);
    }

    await requireAuthFor(ownerType);

    const { data, error, count } = await supabaseAdmin
      .from("attachments")
      .select(SELECT_COLUMNS, { count: "exact" })
      .eq(OWNER_COLUMN[ownerType], ownerId)
      .order("created_at", { ascending: false });

    if (error) return serverError(error);

    return apiSuccess({ data: data ?? [], total: count ?? data?.length ?? 0 });
  } catch (err: unknown) {
    return handleApiError(err);
  }
}

// ─── POST — upload a file against one owner ───

export async function POST(req: Request) {
  try {
    await requireAdminAuth();

    // A body that is not a form upload is the caller's mistake, not a server error.
    const formData = await req.formData().catch(() => null);
    if (!formData) return apiError("Invalid upload", 400);
    const file = formData.get("file");
    const ownerTypeRaw = formData.get("owner_type");
    const ownerType = typeof ownerTypeRaw === "string" ? ownerTypeRaw : null;

    // Optional: what the picture shows ("Front").
    const captionRaw = formData.get("caption");
    const caption = typeof captionRaw === "string" ? captionRaw.trim() : "";

    if (!isOwnerType(ownerType)) {
      return apiError(`owner_type must be one of: ${OWNER_TYPES.join(", ")}`, 400);
    }
    if (caption.length > MAX_CAPTION) {
      return apiError(`caption must be at most ${MAX_CAPTION} characters`, 400);
    }
    const ownerId = parseId(formData.get("owner_id"));
    if (ownerId === null) {
      return apiError("Missing or invalid owner_id", 400);
    }
    if (!(file instanceof File)) {
      return apiError("Missing file", 400);
    }

    const authUser = await requireAuthFor(ownerType);

    if (file.size > MAX_FILE_SIZE) {
      return apiError("File exceeds maximum size of 10 MB", 400);
    }
    const mimeType = uploadMimeType(file);
    if (!ALLOWED_MIME_TYPES[ownerType].includes(mimeType)) {
      return apiError(
        ownerType === "vehicle"
          ? "Invalid file type. Allowed: JPEG, PNG, GIF, WebP, HEIC"
          : "Invalid file type. Allowed: JPEG, PNG, GIF, WebP, HEIC, PDF, TXT",
        400,
      );
    }

    if (!(await parentExists(ownerType, ownerId))) {
      return apiError(
        ownerType === "vehicle"
          ? "Vehicle not found"
          : ownerType === "loan"
            ? "Loan not found"
            : "Statement entry not found",
        404,
      );
    }

    // From the checked type, never the name: a name can hold slashes.
    const extension = extensionForMime(mimeType) ?? "txt";
    const fileName = file.name.slice(-MAX_FILE_NAME);
    const prefix =
      ownerType === "vehicle" ? "vehicles" : ownerType === "loan" ? "loans" : "client-entries";
    const storagePath = `${prefix}/${ownerId}/${randomUUID()}.${extension}`;

    const buffer = await file.arrayBuffer();
    const { error: uploadError } = await supabaseAdmin.storage
      .from(BUCKET_NAME)
      .upload(storagePath, buffer, { contentType: mimeType, upsert: false });

    if (uploadError) return serverError(uploadError);

    const { data: attachment, error: insertError } = await supabaseAdmin
      .from("attachments")
      .insert([
        {
          [OWNER_COLUMN[ownerType]]: ownerId,
          storage_path: storagePath,
          file_name: fileName,
          mime_type: mimeType,
          size_bytes: file.size,
          ...(caption ? { caption } : {}),
          uploaded_by: authUser.id,
        },
      ])
      .select(SELECT_COLUMNS)
      .single();

    if (insertError) {
      // A failed row write must not leave an orphaned object behind.
      await supabaseAdmin.storage.from(BUCKET_NAME).remove([storagePath]);
      return serverError(insertError);
    }

    after(async () => {
      await logActivity({
        action: "UPLOAD_ATTACHMENT",
        userId: authUser.id,
        userEmail: authUser.email,
        userDisplayName: authUser.displayName,
        tableName: "attachments",
        recordId: attachment.id,
        details: { owner_type: ownerType, owner_id: ownerId, file_name: fileName },
      });
    });

    return apiSuccess({ attachment }, "File uploaded", 201);
  } catch (err: unknown) {
    return handleApiError(err);
  }
}

// ─── DELETE — remove one attachment ───

export async function DELETE(req: Request) {
  try {
    await requireAdminAuth();

    const { searchParams } = new URL(req.url);
    const idParam = searchParams.get("id");
    const id = parseId(idParam) ?? Number.NaN;
    if (!idParam || !Number.isFinite(id)) {
      return apiError("Missing attachment ID", 400);
    }

    const { data: attachment, error: fetchErr } = await supabaseAdmin
      .from("attachments")
      .select("id, vehicle_id, client_entry_id, loan_id, storage_path, file_name")
      .eq("id", id)
      .maybeSingle();

    if (fetchErr) return serverError(fetchErr);
    if (!attachment) return apiError("Attachment not found", 404);

    const ownerType: OwnerType =
      attachment.client_entry_id != null
        ? "client_entry"
        : attachment.loan_id != null
          ? "loan"
          : "vehicle";
    const authUser = await requireAuthFor(ownerType);

    const { error: storageErr } = await supabaseAdmin.storage
      .from(BUCKET_NAME)
      .remove([attachment.storage_path]);
    if (storageErr) return serverError(storageErr);

    const { error } = await supabaseAdmin.from("attachments").delete().eq("id", id);
    if (error) return serverError(error);

    after(async () => {
      await logActivity({
        action: "DELETE_ATTACHMENT",
        userId: authUser.id,
        userEmail: authUser.email,
        userDisplayName: authUser.displayName,
        tableName: "attachments",
        recordId: id,
        details: { owner_type: ownerType, file_name: attachment.file_name },
      });
    });

    return apiSuccess(null, "Attachment deleted", 200);
  } catch (err: unknown) {
    return handleApiError(err);
  }
}
