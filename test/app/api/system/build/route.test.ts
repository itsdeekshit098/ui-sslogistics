import { describe, expect, it } from "vitest";
import { GET } from "@/app/api/system/build/route";
import { BUILD_INFO } from "@/lib/buildInfo";

describe("GET /api/system/build", () => {
  it("answers the running build, never from a cache", async () => {
    const res = await GET();
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.data).toEqual(BUILD_INFO);
  });
});
