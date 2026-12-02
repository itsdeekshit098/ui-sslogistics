import { describe, it, expect, beforeEach, vi } from "vitest";
import { NextRequest } from "next/server";
import { mockSupabaseAdmin } from "@test/supabaseMock";
import { requireUserAuth, requireAdminAuth } from "@test/authMock";
import { ADMIN_USER } from "@test/fixtures";

// "K. Ram" must reach the database as typed. The old code deleted , . * ( ) % _
// from the text, so it searched "K Ram" and missed "K. Ramesh".

type Builder = Record<string, ReturnType<typeof vi.fn>>;

function builderFor(
  supa: { from: { mock: { calls: unknown[][]; results: { value: unknown }[] } } },
  table: string,
) {
  const index = supa.from.mock.calls.findIndex((call) => call[0] === table);
  return supa.from.mock.results[index].value as Builder;
}

beforeEach(() => {
  requireUserAuth.mockReset().mockResolvedValue(ADMIN_USER);
  requireAdminAuth.mockReset().mockResolvedValue(ADMIN_USER);
});

const routes: Record<string, () => Promise<{ GET: (req: NextRequest) => Promise<Response> }>> = {
  drivers: () => import("@/app/api/drivers/route"),
  vendors: () => import("@/app/api/vendors/route"),
  technicians: () => import("@/app/api/technicians/route"),
};

const ok = { data: [], error: null, count: 0 };

describe("search keeps punctuation", () => {
  it.each([
    ["drivers", "drivers"],
    ["vendors", "vendors"],
    ["technicians", "technicians"],
  ])("%s: quoted .or() pattern with the dot intact", async (route, table) => {
    const supa = mockSupabaseAdmin({ [table]: [ok] });
    const { GET } = await routes[route]();

    const res = await GET(new NextRequest(`http://localhost/api/${route}?search=${encodeURIComponent("K. Ram")}`));

    expect(res.status).toBe(200);
    const filter = builderFor(supa, table).or.mock.calls[0][0] as string;
    expect(filter).toContain('name.ilike."%K. Ram%"');
  });

  it("drivers: a comma and brackets can't split the filter, and a punctuation-only search still runs", async () => {
    const supa = mockSupabaseAdmin({ drivers: [ok] });
    const { GET } = await import("@/app/api/drivers/route");

    const res = await GET(new NextRequest(`http://localhost/api/drivers?search=${encodeURIComponent("a,b)(")}`));

    expect(res.status).toBe(200);
    expect(builderFor(supa, "drivers").or.mock.calls[0][0]).toContain('name.ilike."%a,b)(%"');
  });

  it("part-options: dot kept, % and _ escaped so they match literally", async () => {
    const supa = mockSupabaseAdmin({ part_options: [ok] });
    const { GET } = await import("@/app/api/part-options/route");

    await GET(new NextRequest(`http://localhost/api/part-options?search=${encodeURIComponent("No. 5_50%")}`));

    expect(builderFor(supa, "part_options").ilike).toHaveBeenCalledWith("name", "%No. 5\\_50\\%%");
  });

  it("warranty: dot kept in the part-name search", async () => {
    const supa = mockSupabaseAdmin({ repair_parts: [ok], vehicles: [ok], vendors: [ok], repair_records: [ok] });
    const { GET } = await import("@/app/api/warranty/route");

    await GET(new NextRequest(`http://localhost/api/warranty?search=${encodeURIComponent("Fr. Pad")}`));

    expect(builderFor(supa, "repair_parts").ilike).toHaveBeenCalledWith("part_name", "%Fr. Pad%");
  });
});
