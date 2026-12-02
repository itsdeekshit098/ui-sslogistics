import { describe, it, expect, vi, beforeEach } from "vitest";

const uploads: string[] = [];
const removed: string[] = [];
const updates: Record<string, unknown>[] = [];
let vehicles: Record<number, Record<string, unknown>> = {};

vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  after: (fn: () => unknown) => void fn(),
}));
vi.mock("@/lib/auth", () => ({
  requireAdminAuth: async () => ({ id: "u1", email: "a@b.c", displayName: "A" }),
}));
vi.mock("@/lib/activityLog", () => ({ logActivity: async () => undefined }));
vi.mock("@/lib/supabase", () => ({
  supabaseAdmin: {
    storage: {
      from: () => ({
        upload: async (path: string) => {
          uploads.push(path);
          return { error: null };
        },
        remove: async (paths: string[]) => {
          removed.push(...paths);
          return { error: null };
        },
      }),
    },
    from: () => {
      let id = 0;
      const chain = {
        select: () => chain,
        eq: (_col: string, value: number) => {
          id = value;
          return chain;
        },
        maybeSingle: async () => ({ data: vehicles[id] ?? null, error: null }),
        update: (payload: Record<string, unknown>) => {
          updates.push(payload);
          return chain;
        },
        then: (resolve: (v: unknown) => unknown) => resolve({ error: null }),
      };
      return chain;
    },
  },
}));

import { POST, DELETE } from "@/app/api/vehicles/documents/route";

function upload(fields: Record<string, string>, type = "application/pdf") {
  const form = new FormData();
  form.set("file", new File(["x"], "scan.pdf", { type }));
  for (const [k, v] of Object.entries(fields)) form.set(k, v);
  return POST(new Request("http://t/api/vehicles/documents", { method: "POST", body: form }));
}

function del(body: unknown) {
  return DELETE(
    new Request("http://t/api/vehicles/documents", {
      method: "DELETE",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    }),
  );
}

beforeEach(() => {
  uploads.length = 0;
  removed.length = 0;
  updates.length = 0;
  vehicles = {
    1: { id: 1, vehicle_number: "AP39-1111", rc_url: "AP39-1111/rc_url.pdf" },
    2: { id: 2, vehicle_number: "AP39-2222", rc_url: "AP39-2222/rc_url.pdf" },
  };
});

describe("vehicle documents: the server decides the path", () => {
  it("ignores a vehicleNumber that belongs to another vehicle on upload", async () => {
    const res = await upload({ vehicleId: "1", documentType: "rc_url", vehicleNumber: "AP39-2222" });
    expect(res.status).toBe(201);
    expect(uploads).toEqual(["1/rc_url.pdf"]);
    expect(updates[0]).toMatchObject({ rc_url: "1/rc_url.pdf" });
    // Only vehicle 1's own previous (number-based) file is cleaned up, never vehicle 2's.
    expect(removed).toEqual(["AP39-1111/rc_url.pdf"]);
  });

  it("takes the extension from the file type, not its name", async () => {
    await upload({ vehicleId: "1", documentType: "rc_url" }, "image/png");
    expect(uploads).toEqual(["1/rc_url.png"]);
  });

  it("removes the old file when a document is replaced by another type", async () => {
    vehicles[1].rc_url = "1/rc_url.pdf";
    await upload({ vehicleId: "1", documentType: "rc_url" }, "image/jpeg");
    expect(removed).toEqual(["1/rc_url.pdf"]);
  });

  it("does not remove the file just written when the type is unchanged", async () => {
    vehicles[1].rc_url = "1/rc_url.pdf";
    await upload({ vehicleId: "1", documentType: "rc_url" });
    expect(removed).toEqual([]);
  });

  it("refuses an unknown vehicle, a decimal id and a disallowed type", async () => {
    expect((await upload({ vehicleId: "99", documentType: "rc_url" })).status).toBe(404);
    expect((await upload({ vehicleId: "1.5", documentType: "rc_url" })).status).toBe(400);
    expect((await upload({ vehicleId: "1", documentType: "rc_url" }, "text/html")).status).toBe(400);
    expect(uploads).toEqual([]);
  });

  it("deletes the stored file of that vehicle, ignoring the filePath sent", async () => {
    const res = await del({ vehicleId: 1, documentType: "rc_url", filePath: "AP39-2222/rc_url.pdf" });
    expect(res.status).toBe(200);
    expect(removed).toEqual(["AP39-1111/rc_url.pdf"]);
    expect(updates[0]).toMatchObject({ rc_url: null });
  });

  it("refuses a delete for an unknown vehicle and removes nothing", async () => {
    expect((await del({ vehicleId: 99, documentType: "rc_url" })).status).toBe(404);
    expect((await del({ vehicleId: 1.5, documentType: "rc_url" })).status).toBe(400);
    expect(removed).toEqual([]);
  });
});
