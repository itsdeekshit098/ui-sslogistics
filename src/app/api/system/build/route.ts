import { apiSuccess, handleApiError } from "@/lib/apiResponse";
import { BUILD_INFO } from "@/lib/buildInfo";

// Public, like app-version: says which build the server is running (version,
// commit, branch, build time). Nothing in it is secret, and it must answer
// signed out and in maintenance mode so anyone can check what is deployed.
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const res = apiSuccess(BUILD_INFO);
    // A cached answer would defeat the point: always the live build.
    res.headers.set("Cache-Control", "no-store");
    return res;
  } catch (err: unknown) {
    return handleApiError(err);
  }
}
