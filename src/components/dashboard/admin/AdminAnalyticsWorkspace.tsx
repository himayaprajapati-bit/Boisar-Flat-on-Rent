"use client";

import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatDateIN, formatINR } from "@/lib/utils";

export interface AdminAnalyticsPayload {
  totalOwners: number;
  totalTenants: number;
  totalBrokers: number;
  activeAgents: number;
  newEnquiries: number;
  upcomingVisits: number;
  completedVisits: number;
  dealsNegotiation: number;
  dealsConfirmed: number;
  dealsClosed: number;
  brokeragePending: number;
  brokerageCollected: number;
  cashOutstanding: number;
  locationChart: { name: string; listings: number }[];
  categoryChart: { name: string; listings: number }[];
  recentEnquiries: { id: string; code: string; status: string; createdAt: string }[];
  recentAudits: { id: string; action: string; resourceType: string; createdAt: string }[];
}

export function AdminAnalyticsWorkspace({
  analytics,
  propertyCounts,
}: {
  analytics: AdminAnalyticsPayload;
  propertyCounts: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
    onHold: number;
  };
}) {
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const brokerageTrendData = useMemo(
    () => [
      { name: "Pending", amount: analytics.brokeragePending },
      { name: "Collected", amount: analytics.brokerageCollected },
      { name: "Outstanding", amount: analytics.cashOutstanding },
    ],
    [analytics]
  );

  const filteredAudits = useMemo(() => {
    return analytics.recentAudits.filter((a) => {
      const ts = new Date(a.createdAt).getTime();
      if (dateFrom && ts < new Date(dateFrom).getTime()) return false;
      if (dateTo && ts > new Date(dateTo).getTime() + 86400000) return false;
      return true;
    });
  }, [analytics.recentAudits, dateFrom, dateTo]);

  return (
    <div className="space-y-6">
      {/* Comprehensive 18-Metric Admin KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: "Total Properties", val: propertyCounts.total },
          { label: "Pending Approvals", val: propertyCounts.pending },
          { label: "Approved Listings", val: propertyCounts.approved },
          { label: "Rejected Listings", val: propertyCounts.rejected },
          { label: "On-Hold Properties", val: propertyCounts.onHold },
          { label: "Total Owners", val: analytics.totalOwners },
          { label: "Total Tenants", val: analytics.totalTenants },
          { label: "Total Brokers", val: analytics.totalBrokers },
          { label: "Active Agents", val: analytics.activeAgents },
          { label: "New Enquiries", val: analytics.newEnquiries },
          { label: "Upcoming Visits", val: analytics.upcomingVisits },
          { label: "Completed Visits", val: analytics.completedVisits },
          { label: "In Negotiation", val: analytics.dealsNegotiation },
          { label: "Confirmed Deals", val: analytics.dealsConfirmed },
          { label: "Closed Deals", val: analytics.dealsClosed },
          { label: "Brokerage Pending", val: formatINR(analytics.brokeragePending) },
          { label: "Brokerage Collected", val: formatINR(analytics.brokerageCollected) },
          { label: "Cash Outstanding", val: formatINR(analytics.cashOutstanding) },
        ].map((kpi) => (
          <div key={kpi.label} className="card-surface p-4">
            <div className="text-[11px] font-medium text-[#5B6B82]">{kpi.label}</div>
            <div className="text-lg sm:text-xl font-bold text-[#10243E] mt-1">
              {kpi.val}
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card-surface p-5 space-y-3">
          <h3 className="text-sm font-bold text-[#10243E]">
            Location-Wise Approved Listings
          </h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.locationChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6ECF5" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="listings" fill="#2563EB" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-5 space-y-3">
          <h3 className="text-sm font-bold text-[#10243E]">
            Category-Wise Listings
          </h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.categoryChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6ECF5" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="listings" fill="#10243E" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-5 space-y-3">
          <h3 className="text-sm font-bold text-[#10243E]">
            Brokerage Collection Overview (₹)
          </h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={brokerageTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6ECF5" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="amount" fill="#16A36A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Enquiries & Audit Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-surface p-6 space-y-3">
          <h3 className="text-base font-bold text-[#10243E]">Recent Enquiries</h3>
          {analytics.recentEnquiries.length === 0 ? (
            <p className="text-xs text-[#5B6B82]">No enquiries recorded yet.</p>
          ) : (
            <div className="space-y-2">
              {analytics.recentEnquiries.map((e) => (
                <div
                  key={e.id}
                  className="p-3 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5] flex items-center justify-between text-xs"
                >
                  <span className="font-mono font-semibold text-[#2563EB]">
                    {e.code}
                  </span>
                  <span className="font-semibold text-[#10243E]">{e.status}</span>
                  <span className="text-[#5B6B82]">{formatDateIN(e.createdAt)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card-surface p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-[#10243E]">
              Recent Audit Activities
            </h3>
            <div className="flex items-center gap-2 text-xs">
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                aria-label="Filter audit logs from date"
                className="h-8 px-2 rounded-lg border border-[#DCE5F2] bg-[#F7F9FC]"
              />
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                aria-label="Filter audit logs to date"
                className="h-8 px-2 rounded-lg border border-[#DCE5F2] bg-[#F7F9FC]"
              />
            </div>
          </div>
          {filteredAudits.length === 0 ? (
            <p className="text-xs text-[#5B6B82]">No audit activities in range.</p>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {filteredAudits.map((a) => (
                <div
                  key={a.id}
                  className="p-3 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5] flex items-center justify-between text-xs"
                >
                  <span className="font-mono font-semibold text-[#10243E]">
                    {a.action}
                  </span>
                  <span className="text-[#5B6B82]">{a.resourceType}</span>
                  <span className="text-[#5B6B82]">{formatDateIN(a.createdAt)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
