import { uploadMimeType } from "@/lib/uploadMime";
import { after } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { requireAdminAuth } from "@/lib/auth";
import { logActivity } from "@/lib/activityLog";
import { apiSuccess, apiError, handleApiError, serverError, readJsonObject } from "@/lib/apiResponse";
import { DATED_PAPERS } from "@/lib/datedPapers";
import { isMissingPaperDates } from "../paper-dates.utils";
import { parseId } from "@/app/api/loans/loans.utils";
import { documentStoragePath, extensionForMime, isSafeStoragePath } from "./documents.utils";

const BUCKET_NAME = "vehicle-documents";

/** Only these DB columns can be written via documentType */
const VALID_DOCUMENT_TYPES = [
  "rc_url",
  "fc_url",
  "insurance_url",
  "permit_url",
  "pollution_url",
  "tax_url",
] as const;

/** Max upload size: 10 MB */
const MAX_FILE_SIZE = 10 * 1024 * 1024;

function isValidDocumentType(
  value: string,
): value is (typeof VALID_DOCUMENT_TYPES)[number] {
  return (VALID_DOCUMENT_TYPES as readonly string[]).includes(value);
}

/**
 * Document types that carry a start/end validity date pair — removing the
 * file makes those dates meaningless (they'd otherwise keep showing an
 * expiry countdown for a document that no longer exists), so clear them too.
 */
const documentDates = (documentType: string) => DATED_PAPERS.find((p) => p.url === documentType);

/**
 * The vehicle a request names, with the path currently stored for this document type.
 * The path comes from here, never from the client.
 */
async function findVehicle(vehicleId: number, documentType: string) {
  const { data, error } = await supabaseAdmin
    .from("vehicles")
    .select(`id, vehicle_number, ${documentType}`)
    .eq("id", vehicleId)
    .maybeSingle();
  return { vehicle: data as unknown as Record<string, unknown> | null, error };
}

/**
 * POST — Upload a document to private storage and save the FILE PATH in the database.
 */
export async function POST(req: Request) {
  try {
    const authUser = await requireAdminAuth();
    // A body that is not a form upload is the caller's mistake, not a server error.
    const formData = await req.formData().catch(() => null);
    if (!formData) return apiError("Invalid upload", 400);
    const file = formData.get("file");
    const vehicleId = parseId(formData.get("vehicleId"));
    const documentType = formData.get("documentType");

    // vehicleNumber is still sent by older clients; it is ignored, the vehicle is looked up.
    if (!(file instanceof File) || vehicleId === null || typeof documentType !== "string" || !documentType) {
      return apiError("Missing required fields (file, vehicleId, documentType)", 400);
    }

    // Validate documentType against allowlist
    if (!isValidDocumentType(documentType)) {
      return apiError("Invalid document type", 400);
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return apiError("File exceeds maximum size of 10 MB", 400);
    }

    // Validate file MIME type; the extension comes from it, not from the file name.
    const mimeType = uploadMimeType(file);
    const fileExtension = extensionForMime(mimeType);
    if (!fileExtension) {
      return apiError(
        "Invalid file type. Allowed: JPEG, PNG, GIF, WebP, HEIC, PDF, Excel",
        400,
      );
    }

    const { vehicle, error: lookupError } = await findVehicle(vehicleId, documentType);
    if (lookupError) return serverError(lookupError);
    if (!vehicle) return apiError("Vehicle not found", 404);

    const previousPath = isSafeStoragePath(vehicle[documentType]) ? (vehicle[documentType] as string) : null;
    const filePath = documentStoragePath(vehicleId, documentType, fileExtension);

    const buffer = await file.arrayBuffer();
    const { error: uploadError } = await supabaseAdmin.storage
      .from(BUCKET_NAME)
      .upload(filePath, buffer, {
        contentType: mimeType,
        upsert: true,
      });

    if (uploadError) {
      return serverError(uploadError);
    }

    const updatePayload: Record<string, unknown> = { [documentType]: filePath };
    updatePayload.updated_by = authUser.id;

    const { error: dbError } = await supabaseAdmin
      .from("vehicles")
      .update(updatePayload)
      .eq("id", vehicleId);

    if (dbError) {
      // Do not leave a file nothing points at (unless it replaced the one that is still referenced).
      if (filePath !== previousPath) {
        await supabaseAdmin.storage.from(BUCKET_NAME).remove([filePath]);
      }
      return serverError(dbError);
    }

    // A replacement with another type (PDF -> JPG) or an older number-based path leaves the
    // previous file behind; remove it now that nothing points at it. Best effort.
    if (previousPath && previousPath !== filePath) {
      const { error: cleanupError } = await supabaseAdmin.storage.from(BUCKET_NAME).remove([previousPath]);
      if (cleanupError) console.error("Could not remove the replaced document", cleanupError.message);
    }

    after(() =>
      logActivity({
        action: "UPLOAD_DOCUMENT",
        userId: authUser.id,
        userEmail: authUser.email,
        userDisplayName: authUser.displayName,
        tableName: "vehicles",
        recordId: vehicleId,
        details: {
          vehicle_number: vehicle.vehicle_number,
          document_type: documentType,
          file_name: file.name,
          file_size_bytes: file.size,
        },
      }),
    );

    return apiSuccess({ filePath }, "Document saved", 201);
  } catch (err: unknown) {
    return handleApiError(err);
  }
}

