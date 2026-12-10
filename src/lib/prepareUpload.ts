/**
 * The host refuses a request body over about 4.5 MB, which a full-size phone
 * photo can pass. A photo that big is redrawn as a smaller JPEG before it is
 * sent. A HEIC photo is redrawn at any size, because only Safari can show one.
 * Anything else, or a photo this browser cannot read, goes as it is.
 */
export const SHRINK_OVER_BYTES = 4 * 1024 * 1024;
/** Longest side after shrinking: still sharp enough to read a document. */
const MAX_SIDE = 3000;

export async function prepareUpload(file: File): Promise<File> {
  const isHeic = /^image\/hei[cf]$/.test(file.type) || /\.hei[cf]$/i.test(file.name);
  const isBigPhoto = /^image\/(jpeg|png|webp)$/.test(file.type) && file.size > SHRINK_OVER_BYTES;
  if (!isHeic && !isBigPhoto) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext("2d");
    if (!context) return file;
    // JPEG has no see-through; without this a clear PNG would turn black.
    context.fillStyle = "white";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
    // A JPEG is often bigger than the HEIC it came from; that is fine while it still fits.
    const fits = blob && (blob.size < file.size || (isHeic && blob.size <= SHRINK_OVER_BYTES));
    if (!blob || !fits) return file;
    return new File([blob], `${file.name.replace(/\.[^.]+$/, "")}.jpg`, { type: "image/jpeg" });
  } catch {
    return file;
  }
}
