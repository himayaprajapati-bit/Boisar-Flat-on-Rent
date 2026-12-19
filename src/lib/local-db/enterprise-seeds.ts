import crypto from "node:crypto";
import {
  PERMISSION_ACTIONS,
  PERMISSION_MODULES,
} from "../crm/enterprise-types";

export type SeedRow = Record<string, unknown>;

export function seedUuid(seed: string): string {
  const hash = crypto.createHash("sha256").update(seed).digest("hex");
  return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-4${hash.slice(13, 16)}-a${hash.slice(17, 20)}-${hash.slice(20, 32)}`;
}

export function createDefaultSubscriptionPlans(now: string): SeedRow[] {
  return [
    {
      id: seedUuid("plan:starter"),
      code: "STARTER",
      name: "Starter Plan",
      billing_label: "Monthly Subscription",
      duration_months: 1,
      price_inr: 999,
      gst_percentage: 18,
      max_active_listings: 15,
      max_monthly_ads: 1,
      max_team_members: 1,
      featured_eligible: false,
      is_active: true,
      is_recommended: false,
      benefits: [
        "Agent profile and KYC verification badge",
        "Up to 15 active property listings",
        "Basic enquiry management & lead tracking",
        "1 promotional advertisement slot per month",
        "Standard customer support",
      ],
      created_at: now,
      updated_at: now,
    },
    {
      id: seedUuid("plan:professional"),
      code: "PROFESSIONAL",
      name: "Professional Plan",
      billing_label: "Quarterly Subscription",
      duration_months: 3,
      price_inr: 2699,
      gst_percentage: 18,
      max_active_listings: 50,
      max_monthly_ads: 3,
      max_team_members: 2,
      featured_eligible: false,
      is_active: true,
      is_recommended: true,
      benefits: [
        "Up to 50 active property listings",
        "Advanced enquiry & CRM pipeline tracking",
        "Automated client follow-up reminders",
        "Property comparison & shortlist tools",
        "3 promotional advertisement submissions per month",
        "Performance analytics & priority support",
      ],
      created_at: now,
      updated_at: now,
    },
    {
      id: seedUuid("plan:business"),
      code: "BUSINESS",
      name: "Business Plan",
      billing_label: "Half-Yearly Subscription",
      duration_months: 6,
      price_inr: 4999,
      gst_percentage: 18,
      max_active_listings: 150,
      max_monthly_ads: 5,
      max_team_members: 5,
      featured_eligible: true,
      is_active: true,
      is_recommended: false,
      benefits: [
        "Up to 150 active property listings",
        "Advanced CRM & multi-agent lead assignment",
        "Team member management (up to 5 seats)",
        "5 promotional advertisement submissions per month",
        "Advanced CSV/PDF reports & featured agency badge",
        "Dedicated account priority support",
      ],
      created_at: now,
      updated_at: now,
    },
  ];
}

export function createDefaultUserSubscriptions(now: string): {
  subscriptions: SeedRow[];
  payments: SeedRow[];
} {
  const brokerId = seedUuid("user:broker@flatonrent.local");
  const planId = seedUuid("plan:professional");
  const subId = seedUuid("sub:broker:konkan");
  const endDate = new Date(Date.now() + 75 * 86400_000).toISOString();

  return {
    subscriptions: [
      {
        id: subId,
        user_id: brokerId,
        user_name: "Vikram Patel",
        user_email: "broker@flatonrent.local",
        plan_id: planId,
        plan_name: "Professional Plan",
        status: "active",
        start_date: now,
        end_date: endDate,
        amount_paid_inr: 3185,
        gst_amount_inr: 486,
        discount_applied_inr: 0,
        payment_mode: "online",
        invoice_number: "INV-2026-1001",
        created_at: now,
        updated_at: now,
      },
    ],
    payments: [
      {
        id: seedUuid("pay:sub:broker:konkan"),
        user_subscription_id: subId,
        user_id: brokerId,
        user_name: "Vikram Patel",
        plan_name: "Professional Plan",
        invoice_number: "INV-2026-1001",
        amount_inr: 3185,
        gst_amount_inr: 486,
        discount_inr: 0,
        payment_mode: "online",
        paid_at: now,
      },
    ],
  };
}

export function createDefaultCrmLeads(now: string): SeedRow[] {
  return [
    {
      id: seedUuid("lead:1"),
      lead_code: "LD-2026-001",
      lead_name: "Siddharth Nair",
      mobile_masked: "982XXXXX19",
      email: "siddharth.n@example.local",
      region_slug: "palghar-district",
      property_title: "2 BHK Family Apartment near Boisar Station",
      stage: "Property Visit Scheduled",
      assigned_agent_name: "Rohan Kulkarni",
      follow_up_at: new Date(Date.now() + 2 * 86400_000).toISOString(),
      lost_reason: null,
      notes: "Requested weekend family site visit at 11:00 AM IST.",
      created_at: now,
      updated_at: now,
    },
    {
      id: seedUuid("lead:2"),
      lead_code: "LD-2026-002",
      lead_name: "Meenakshi Joshi",
      mobile_masked: "987XXXXX41",
      email: "meenakshi.j@example.local",
      region_slug: "surat",
      property_title: "High-Street Showroom on Vesu Canal Road",
      stage: "Negotiation",
      assigned_agent_name: "Vikram Patel",
      follow_up_at: new Date(Date.now() + 1 * 86400_000).toISOString(),
      lost_reason: null,
      notes: "Discussing 36-month lock-in & signage permissions.",
      created_at: now,
      updated_at: now,
    },
    {
      id: seedUuid("lead:3"),
      lead_code: "LD-2026-003",
      lead_name: "Harshvardhan Rao",
      mobile_masked: "981XXXXX84",
      email: "harsh.rao@example.local",
      region_slug: "mumbai",
      property_title: "Modern 1 BHK Flat in Andheri West",
      stage: "Agreement in Process",
      assigned_agent_name: "Rohan Kulkarni",
      follow_up_at: new Date(Date.now() + 3 * 86400_000).toISOString(),
      lost_reason: null,
      notes: "KYC verified, draft 11-month Leave & License prepared.",
      created_at: now,
      updated_at: now,
    },
    {
      id: seedUuid("lead:4"),
      lead_code: "LD-2026-004",
      lead_name: "Pooja Kapoor",
      mobile_masked: "991XXXXX05",
      email: "pooja.k@example.local",
      region_slug: "delhi",
      property_title: "Builder Floor near Saket Metro",
      stage: "Successfully Rented",
      assigned_agent_name: "Neha Verma",
      follow_up_at: null,
      lost_reason: null,
      notes: "Handover complete with official deposit receipt.",
      created_at: now,
      updated_at: now,
    },
  ];
}

export function createDefaultRolePermissions(now: string): SeedRow[] {
  const roles = [
    "super_admin",
    "regional_admin",
    "admin",
    "operations_admin",
    "broker",
    "field_agent",
    "owner",
    "tenant",
  ];

  const rows: SeedRow[] = [];

  for (const role of roles) {
    for (const mod of PERMISSION_MODULES) {
      const actions: Record<string, boolean> = {};
      for (const act of PERMISSION_ACTIONS) {
        if (role === "super_admin") {
          actions[act] = true;
        } else if (role === "regional_admin") {
          actions[act] =
            ["users", "properties", "regional_data", "financial_reports", "audit_logs"].includes(mod) &&
            ["view", "create", "edit", "approve", "reject", "export"].includes(act);
          if (mod === "advertisements" && (act === "view" || act === "approve" || act === "reject")) {
            actions[act] = true;
          }
        } else if (role === "admin") {
          actions[act] =
            !["roles", "system_settings"].includes(mod) &&
            act !== "delete";
        } else if (role === "operations_admin") {
          actions[act] =
            ["properties", "regional_data", "users"].includes(mod) &&
            ["view", "edit", "approve"].includes(act);
        } else if (role === "broker") {
          actions[act] =
            ["properties", "advertisements", "subscriptions", "financial_reports"].includes(mod) &&
            ["view", "create", "edit"].includes(act);
        } else if (role === "owner") {
          actions[act] =
            mod === "properties" && ["view", "create", "edit"].includes(act);
        } else if (role === "field_agent") {
          actions[act] =
            mod === "properties" && act === "view";
        } else {
          actions[act] = mod === "properties" && act === "view";
        }
      }

      rows.push({
        id: seedUuid(`perm:${role}:${mod}`),
        role,
        module: mod,
        actions,
        updated_at: now,
      });
    }
  }

  return rows;
}

export function createDefaultRegionalAssignments(now: string): SeedRow[] {
  return [
    {
      id: seedUuid("reg-assign:palghar"),
      user_id: seedUuid("user:regional.palghar@flatonrent.local"),
      admin_name: "Sneha Joshi",
      admin_email: "regional.palghar@flatonrent.local",
      region_slugs: ["palghar-district"],
      user_limit: 500,
      can_approve_ads: true,
      can_approve_listings: true,
      is_active: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: seedUuid("reg-assign:surat"),
      user_id: seedUuid("user:regional.surat@flatonrent.local"),
      admin_name: "Devendra Desai",
      admin_email: "regional.surat@flatonrent.local",
      region_slugs: ["surat"],
      user_limit: 500,
      can_approve_ads: false,
      can_approve_listings: true,
      is_active: true,
      created_at: now,
      updated_at: now,
    },
  ];
}

export function createDefaultGovernanceSetting(now: string): SeedRow {
  return {
    key: "platform_governance",
    value: {
      maintenanceMode: false,
      registrationOpen: true,
      emergencyStopAds: false,
      allowRegionalAdApproval: false,
      defaultMaxAgentActiveAds: 3,
      defaultMaxCampaignMb: 5,
      gstPercentage: 18,
      gracePeriodDays: 7,
      siteAnnouncementBanner: "",
      heroSubheadingNote: "",
      backupLastExportedAt: null,
    },
    description:
      "Enterprise CRM global feature controls, ad limits, GST policy, maintenance mode, and emergency stops.",
    updated_at: now,
  };
}

export function createDefaultRegionalAds(now: string): SeedRow[] {
  return [
    {
      id: seedUuid("ad:palghar-local-offer"),
      campaign_code: "AD-2026-PAL01",
      title: "Boisar & Palghar Township Festive Move-In Offer",
      subtitle: "Zero documentation charges on 1 RK & 2 BHK verified apartments in Palghar District.",
      sponsor_name: "Konkan Housing Finance · Palghar Region (Fictional Ad)",
      advertiser_category: "broker",
      advertiser_contact: "broker@flatonrent.local",
      placement: "both",
      section_slot: "before_corridors",
      region_slugs: ["palghar-district"],
      city_slug: "palghar-district",
      image_url: "/images/ads/ad-broker-partner.jpg",
      vertical_image_url: "/images/ads/ad-vertical-broker.gif",
      mobile_image_url: "/images/ads/ad-broker-partner.jpg",
      media_format: "jpeg",
      cta_text: "Explore Palghar",
      target_url: "/locations/palghar-district",
      open_in_new_tab: false,
      tags: ["Palghar", "Boisar", "Broker Ad"],
      start_date: "2026-01-01",
      start_time: "00:00",
      end_date: "2028-12-31",
      end_time: "23:59",
      recurrence_type: "monthly",
      priority: "high",
      approval_status: "approved",
      is_published: true,
      is_enabled: true,
      is_held: false,
      is_archived: false,
      is_active: true,
      rejection_reason: "",
      remarks: "Regional exclusive campaign for Palghar visitors.",
      submitted_by_user_id: seedUuid("user:broker@flatonrent.local"),
      impressions: 1420,
      clicks: 94,
      unique_reach: 980,
      sort_order: 9,
      is_fictional_demo: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: seedUuid("ad:surat-commercial-pending"),
      campaign_code: "AD-2026-SUR02",
      title: "Surat Diamond Corridor Showroom Leasing Week",
      subtitle: "Commercial retail spaces in Vesu & Adajan with instant possession.",
      sponsor_name: "Tapi Commercial Partners · Surat Region (Fictional Ad)",
      advertiser_category: "agent",
      advertiser_contact: "agent@flatonrent.local",
      placement: "homepage",
      section_slot: "before_commercial",
      region_slugs: ["surat"],
      city_slug: "surat",
      image_url: "/images/ads/ad-home-shield.webp",
      vertical_image_url: "/images/ads/ad-vertical-bank.png",
      mobile_image_url: "/images/ads/ad-home-shield.webp",
      media_format: "webp",
      cta_text: "View Surat Hubs",
      target_url: "/locations/surat",
      open_in_new_tab: false,
      tags: ["Surat", "Commercial", "Pending Approval"],
      start_date: "2026-12-20",
      start_time: "00:00",
      end_date: "2027-03-31",
      end_time: "23:59",
      recurrence_type: "quarterly",
      priority: "normal",
      approval_status: "pending",
      is_published: false,
      is_enabled: false,
      is_held: false,
      is_archived: false,
      is_active: false,
      rejection_reason: "",
      remarks: "Awaiting Super Admin approval & verification check.",
      submitted_by_user_id: seedUuid("user:broker@flatonrent.local"),
      impressions: 0,
      clicks: 0,
      unique_reach: 0,
      sort_order: 10,
      is_fictional_demo: true,
      created_at: now,
      updated_at: now,
    },
  ];
}

export function createDefaultBuilderLogos(now: string): SeedRow[] {
  const rows = [
    {
      name: "TATA Housing",
      tagline: "National Township Developer",
      region: "Mumbai & Pan-India",
      image_url: "/images/builders/tata-housing.png",
    },
    {
      name: "Shree Adinath Enterprises",
      tagline: "Builders & Developers",
      region: "Boisar & Palghar",
      image_url: "/images/builders/shree-adinath.jpg",
    },
    {
      name: "BuildRich Construction",
      tagline: "Empowering Construction Excellence",
      region: "Mumbai & Palghar",
      image_url: "/images/builders/buildrich.jpg",
    },
    {
      name: "Eswari Builders",
      tagline: "We Build Your Dreams",
      region: "Residential Developments",
      image_url: "/images/builders/eswari-builders.jpg",
    },
    {
      name: "SR Developers",
      tagline: "We Build Your Trust",
      region: "Urban High-Rises",
      image_url: "/images/builders/sr-developers.jpg",
    },
    {
      name: "Shree Ostwal Builders Ltd.",
      tagline: "Heritage Housing Partner",
      region: "Boisar, Mira-Bhayandar & Palghar",
      image_url: "/images/builders/shree-ostwal.jpg",
    },
    {
      name: "Adhikari Projects",
      tagline: "Modern Homes & Plazas",
      region: "MMR & Suburbs",
      image_url: "/images/builders/adhikari-projects.png",
    },
    {
      name: "Ahir Buildcon",
      tagline: "Quality Civic & Housing Partner",
      region: "Palghar & Surat",
      image_url: "/images/builders/ahir-buildcon.png",
    },
    {
      name: "Palghar Skyline Developers",
      tagline: "Integrated Rental Societies",
      region: "Palghar District",
      image_url: "/images/builders/palghar-skyline.png",
    },
    {
      name: "Boisar Metro Infra",
      tagline: "Residential & MIDC Housing",
      region: "Boisar West & Tarapur",
      image_url: "/images/builders/boisar-metro-infra.png",
    },
    {
      name: "Tapi Crest Builders",
      tagline: "Commercial & Family Enclaves",
      region: "Surat Gujarat",
      image_url: "/images/builders/tapi-crest-builders.png",
    },
    {
      name: "Konkan Crown Realty",
      tagline: "Coastal & Suburban Estates",
      region: "Konkan & Goa Corridor",
      image_url: "/images/builders/konkan-crown-realty.png",
    },
  ];

  return rows.map((b, idx) => ({
    id: seedUuid(`builder:${b.name}`),
    name: b.name,
    tagline: b.tagline,
    region: b.region,
    image_url: b.image_url,
    is_enabled: true,
    is_held: false,
    sort_order: idx + 1,
    created_at: now,
    updated_at: now,
  }));
}
