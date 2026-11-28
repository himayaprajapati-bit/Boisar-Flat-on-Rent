export type ReportingPeriod =
  | "daily"
  | "weekly"
  | "monthly"
  | "quarterly"
  | "half_yearly"
  | "annual"
  | "custom";

export type ReportType =
  | "property_performance"
  | "owner_registration"
  | "tenant_registration"
  | "broker_activity"
  | "agent_performance"
  | "enquiries"
  | "visits"
  | "deals"
  | "location_performance"
  | "category_performance"
  | "brokerage_calculations"
  | "cash_collections"
  | "outstanding_balances"
  | "discounts_and_waivers";

export const REPORT_TYPE_OPTIONS: { value: ReportType; label: string }[] = [
  { value: "property_performance", label: "Property Performance" },
  { value: "owner_registration", label: "Owner Registration" },
  { value: "tenant_registration", label: "Tenant Registration" },
  { value: "broker_activity", label: "Broker Activity" },
  { value: "agent_performance", label: "Agent Performance" },
  { value: "enquiries", label: "Enquiries" },
  { value: "visits", label: "Site Visits" },
  { value: "deals", label: "Deals" },
  { value: "location_performance", label: "Location Performance" },
  { value: "category_performance", label: "Category Performance" },
  { value: "brokerage_calculations", label: "Brokerage Calculations" },
  { value: "cash_collections", label: "Cash Collections" },
  { value: "outstanding_balances", label: "Outstanding Balances" },
  { value: "discounts_and_waivers", label: "Discounts & Waivers" },
];

export function resolvePeriodRange(
  period: ReportingPeriod,
  customFrom?: string | null,
  customTo?: string | null,
  now: Date = new Date()
): { fromIso: string; toIso: string } {
  const end = new Date(now);
  const start = new Date(now);

  switch (period) {
    case "daily":
      start.setHours(0, 0, 0, 0);
      break;
    case "weekly":
      start.setDate(start.getDate() - 7);
      break;
    case "monthly":
      start.setMonth(start.getMonth() - 1);
      break;
    case "quarterly":
      start.setMonth(start.getMonth() - 3);
      break;
    case "half_yearly":
      start.setMonth(start.getMonth() - 6);
      break;
    case "annual":
      start.setFullYear(start.getFullYear() - 1);
      break;
    case "custom": {
      const f = customFrom ? new Date(customFrom) : new Date(now.getTime() - 30 * 86400000);
      const t = customTo ? new Date(customTo) : end;
      t.setHours(23, 59, 59, 999);
      return {
        fromIso: Number.isNaN(f.getTime()) ? start.toISOString() : f.toISOString(),
        toIso: Number.isNaN(t.getTime()) ? end.toISOString() : t.toISOString(),
      };
    }
  }

  return {
    fromIso: start.toISOString(),
    toIso: end.toISOString(),
  };
}

function escapeCsvCell(val: unknown): string {
  const str = String(val ?? "");
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function rowsToCsv(headers: string[], rows: Record<string, unknown>[]): string {
  const headerLine = headers.map(escapeCsvCell).join(",");
  const lines = rows.map((row) =>
    headers.map((h) => escapeCsvCell(row[h])).join(",")
  );
  // UTF-8 BOM ensures Excel opens INR symbols and Unicode cleanly
  return "\uFEFF" + [headerLine, ...lines].join("\r\n");
}
