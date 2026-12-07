/**
 * `admin`: a signed-in page (the phone shape on phones). `phone`: only the
 * phone list shape, for a page that is already known to be on a phone.
 */
export type PageLoadingVariant = "admin" | "login" | "phone";

export interface PageSkeletonProps {
  variant: PageLoadingVariant;
}
