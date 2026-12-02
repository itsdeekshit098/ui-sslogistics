/**
 * Where a vehicle's document lives in storage, decided by the server alone.
 *
 * The path used to be built from a vehicle number sent by the client, so a hand-made
 * request (or a reused number after a rename) could overwrite another vehicle's file.
 * It is now keyed on the vehicle's id, which never changes and is never taken from
 * the client's idea of the path.
 */

const EXTENSION_BY_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/gif": "gif",
  "image/webp": "webp",
  "image/heic": "heic",
  "image/heif": "heif",
  "application/pdf": "pdf",
  "application/vnd.ms-excel": "xls",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
};

/** The extension for an allowed MIME type, or null when the type is not allowed. */
export function extensionForMime(mime: string): string | null {
  return EXTENSION_BY_MIME[mime] ?? null;
}

/** `<vehicleId>/<documentType>.<ext>`: unique per vehicle and per document type. */
export function documentStoragePath(vehicleId: number, documentType: string, extension: string): string {
  return `${vehicleId}/${documentType}.${extension}`;
}

/** True for a stored path that is safe to hand to storage (no traversal, no leading slash). */
export function isSafeStoragePath(path: unknown): path is string {
  return (
    typeof path === "string" &&
    path.length > 0 &&
    path.length <= 300 &&
    !path.includes("..") &&
    !path.startsWith("/") &&
    !path.includes("\\")
  );
}
