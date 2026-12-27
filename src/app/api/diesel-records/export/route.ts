import { parseId } from "@/app/api/loans/loans.utils";
import { supabaseAdmin } from "@/lib/supabase";
import { requireAdminAuth } from "@/lib/auth";
import { apiError, handleApiError, serverError } from "@/lib/apiResponse";
import { csvValue } from "@/lib/csv";
import { formatDate } from "@/lib/format";

const MAX_ROWS = 10_000;

interface FillRow {
  fill_date: string;
  driver_name: string | null;
  fill_type: string;
  current_odo: number;
  distance: number | null;
  fuel_litres: number;
  price_per_l: number | null;
  amount: number;
  kml: number | null;
  expected_kml: number | null;
  station: string | null;
  payment_method: string | null;
  receipt_number: string | null;
  notes: string | null;
  vehicles: { vehicle_number: string | null } | null;
}

const COLUMNS: [string, (r: FillRow) => string | number][] = [
  ["Date", (r) => formatDate(r.fill_date)],
  ["Vehicle Number", (r) => r.vehicles?.vehicle_number ?? ""],
  ["Driver", (r) => r.driver_name ?? ""],
  ["Tank", (r) => (r.fill_type === "full" ? "Full" : "Part")],
  ["Odometer (km)", (r) => r.current_odo],
  ["Driven (km)", (r) => r.distance ?? ""],
  ["Litres", (r) => r.fuel_litres],
  ["Price per litre (₹)", (r) => r.price_per_l ?? ""],
  ["Paid (₹)", (r) => r.amount],
  ["Mileage (km/L)", (r) => r.kml ?? ""],
  ["Usual mileage (km/L)", (r) => r.expected_kml ?? ""],
  ["Fuel station", (r) => r.station ?? ""],
  ["Paid by", (r) => r.payment_method ?? ""],
  ["Receipt number", (r) => r.receipt_number ?? ""],
  ["Notes", (r) => r.notes ?? ""],
];

// ─── GET — the fills as a CSV file: every vehicle's, or one's ───
export async function GET(req: Request) {
  try {
    await requireAdminAuth();
    const vehicleId = new URL(req.url).searchParams.get("vehicle_id");
    if (vehicleId && parseId(vehicleId) === null) return apiError("Invalid vehicle_id", 400);

    let query = supabaseAdmin
      .from("diesel_records")
      .select(
        "fill_date, driver_name, fill_type, current_odo, distance, fuel_litres, price_per_l, amount, kml, expected_kml, station, payment_method, receipt_number, notes, vehicles(vehicle_number)",
      )
      .order("fill_date", { ascending: false })
      .order("id", { ascending: false });
    if (vehicleId) query = query.eq("vehicle_id", Number(vehicleId));

    const { data, error } = await query.limit(MAX_ROWS);
    if (error) return serverError(error);

    const rows = (data ?? []) as unknown as FillRow[];
    const csv = [COLUMNS.map(([name]) => name), ...rows.map((r) => COLUMNS.map(([, read]) => csvValue(read(r))))].map((line) => line.join(",")).join("\n");

    return new Response(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="diesel_records.csv"',
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err: unknown) {
    return handleApiError(err);
  }
}
