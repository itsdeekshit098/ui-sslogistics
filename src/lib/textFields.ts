import { apiError } from "@/lib/apiResponse";

/**
 * Text fields must be text and not too long. Without this an object is saved as
 * "[object Object]" (or crashes the route on `.trim()`), and a 5,000-character
 * name is accepted. Absent and empty fields are left to the route's own checks.
 */
export function textFieldsProblem(body: object, limits: Record<string, number>): Response | null {
  for (const [key, max] of Object.entries(limits)) {
    const value = (body as Record<string, unknown>)[key];
    if (value === null || value === undefined || value === "") continue;
    if (typeof value !== "string") return apiError(`${key} must be text`, 400);
    if (value.trim().length > max) return apiError(`${key} can be at most ${max} characters`, 400);
  }
  return null;
}
