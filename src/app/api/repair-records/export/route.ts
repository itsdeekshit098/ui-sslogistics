import { parseId } from "@/app/api/loans/loans.utils";
import { supabaseAdmin } from "@/lib/supabase";
import { requireAdminAuth } from "@/lib/auth";
import { apiError, handleApiError, serverError } from "@/lib/apiResponse";
import { csvValue } from "@/lib/csv";
import { formatDate } from "@/lib/format";
import type { RepairCategory } from "@/components/repairRecordsPage";

const VALID_CATEGORIES: RepairCategory[] = ["electrical", "mechanical"];

export async function GET(req: Request) {
  try {
    await requireAdminAuth();

    const { searchParams } = new URL(req.url);
    const vehicleId = searchParams.get("vehicle_id");
    const fromDate = searchParams.get("from_date");
    const toDate = searchParams.get("to_date");
    const category = searchParams.get("category");
    const technicianId = searchParams.get("technician_id");
    const status = searchParams.get("status");

    if (vehicleId && parseId(vehicleId) === null) {
      return apiError("Invalid vehicle_id", 400);
    }
    if (technicianId && parseId(technicianId) === null) {
      return apiError("Invalid technician_id", 400);
    }

    // ── Unpaginated data query ──
    let query = supabaseAdmin
      .from("repair_records")
      .select(
        "id, repair_date, category, issues, status, cost, description, vehicles(vehicle_number), technicians(name)"
      )
      .order("repair_date", { ascending: false })
      .order("id", { ascending: false });

    if (vehicleId) {
      query = query.eq("vehicle_id", Number(vehicleId));
    }
    if (fromDate) {
      query = query.gte("repair_date", fromDate);
    }
    if (toDate) {
      query = query.lte("repair_date", toDate);
    }
    if (category && VALID_CATEGORIES.includes(category as RepairCategory)) {
      query = query.eq("category", category);
    }
    if (technicianId) {
      query = query.eq("technician_id", Number(technicianId));
    }
    if (status) {
      query = query.eq("status", status);
    }

    // Since this is an export, we should set a reasonable upper limit to prevent memory issues, e.g., 10,000 records
    const { data, error } = await query.limit(10000);

    if (error) {
      return serverError(error);
    }

    // PostgREST returns to-one embeds as objects at runtime, but without FK
    // metadata in the generated types they are inferred as arrays — cast.
    type ExportRow = {
      id: number;
      repair_date: string | null;
      category: string | null;
      issues: unknown;
      status: string | null;
      cost: number | null;
      description: string | null;
      vehicles: { vehicle_number: string | null } | null;
      technicians: { name: string | null } | null;
    };
    const records = (data ?? []) as unknown as ExportRow[];

    // ── Format as CSV ──
    const headers = [
      "Repair ID",
      "Date",
      "Vehicle Number",
      "Category",
      "Issues",
      "Status",
      "Cost (₹)",
      "Technician Name",
      "Description"
    ];

    const csvRows = [];
    csvRows.push(headers.join(","));

    for (const row of records) {
      const datePart = row.repair_date ? formatDate(row.repair_date) : "";
      const issuesString = Array.isArray(row.issues) ? row.issues.join("; ") : "";
      const vehicleNumber = row.vehicles?.vehicle_number || "";
      const technicianName = row.technicians?.name || "";

      const csvRow = [
        row.id,
        datePart,
        vehicleNumber,
        row.category || "",
        issuesString,
        row.status || "",
        row.cost || 0,
        technicianName,
        row.description || ""
      ].map(csvValue);

      csvRows.push(csvRow.join(","));
    }

    const csvContent = csvRows.join("\n");

    return new Response(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": "attachment; filename=\"repair_records.csv\"",
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });

  } catch (err: unknown) {
    return handleApiError(err);
  }
}
