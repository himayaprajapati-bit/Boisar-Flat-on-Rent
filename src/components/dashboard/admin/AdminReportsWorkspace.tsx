"use client";

import { useState } from "react";
import { Download, FileSpreadsheet, Printer, RefreshCw } from "lucide-react";
import {
  REPORT_TYPE_OPTIONS,
  ReportType,
  ReportingPeriod,
} from "@/lib/reports/periods";

interface ReportPayload {
  title: string;
  headers: string[];
  rows: Record<string, unknown>[];
  fromIso: string;
  toIso: string;
}

export function AdminReportsWorkspace() {
  const [reportType, setReportType] = useState<ReportType>("property_performance");
  const [period, setPeriod] = useState<ReportingPeriod>("monthly");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [report, setReport] = useState<ReportPayload | null>(null);

  function buildUrl(format: "json" | "csv" | "excel") {
    const params = new URLSearchParams({
      type: reportType,
      period,
      format,
    });
    if (period === "custom" && fromDate) params.set("from", fromDate);
    if (period === "custom" && toDate) params.set("to", toDate);
    return `/api/admin/reports?${params.toString()}`;
  }

  async function generateReport() {
    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await fetch(buildUrl("json"));
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Could not load report.");
        return;
      }
      setReport(json);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="card-surface p-6 space-y-4 print:hidden">
        <div>
          <h2 className="text-lg font-bold text-[#10243E]">
            Multi-Period Reports &amp; Authorized Exports
          </h2>
          <p className="text-xs text-[#5B6B82]">
            Generate Daily, Weekly, Monthly, Quarterly, Half-yearly, Annual, or Custom
            date-range reports with CSV, Excel, and printable PDF output.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <select
            value={reportType}
            onChange={(e) => setReportType(e.target.value as ReportType)}
            className="h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
          >
            {REPORT_TYPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value as ReportingPeriod)}
            className="h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
          >
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="quarterly">Quarterly</option>
            <option value="half_yearly">Half-yearly</option>
            <option value="annual">Annual</option>
            <option value="custom">Custom Date Range</option>
          </select>

          {period === "custom" && (
            <>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
              />
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
              />
            </>
          )}
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            disabled={loading}
            onClick={generateReport}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            <span>{loading ? "Loading..." : "Generate Report"}</span>
          </button>

          <a
            href={buildUrl("csv")}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#DCE5F2] bg-white text-[#10243E] text-xs sm:text-sm font-semibold hover:border-[#2563EB]"
          >
            <Download className="w-4 h-4 text-[#2563EB]" />
            <span>Export CSV</span>
          </a>

          <a
            href={buildUrl("excel")}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#DCE5F2] bg-white text-[#10243E] text-xs sm:text-sm font-semibold hover:border-[#16A36A]"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#16A36A]" />
            <span>Export Excel</span>
          </a>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#10243E] text-white text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print PDF</span>
          </button>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-900">
            {errorMsg}
          </div>
        )}
      </div>

      {report && (
        <div className="card-surface p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6ECF5] pb-3">
            <div>
              <h3 className="text-base font-bold text-[#10243E]">{report.title}</h3>
              <p className="text-xs text-[#5B6B82]">
                {new Date(report.fromIso).toLocaleDateString("en-IN")} –{" "}
                {new Date(report.toIso).toLocaleDateString("en-IN")} ·{" "}
                {report.rows.length} record(s)
              </p>
            </div>
          </div>

          {report.rows.length === 0 ? (
            <div className="p-6 text-center bg-[#F7F9FC] rounded-xl text-sm text-[#5B6B82]">
              No records found in this reporting period.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E6ECF5] text-[#5B6B82]">
                    {report.headers.map((h) => (
                      <th key={h} className="py-2.5 pr-4 font-semibold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {report.rows.map((row, idx) => (
                    <tr key={idx} className="border-b border-[#EDF2F7]">
                      {report.headers.map((h) => (
                        <td key={h} className="py-2.5 pr-4 text-[#10243E]">
                          {String(row[h] ?? "")}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
