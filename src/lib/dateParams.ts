import { apiError } from "@/lib/apiResponse";
import { isValidDateString } from "@/app/api/loans/loans.utils";

/** A 400 when one of these query dates is filled in but is not a real day; the database answered 500. */
export function dateParamsProblem(searchParams: URLSearchParams, names: string[]): Response | null {
  const bad = names.some((name) => {
    const value = searchParams.get(name);
    return value !== null && value !== "" && !isValidDateString(value);
  });
  return bad ? apiError("Invalid date (expected YYYY-MM-DD)", 400) : null;
}
