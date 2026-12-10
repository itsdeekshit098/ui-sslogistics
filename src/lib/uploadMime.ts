/**
 * The type to treat an uploaded file as. Some browsers send an iPhone photo
 * (HEIC) with no type at all, so for those the name decides.
 */
export function uploadMimeType(file: { name: string; type: string }): string {
  if (file.type && file.type !== "application/octet-stream") return file.type;
  const heic = /\.(hei[cf])$/i.exec(file.name);
  return heic ? `image/${heic[1].toLowerCase()}` : file.type;
}