/**
 * DELETE — Remove a document from private storage and clear the database column.
 */
export async function DELETE(req: Request) {
  try {
    const authUser = await requireAdminAuth();
    const body = (await readJsonObject(req)) as Awaited<ReturnType<Request["json"]>>;
    if (!body) return apiError("Invalid request body", 400);
    const vehicleId = parseId(body.vehicleId);
    const documentType = body.documentType;

    // body.filePath is ignored: the file removed is the one stored for this vehicle.
    if (vehicleId === null || typeof documentType !== "string" || !documentType) {
      return apiError("Missing vehicleId or documentType", 400);
    }

    // Validate documentType against allowlist
    if (!isValidDocumentType(documentType)) {
      return apiError("Invalid document type", 400);
    }

    const { vehicle, error: lookupError } = await findVehicle(vehicleId, documentType);
    if (lookupError) return serverError(lookupError);
    if (!vehicle) return apiError("Vehicle not found", 404);

    const filePath = vehicle[documentType];
    if (filePath !== null && filePath !== undefined && filePath !== "") {
      if (!isSafeStoragePath(filePath)) return apiError("Stored document path is invalid", 400);
      const { error: deleteError } = await supabaseAdmin.storage
        .from(BUCKET_NAME)
        .remove([filePath]);
      if (deleteError) {
        return serverError(deleteError);
      }
    }

    const updatePayload: Record<string, unknown> = { [documentType]: null };
    updatePayload.updated_by = authUser.id;
    const dated = documentDates(documentType);
    const save = (values: Record<string, unknown>) => supabaseAdmin.from("vehicles").update(values).eq("id", vehicleId);

    let { error: dbError } = await save(dated ? { ...updatePayload, [dated.start]: null, [dated.end]: null } : updatePayload);
    // Before sql/56 is applied there are no dates to clear, and the file is already gone.
    if (isMissingPaperDates(dbError)) ({ error: dbError } = await save(updatePayload));

    if (dbError) {
      return serverError(dbError);
    }

    after(() =>
      logActivity({
        action: "DELETE_DOCUMENT",
        userId: authUser.id,
        userEmail: authUser.email,
        userDisplayName: authUser.displayName,
        tableName: "vehicles",
        recordId: vehicleId,
        details: {
          document_type: documentType,
          file_path: filePath,
        },
      }),
    );

    return apiSuccess(null, "Document deleted successfully");
  } catch (err: unknown) {
    return handleApiError(err);
  }
}
