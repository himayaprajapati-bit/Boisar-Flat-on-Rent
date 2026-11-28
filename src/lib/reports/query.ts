import type { LocalDbClient } from "@/lib/local-db/server";
import { ReportType } from "./periods";

export interface ReportDataset {
  title: string;
  headers: string[];
  rows: Record<string, unknown>[];
}

export async function fetchReportDataset(
  supabase: LocalDbClient,
  type: ReportType,
  fromIso: string,
  toIso: string
): Promise<ReportDataset> {
  switch (type) {
    case "property_performance": {
      const { data } = await supabase
        .from("properties")
        .select("property_code, title, segment, display_locality, monthly_rent, status, created_at")
        .gte("created_at", fromIso)
        .lte("created_at", toIso)
        .is("deleted_at", null);
      return {
        title: "Property Performance Report",
        headers: ["Code", "Title", "Segment", "Locality", "Monthly Rent", "Status", "Created At"],
        rows: (data || []).map((p) => ({
          Code: p.property_code,
          Title: p.title,
          Segment: p.segment,
          Locality: p.display_locality,
          "Monthly Rent": p.monthly_rent,
          Status: p.status,
          "Created At": p.created_at,
        })),
      };
    }

    case "owner_registration": {
      const { data } = await supabase
        .from("owner_profiles")
        .select("id, kyc_verified, declaration_accepted, created_at, profiles!owner_profiles_user_id_fkey(full_name, email, mobile)")
        .gte("created_at", fromIso)
        .lte("created_at", toIso);
      return {
        title: "Owner Registration Report",
        headers: ["Owner Name", "Email", "Mobile", "KYC Verified", "Declaration", "Registered At"],
        rows: (data || []).map((o) => {
          const prof = Array.isArray(o.profiles) ? o.profiles[0] : o.profiles;
          const p = prof as { full_name?: string; email?: string; mobile?: string } | null;
          return {
            "Owner Name": p?.full_name || "",
            Email: p?.email || "",
            Mobile: p?.mobile || "",
            "KYC Verified": o.kyc_verified ? "Yes" : "No",
            Declaration: o.declaration_accepted ? "Accepted" : "Pending",
            "Registered At": o.created_at,
          };
        }),
      };
    }

    case "tenant_registration": {
      const { data } = await supabase
        .from("tenant_profiles")
        .select("id, occupation, family_composition, created_at, profiles!tenant_profiles_user_id_fkey(full_name, email)")
        .gte("created_at", fromIso)
        .lte("created_at", toIso);
      return {
        title: "Tenant Registration Report",
        headers: ["Tenant Name", "Email", "Occupation", "Family", "Registered At"],
        rows: (data || []).map((t) => {
          const prof = Array.isArray(t.profiles) ? t.profiles[0] : t.profiles;
          const p = prof as { full_name?: string; email?: string } | null;
          return {
            "Tenant Name": p?.full_name || "",
            Email: p?.email || "",
            Occupation: t.occupation || "",
            Family: t.family_composition || "",
            "Registered At": t.created_at,
          };
        }),
      };
    }

    case "broker_activity": {
      const { data } = await supabase
        .from("broker_profiles")
        .select("business_name, approval_status, experience_years, rera_registration_number, created_at")
        .gte("created_at", fromIso)
        .lte("created_at", toIso);
      return {
        title: "Broker Activity Report",
        headers: ["Business Name", "Status", "Experience (Yrs)", "RERA", "Created At"],
        rows: (data || []).map((b) => ({
          "Business Name": b.business_name,
          Status: b.approval_status,
          "Experience (Yrs)": b.experience_years,
          RERA: b.rera_registration_number || "N/A",
          "Created At": b.created_at,
        })),
      };
    }

    case "agent_performance": {
      const { data } = await supabase
        .from("agent_assignments")
        .select("id, is_active, created_at, agent_profiles(employee_code, profiles!agent_profiles_user_id_fkey(full_name)), enquiries(enquiry_code, status)")
        .gte("created_at", fromIso)
        .lte("created_at", toIso);
      return {
        title: "Agent Performance Report",
        headers: ["Agent", "Employee Code", "Enquiry Code", "Enquiry Status", "Active Assignment", "Assigned At"],
        rows: (data || []).map((a) => {
          const ag = Array.isArray(a.agent_profiles) ? a.agent_profiles[0] : a.agent_profiles;
          const agObj = ag as { employee_code?: string; profiles?: { full_name?: string } | { full_name?: string }[] } | null;
          const prof = Array.isArray(agObj?.profiles) ? agObj?.profiles[0] : agObj?.profiles;
          const enq = Array.isArray(a.enquiries) ? a.enquiries[0] : a.enquiries;
          const enqObj = enq as { enquiry_code?: string; status?: string } | null;
          return {
            Agent: prof?.full_name || "Agent",
            "Employee Code": agObj?.employee_code || "",
            "Enquiry Code": enqObj?.enquiry_code || "",
            "Enquiry Status": enqObj?.status || "",
            "Active Assignment": a.is_active ? "Yes" : "No",
            "Assigned At": a.created_at,
          };
        }),
      };
    }

    case "enquiries": {
      const { data } = await supabase
        .from("enquiries")
        .select("enquiry_code, inquirer_name, status, preferred_visit_date, created_at")
        .gte("created_at", fromIso)
        .lte("created_at", toIso);
      return {
        title: "Enquiries Report",
        headers: ["Enquiry Code", "Inquirer", "Status", "Preferred Visit", "Created At"],
        rows: (data || []).map((e) => ({
          "Enquiry Code": e.enquiry_code,
          Inquirer: e.inquirer_name,
          Status: e.status,
          "Preferred Visit": e.preferred_visit_date || "",
          "Created At": e.created_at,
        })),
      };
    }

    case "visits": {
      const { data } = await supabase
        .from("appointments")
        .select("id, scheduled_at, status, owner_confirmed, tenant_confirmed, visit_feedback")
        .gte("scheduled_at", fromIso)
        .lte("scheduled_at", toIso);
      return {
        title: "Site Visits Report",
        headers: ["Appointment ID", "Scheduled At", "Status", "Owner Confirmed", "Tenant Confirmed", "Feedback"],
        rows: (data || []).map((v) => ({
          "Appointment ID": v.id,
          "Scheduled At": v.scheduled_at,
          Status: v.status,
          "Owner Confirmed": v.owner_confirmed ? "Yes" : "No",
          "Tenant Confirmed": v.tenant_confirmed ? "Yes" : "No",
          Feedback: v.visit_feedback || "",
        })),
      };
    }

    case "deals": {
      const { data } = await supabase
        .from("deals")
        .select("deal_code, status, created_at, confirmed_at, closed_at")
        .gte("created_at", fromIso)
        .lte("created_at", toIso);
      return {
        title: "Deals Pipeline Report",
        headers: ["Deal Code", "Status", "Created At", "Confirmed At", "Closed At"],
        rows: (data || []).map((d) => ({
          "Deal Code": d.deal_code,
          Status: d.status,
          "Created At": d.created_at,
          "Confirmed At": d.confirmed_at || "",
          "Closed At": d.closed_at || "",
        })),
      };
    }

    case "location_performance": {
      const { data } = await supabase
        .from("properties")
        .select("display_locality, status, monthly_rent")
        .gte("created_at", fromIso)
        .lte("created_at", toIso)
        .is("deleted_at", null);
      const map = new Map<string, { count: number; totalRent: number }>();
      for (const p of data || []) {
        const cur = map.get(p.display_locality) || { count: 0, totalRent: 0 };
        cur.count += 1;
        cur.totalRent += Number(p.monthly_rent || 0);
        map.set(p.display_locality, cur);
      }
      return {
        title: "Location Performance Report",
        headers: ["Locality", "Total Listings", "Average Rent (INR)"],
        rows: Array.from(map.entries()).map(([loc, info]) => ({
          Locality: loc,
          "Total Listings": info.count,
          "Average Rent (INR)": Math.round(info.totalRent / Math.max(1, info.count)),
        })),
      };
    }

    case "category_performance": {
      const { data } = await supabase
        .from("properties")
        .select("monthly_rent, property_categories(name)")
        .gte("created_at", fromIso)
        .lte("created_at", toIso)
        .is("deleted_at", null);
      const map = new Map<string, { count: number; totalRent: number }>();
      for (const p of data || []) {
        const cat = Array.isArray(p.property_categories)
          ? p.property_categories[0]
          : p.property_categories;
        const name = (cat as { name?: string } | null)?.name || "Uncategorized";
        const cur = map.get(name) || { count: 0, totalRent: 0 };
        cur.count += 1;
        cur.totalRent += Number(p.monthly_rent || 0);
        map.set(name, cur);
      }
      return {
        title: "Category Performance Report",
        headers: ["Category", "Listings", "Average Rent (INR)"],
        rows: Array.from(map.entries()).map(([cat, info]) => ({
          Category: cat,
          Listings: info.count,
          "Average Rent (INR)": Math.round(info.totalRent / Math.max(1, info.count)),
        })),
      };
    }

    case "brokerage_calculations": {
      const { data } = await supabase
        .from("brokerage_entries")
        .select("party_type, brokerage_type, original_amount, discount_amount, waiver_amount, final_payable_amount, amount_received, balance_amount, collection_status, deals(deal_code)")
        .gte("created_at", fromIso)
        .lte("created_at", toIso);
      return {
        title: "Brokerage Calculations Report",
        headers: ["Deal Code", "Party", "Type", "Original", "Discount", "Waiver", "Payable", "Received", "Balance", "Status"],
        rows: (data || []).map((b) => {
          const d = Array.isArray(b.deals) ? b.deals[0] : b.deals;
          return {
            "Deal Code": (d as { deal_code?: string } | null)?.deal_code || "",
            Party: b.party_type,
            Type: b.brokerage_type,
            Original: b.original_amount,
            Discount: b.discount_amount,
            Waiver: b.waiver_amount,
            Payable: b.final_payable_amount,
            Received: b.amount_received,
            Balance: b.balance_amount,
            Status: b.collection_status,
          };
        }),
      };
    }

    case "cash_collections": {
      const { data } = await supabase
        .from("cash_collections")
        .select("amount, collection_method, collection_date, reconciled, deals(deal_code), receipts(receipt_number)")
        .gte("created_at", fromIso)
        .lte("created_at", toIso);
      return {
        title: "Cash Collections Report",
        headers: ["Receipt Number", "Deal Code", "Method", "Amount", "Date", "Reconciled"],
        rows: (data || []).map((c) => {
          const d = Array.isArray(c.deals) ? c.deals[0] : c.deals;
          const r = Array.isArray(c.receipts) ? c.receipts[0] : c.receipts;
          return {
            "Receipt Number": (r as { receipt_number?: string } | null)?.receipt_number || "",
            "Deal Code": (d as { deal_code?: string } | null)?.deal_code || "",
            Method: c.collection_method,
            Amount: c.amount,
            Date: c.collection_date,
            Reconciled: c.reconciled ? "Yes" : "Pending",
          };
        }),
      };
    }

    case "outstanding_balances": {
      const { data } = await supabase
        .from("brokerage_entries")
        .select("party_type, final_payable_amount, amount_received, balance_amount, collection_status, deals(deal_code)")
        .gt("balance_amount", 0)
        .gte("created_at", fromIso)
        .lte("created_at", toIso);
      return {
        title: "Outstanding Brokerage Balances Report",
        headers: ["Deal Code", "Party", "Payable", "Received", "Outstanding Balance", "Status"],
        rows: (data || []).map((b) => {
          const d = Array.isArray(b.deals) ? b.deals[0] : b.deals;
          return {
            "Deal Code": (d as { deal_code?: string } | null)?.deal_code || "",
            Party: b.party_type,
            Payable: b.final_payable_amount,
            Received: b.amount_received,
            "Outstanding Balance": b.balance_amount,
            Status: b.collection_status,
          };
        }),
      };
    }

    case "discounts_and_waivers": {
      const { data } = await supabase
        .from("brokerage_entries")
        .select("party_type, brokerage_type, original_amount, discount_amount, waiver_amount, adjustment_reason, deals(deal_code)")
        .or("discount_amount.gt.0,waiver_amount.gt.0")
        .gte("created_at", fromIso)
        .lte("created_at", toIso);
      return {
        title: "Discounts & Waivers Report",
        headers: ["Deal Code", "Party", "Policy Type", "Original", "Discount", "Waiver", "Reason"],
        rows: (data || []).map((b) => {
          const d = Array.isArray(b.deals) ? b.deals[0] : b.deals;
          return {
            "Deal Code": (d as { deal_code?: string } | null)?.deal_code || "",
            Party: b.party_type,
            "Policy Type": b.brokerage_type,
            Original: b.original_amount,
            Discount: b.discount_amount,
            Waiver: b.waiver_amount,
            Reason: b.adjustment_reason || "",
          };
        }),
      };
    }
  }
}
