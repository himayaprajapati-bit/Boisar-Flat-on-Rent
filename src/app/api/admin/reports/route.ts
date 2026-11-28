import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/admin-api";
import {
  REPORT_TYPE_OPTIONS,
  ReportType,
  ReportingPeriod,
  resolvePeriodRange,
  rowsToCsv,
} from "@/lib/reports/periods";
import { fetchReportDataset } from "@/lib/reports/query";

const VALID_PERIODS = new Set<ReportingPeriod>([
  "daily",
  "weekly",
  "monthly",
  "quarterly",
  "half_yearly",
  "annual",
  "custom",
]);

const VALID_TYPES = new Set<ReportType>(REPORT_TYPE_OPTIONS.map((o) => o.value));

export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error || !auth.supabase || !auth.user) return auth.error!;

  const { searchParams } = new URL(request.url);
  const typeParam = (searchParams.get("type") || "property_performance") as ReportType;
  const periodParam = (searchParams.get("period") || "monthly") as ReportingPeriod;
  const fromParam = searchParams.get("from");
  const toParam = searchParams.get("to");
  const format = searchParams.get("format") || "json";

  if (!VALID_TYPES.has(typeParam) || !VALID_PERIODS.has(periodParam)) {
    return NextResponse.json(
      { error: "Invalid report type or reporting period." },
      { status: 400 }
    );
  }

  const { fromIso, toIso } = resolvePeriodRange(periodParam, fromParam, toParam);
  const dataset = await fetchReportDataset(auth.supabase, typeParam, fromIso, toIso);

  if (format === "csv" || format === "excel") {
    await auth.supabase.from("audit_logs").insert({
      actor_id: auth.user.id,
      actor_role: auth.role,
      action: `report_exported_${format}`,
      resource_type: "report",
      resource_id: typeParam,
      details: { period: periodParam, fromIso, toIso, row_count: dataset.rows.length },
    });

    const csv = rowsToCsv(dataset.headers, dataset.rows);
    const ext = format === "excel" ? "xls" : "csv";
    const contentType =
      format === "excel"
        ? "application/vnd.ms-excel; charset=utf-8"
        : "text/csv; charset=utf-8";

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="flatonrent-${typeParam}-${periodParam}.${ext}"`,
      },
    });
  }

  return NextResponse.json({
    ok: true,
    type: typeParam,
    period: periodParam,
    fromIso,
    toIso,
    ...dataset,
  });
}
