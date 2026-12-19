import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { LOCATIONS } from "@/data/locations";
import { PROPERTY_CATEGORIES } from "@/data/categories";
import { DEMO_PROPERTIES } from "@/data/properties";
import { BLOG_POSTS } from "@/data/blogs";
import { hashPassword } from "./crypto";
import {
  createDefaultBuilderLogos,
  createDefaultCrmLeads,
  createDefaultGovernanceSetting,
  createDefaultRegionalAds,
  createDefaultRegionalAssignments,
  createDefaultRolePermissions,
  createDefaultSubscriptionPlans,
  createDefaultUserSubscriptions,
} from "./enterprise-seeds";

export type DbRow = Record<string, unknown>;

export interface LocalDbSchema {
  auth_users: DbRow[];
  profiles: DbRow[];
  user_roles: DbRow[];
  owner_profiles: DbRow[];
  tenant_profiles: DbRow[];
  broker_profiles: DbRow[];
  agent_profiles: DbRow[];
  locations: DbRow[];
  property_categories: DbRow[];
  amenities: DbRow[];
  properties: DbRow[];
  property_images: DbRow[];
  property_documents: DbRow[];
  property_amenities: DbRow[];
  property_status_history: DbRow[];
  tenant_requirements: DbRow[];
  tenant_requirement_locations: DbRow[];
  property_matches: DbRow[];
  saved_properties: DbRow[];
  enquiries: DbRow[];
  agent_assignments: DbRow[];
  appointments: DbRow[];
  agent_task_updates: DbRow[];
  deals: DbRow[];
  deal_terms: DbRow[];
  deal_status_history: DbRow[];
  agreements: DbRow[];
  brokerage_rules: DbRow[];
  offers: DbRow[];
  brokerage_entries: DbRow[];
  cash_collections: DbRow[];
  receipts: DbRow[];
  financial_ledger: DbRow[];
  reviews: DbRow[];
  complaints: DbRow[];
  notifications: DbRow[];
  blog_posts: DbRow[];
  system_settings: DbRow[];
  advertisements: DbRow[];
  advertisement_events: DbRow[];
  builder_logos: DbRow[];
  subscription_plans: DbRow[];
  user_subscriptions: DbRow[];
  subscription_payments: DbRow[];
  crm_leads: DbRow[];
  regional_admin_assignments: DbRow[];
  role_permissions: DbRow[];
  login_history: DbRow[];
  audit_logs: DbRow[];
}

const DATA_DIR = path.join(process.cwd(), ".local-data");
const DB_PATH = path.join(DATA_DIR, "db.json");

const AMENITY_NAMES = [
  "Lift",
  "Security",
  "CCTV",
  "Water supply",
  "Power backup",
  "Parking",
  "Garden",
  "Gym",
  "Swimming pool",
  "Clubhouse",
  "Furnished kitchen",
  "Modular kitchen",
  "Gated society",
  "Pet friendly",
];

export function createDefaultAdvertisements(now = new Date().toISOString()): DbRow[] {
  return [
    {
      id: deterministicUuid("ad:fintrust-bank-png"),
      title: "Zero-Deposit Rental Finance at 0% Interest",
      subtitle: "Instant digital deposit line up to Rs 2,50,000 for verified Boisar, Mumbai & NCR homes.",
      sponsor_name: "FinTrust National Bank (Fictional Sample Ad)",
      placement: "homepage",
      section_slot: "before_locations",
      image_url: "/images/ads/ad-bank-offer.png",
      vertical_image_url: "/images/ads/ad-vertical-bank.png",
      media_format: "png",
      cta_text: "Check Eligibility",
      target_url: "/properties",
      tags: ["Bank Offer", "Zero Deposit", "Instant KYC"],
      is_active: true,
      sort_order: 1,
      is_fictional_demo: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: deterministicUuid("ad:metrobank-rewards-gif"),
      title: "Earn 5% Cashback on Monthly Rent Autopay",
      subtitle: "Automated rental standing instructions & cashback credit card for salaried tenants.",
      sponsor_name: "MetroBank Rental Rewards (Fictional GIF Ad)",
      placement: "homepage",
      section_slot: "before_categories",
      image_url: "/images/ads/ad-rent-rewards.gif",
      vertical_image_url: "/images/ads/ad-vertical-broker.gif",
      media_format: "gif",
      cta_text: "Claim 5% Cashback",
      target_url: "/brokerage-free-offers",
      tags: ["Animated GIF", "Rent Cashback", "Bank Partner"],
      is_active: true,
      sort_order: 2,
      is_fictional_demo: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: deterministicUuid("ad:konkan-broker-jpg"),
      title: "Fast-Track Lease Closing for Owners & Brokers",
      subtitle: "Verified tenant screening, guided site visits, and official lease stamping across hubs.",
      sponsor_name: "Konkan & NCR Broker Alliance (Fictional Sample Ad)",
      placement: "homepage",
      section_slot: "before_featured",
      image_url: "/images/ads/ad-broker-partner.jpg",
      vertical_image_url: "/images/ads/ad-vertical-broker.gif",
      media_format: "jpeg",
      cta_text: "Partner With Us",
      target_url: "/signup?role=broker",
      tags: ["Broker Network", "RERA Verified", "Fast Lease"],
      is_active: true,
      sort_order: 3,
      is_fictional_demo: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: deterministicUuid("ad:suraksha-shield-webp"),
      title: "Flat Contents & Rent Protection from Rs 149/mo",
      subtitle: "Comprehensive tenant & landlord protection for electronics, interiors, and rent continuity.",
      sponsor_name: "Suraksha Home Shield (Fictional WEBP Ad)",
      placement: "homepage",
      section_slot: "any",
      image_url: "/images/ads/ad-home-shield.webp",
      vertical_image_url: "/images/ads/ad-vertical-bank.png",
      media_format: "webp",
      cta_text: "View Cover Plans",
      target_url: "/services",
      tags: ["Home Insurance", "Tenant Cover", "Sample Ad"],
      is_active: true,
      sort_order: 4,
      is_fictional_demo: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: deterministicUuid("ad:poster-auth-login"),
      title: "Every Home Has a Story",
      subtitle: "Step into verified apartments, independent floors, and commercial spaces across India with guided handover.",
      sponsor_name: "FinTrust Home Finance · Sample Partner",
      placement: "auth_login",
      section_slot: "any",
      image_url: "/images/ads/poster-login-dreamhome.jpg",
      vertical_image_url: "/images/ads/poster-login-dreamhome.jpg",
      media_format: "jpeg",
      cta_text: "Explore Verified Homes",
      target_url: "/properties",
      tags: ["Verified Homes", "Zero Hidden Fee", "Managed Visits"],
      is_active: true,
      sort_order: 5,
      is_fictional_demo: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: deterministicUuid("ad:poster-auth-signup"),
      title: "Your Next Rental Starts Here",
      subtitle: "Create your Owner, Tenant, or Broker account for transparent offers, RERA checks, and priority matches.",
      sponsor_name: "AxisGate Housing & Rewards · Sample Ad",
      placement: "auth_signup",
      section_slot: "any",
      image_url: "/images/ads/poster-signup-keys.jpg",
      vertical_image_url: "/images/ads/poster-signup-keys.jpg",
      media_format: "jpeg",
      cta_text: "Browse Active Hubs",
      target_url: "/locations",
      tags: ["Owner Verified", "Tenant Match", "Broker Desk"],
      is_active: true,
      sort_order: 6,
      is_fictional_demo: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: deterministicUuid("ad:dashboard-bank-partner"),
      title: "AxisGate Low-Rate Rental Deposit & Renovation Credit",
      subtitle: "Special 0% processing offer exclusively for verified Flat on Rent Owners, Tenants & Brokers (Fictional Sample Ad).",
      sponsor_name: "AxisGate Housing Finance (Sample Ad)",
      placement: "dashboard",
      section_slot: "any",
      image_url: "/images/ads/ad-bank-offer.png",
      vertical_image_url: "/images/ads/ad-vertical-bank.png",
      media_format: "png",
      cta_text: "Explore Offer",
      target_url: "/brokerage-free-offers",
      tags: ["Bank Offer", "Dashboard Partner"],
      is_active: true,
      sort_order: 7,
      is_fictional_demo: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: deterministicUuid("ad:dashboard-broker-gif"),
      title: "SwiftLease Broker Pro — Fill Vacancies 3x Faster",
      subtitle: "Priority placement & corporate tenant alerts across Boisar, Mumbai, Faridabad & Delhi (Fictional GIF Ad).",
      sponsor_name: "SwiftLease Partner Desk (Sample GIF Ad)",
      placement: "dashboard",
      section_slot: "any",
      image_url: "/images/ads/ad-rent-rewards.gif",
      vertical_image_url: "/images/ads/ad-vertical-broker.gif",
      media_format: "gif",
      cta_text: "Boost Visibility",
      target_url: "/properties",
      tags: ["Broker Promo", "Animated GIF"],
      is_active: true,
      sort_order: 8,
      is_fictional_demo: true,
      created_at: now,
      updated_at: now,
    },
  ];
}

function deterministicUuid(seed: string): string {
  const hash = crypto.createHash("sha256").update(seed).digest("hex");
  return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-4${hash.slice(13, 16)}-a${hash.slice(17, 20)}-${hash.slice(20, 32)}`;
}

function createInitialDb(): LocalDbSchema {
  const now = new Date().toISOString();

  // 1. Locations (preserving parent hierarchy with UUIDs)
  const locIdMap = new Map<string, string>();
  for (const loc of LOCATIONS) {
    locIdMap.set(loc.id, deterministicUuid(`loc:${loc.slug}`));
  }
  const locations: DbRow[] = LOCATIONS.map((loc) => ({
    id: locIdMap.get(loc.id)!,
    name: loc.name,
    slug: loc.slug,
    level: loc.level,
    parent_id: loc.parentId ? locIdMap.get(loc.parentId) ?? null : null,
    tagline: loc.tagline ?? null,
    highlights: loc.highlights ?? [],
    sort_order: loc.sortOrder,
    is_active: loc.isActive,
    deleted_at: null,
    created_at: now,
    updated_at: now,
  }));

  // 2. Categories
  const catSlugToId = new Map<string, string>();
  const property_categories: DbRow[] = PROPERTY_CATEGORIES.map((cat) => {
    const id = deterministicUuid(`cat:${cat.slug}`);
    catSlugToId.set(cat.slug, id);
    return {
      id,
      name: cat.name,
      slug: cat.slug,
      segment: cat.segment,
      description: cat.description,
      sort_order: cat.sortOrder,
      is_active: cat.isActive,
      deleted_at: null,
      created_at: now,
      updated_at: now,
    };
  });

  // 3. Amenities
  const amenityNameToId = new Map<string, string>();
  const amenities: DbRow[] = AMENITY_NAMES.map((name, idx) => {
    const slug = name.toLowerCase().replace(/\s+/g, "-");
    const id = deterministicUuid(`amenity:${slug}`);
    amenityNameToId.set(name.toLowerCase(), id);
    return {
      id,
      name,
      slug,
      sort_order: idx + 1,
      is_active: true,
      created_at: now,
    };
  });

  // 4. Local demo accounts across all 7 roles (Password@123)
  const demoPasswordHash = hashPassword("Password@123");
  const demoAccounts: Array<{
    role: string;
    email: string;
    fullName: string;
    mobile: string;
  }> = [
    { role: "owner", email: "owner@flatonrent.local", fullName: "Rajesh Sharma", mobile: "9876543210" },
    { role: "tenant", email: "tenant@flatonrent.local", fullName: "Ananya Deshmukh", mobile: "9820112233" },
    { role: "broker", email: "broker@flatonrent.local", fullName: "Vikram Patel", mobile: "9811223344" },
    { role: "field_agent", email: "agent@flatonrent.local", fullName: "Rohan Kulkarni", mobile: "9822334455" },
    { role: "operations_admin", email: "ops@flatonrent.local", fullName: "Neha Verma", mobile: "9810998877" },
    { role: "admin", email: "admin@flatonrent.local", fullName: "Arjun Mehta", mobile: "9820554433" },
    { role: "super_admin", email: "superadmin@flatonrent.local", fullName: "Kavita Nair", mobile: "9819001122" },
    { role: "regional_admin", email: "regional.palghar@flatonrent.local", fullName: "Sneha Joshi", mobile: "9820445566" },
    { role: "regional_admin", email: "regional.surat@flatonrent.local", fullName: "Devendra Desai", mobile: "9825112233" },
  ];

  const auth_users: DbRow[] = [];
  const profiles: DbRow[] = [];
  const user_roles: DbRow[] = [];
  const owner_profiles: DbRow[] = [];
  const tenant_profiles: DbRow[] = [];
  const broker_profiles: DbRow[] = [];
  const agent_profiles: DbRow[] = [];

  let demoOwnerProfileId = "";

  for (const acc of demoAccounts) {
    const userId = deterministicUuid(`user:${acc.email}`);
    auth_users.push({
      id: userId,
      email: acc.email,
      password_hash: demoPasswordHash,
      email_confirmed_at: now,
      user_metadata: {
        full_name: acc.fullName,
        mobile: acc.mobile,
        requested_role: acc.role,
      },
      created_at: now,
    });
    profiles.push({
      id: userId,
      full_name: acc.fullName,
      email: acc.email,
      mobile: acc.mobile,
      preferred_contact_method: "phone",
      avatar_path: null,
      email_verified: true,
      mobile_verified: true,
      is_active: true,
      created_at: now,
      updated_at: now,
    });
    user_roles.push({
      id: deterministicUuid(`role:${acc.email}:${acc.role}`),
      user_id: userId,
      role: acc.role,
      is_primary: true,
      granted_by: null,
      created_at: now,
    });

    if (acc.role === "owner") {
      demoOwnerProfileId = deterministicUuid(`owner:${userId}`);
      owner_profiles.push({
        id: demoOwnerProfileId,
        user_id: userId,
        residential_address: "Boisar East, Palghar District, Maharashtra",
        declaration_accepted: true,
        kyc_verified: true,
        created_at: now,
        updated_at: now,
      });
    } else if (acc.role === "tenant") {
      tenant_profiles.push({
        id: deterministicUuid(`tenant:${userId}`),
        user_id: userId,
        occupation: "Software Engineer",
        company_or_business: "Tarapur Tech Solutions",
        family_composition: "Family",
        adults_count: 2,
        children_count: 1,
        has_pets: false,
        dietary_preference: "Any",
        preferred_contact_method: "whatsapp",
        created_at: now,
        updated_at: now,
      });
    } else if (acc.role === "broker") {
      broker_profiles.push({
        id: deterministicUuid(`broker:${userId}`),
        user_id: userId,
        business_name: "Konkan Homes Advisory",
        rera_registration_number: "A99000012345",
        experience_years: 6,
        service_area_ids: [],
        approval_status: "approved",
        created_at: now,
        updated_at: now,
      });
    } else if (acc.role === "field_agent") {
      agent_profiles.push({
        id: deterministicUuid(`agent:${userId}`),
        user_id: userId,
        employee_code: "AGT-1001",
        is_available: true,
        assigned_city_ids: [],
        created_at: now,
        updated_at: now,
      });
    }
  }

  // 5. Properties, Images & Amenities
  const locSlugToId = new Map<string, string>();
  for (const loc of locations) {
    locSlugToId.set(String(loc.slug), String(loc.id));
  }

  const properties: DbRow[] = [];
  const property_images: DbRow[] = [];
  const property_amenities: DbRow[] = [];

  const demoOwnerUserId = deterministicUuid("user:owner@flatonrent.local");

  for (const prop of DEMO_PROPERTIES) {
    const propId = deterministicUuid(`prop:${prop.propertyCode}`);
    properties.push({
      id: propId,
      property_code: prop.propertyCode,
      slug: prop.slug,
      owner_id: demoOwnerProfileId,
      submitted_by_user_id: demoOwnerUserId,
      broker_id: null,
      title: prop.title,
      segment: prop.segment,
      category_id: catSlugToId.get(prop.categorySlug) || property_categories[0].id,
      state_id: locSlugToId.get(prop.stateSlug) || locations[0].id,
      city_id: locSlugToId.get(prop.citySlug) || locations[0].id,
      locality_id: locSlugToId.get(prop.localitySlug) || locations[0].id,
      display_locality: prop.displayLocality,
      landmark: prop.landmark,
      private_address: `Building 4, ${prop.displayLocality}, ${prop.cityName}`,
      flat_or_unit_number: "Flat 302",
      description: prop.description,
      bedrooms: prop.bedrooms,
      bathrooms: prop.bathrooms,
      balcony: prop.balcony,
      kitchen: prop.kitchen,
      drawing_room: prop.drawingRoom,
      hall: prop.hall,
      furnishing: prop.furnishing,
      facing: prop.facing,
      kitchen_length_ft: prop.kitchenDimensions.lengthFt,
      kitchen_width_ft: prop.kitchenDimensions.widthFt,
      carpet_area: prop.carpetArea,
      built_up_area: prop.builtUpArea,
      area_unit: prop.areaUnit,
      covered_parking: prop.coveredParking,
      open_parking: prop.openParking,
      monthly_rent: prop.monthlyRent,
      security_deposit: prop.securityDeposit,
      maintenance_amount: prop.maintenanceAmount,
      agreement_duration: prop.agreementDuration,
      available_from: prop.availableFrom,
      availability_status: prop.availabilityStatus,
      video_path: null,
      floor_plan_path: null,
      declaration_confirmed: true,
      status: prop.status,
      moderation_notes: null,
      is_featured: prop.isFeatured,
      is_brokerage_free_offer: prop.isBrokerageFreeOffer,
      offer_badge_text: prop.offerBadgeText ?? null,
      public_contact_mask: prop.maskedContactPhone,
      is_fictional_demo: prop.isFictionalDemo,
      deleted_at: null,
      created_by: demoOwnerUserId,
      updated_by: demoOwnerUserId,
      created_at: `${prop.listedAt}T10:00:00.000Z`,
      updated_at: `${prop.listedAt}T10:00:00.000Z`,
    });

    prop.images.forEach((imgPath, idx) => {
      property_images.push({
        id: deterministicUuid(`propimg:${prop.propertyCode}:${idx}`),
        property_id: propId,
        storage_path: imgPath,
        image_role: idx === 0 ? "exterior" : "interior",
        is_primary: idx === 0,
        exif_stripped: true,
        watermarked: true,
        sort_order: idx,
        created_by: demoOwnerUserId,
        created_at: now,
      });
    });

    for (const amenName of prop.amenities) {
      const amenId = amenityNameToId.get(amenName.toLowerCase());
      if (amenId) {
        property_amenities.push({
          property_id: propId,
          amenity_id: amenId,
        });
      }
    }
  }

  // 6. Blogs
  const blog_posts: DbRow[] = BLOG_POSTS.map((b) => ({
    id: deterministicUuid(`blog:${b.slug}`),
    slug: b.slug,
    title: b.title,
    seo_title: b.seoTitle,
    meta_description: b.metaDescription,
    excerpt: b.excerpt,
    category: b.category,
    featured_image_url: b.featuredImage,
    author_name: b.author.name,
    author_role: b.author.role,
    content_sections: b.sections,
    tags: b.tags,
    is_published: true,
    published_at: `${b.publishedAt}T10:00:00.000Z`,
    deleted_at: null,
    created_at: `${b.publishedAt}T10:00:00.000Z`,
    updated_at: `${b.publishedAt}T10:00:00.000Z`,
  }));

  // 7. Default brokerage rule + system settings
  const brokerage_rules: DbRow[] = [
    {
      id: deterministicUuid("rule:default-standard"),
      rule_name: "Standard 1-Month Brokerage Policy",
      applicable_party: "both",
      brokerage_type: "standard_one_month",
      custom_fixed_amount: null,
      discount_percentage: 0,
      is_default: true,
      is_active: true,
      created_at: now,
      updated_at: now,
    },
  ];

  const system_settings: DbRow[] = [
    {
      key: "matching_weights",
      value: { budget: 30, location: 25, category: 20, bedrooms: 15, amenities: 10 },
      description: "Weighted scoring percentages for genuine property matching.",
      updated_at: now,
    },
    {
      key: "security_policies",
      value: {
        enforce_masked_public_phone: true,
        hide_brokerage_publicly: true,
        cash_only_settlement: true,
      },
      description: "Platform privacy and brokerage policy controls.",
      updated_at: now,
    },
    {
      key: "email_notifications",
      value: { enabled: false, mode: "local_in_app_only" },
      description: "Notification dispatch channel setting.",
      updated_at: now,
    },
    {
      key: "dashboard_ad_config",
      value: { orientation: "horizontal" },
      description: "Controls whether user dashboards (Owner/Tenant/Broker) render advertisements horizontally or vertically.",
      updated_at: now,
    },
    createDefaultGovernanceSetting(now),
  ];

  const advertisements = [
    ...createDefaultAdvertisements(now),
    ...createDefaultRegionalAds(now),
  ];
  const { subscriptions, payments } = createDefaultUserSubscriptions(now);

  return {
    auth_users,
    profiles,
    user_roles,
    owner_profiles,
    tenant_profiles,
    broker_profiles,
    agent_profiles,
    locations,
    property_categories,
    amenities,
    properties,
    property_images,
    property_documents: [],
    property_amenities,
    property_status_history: [],
    tenant_requirements: [],
    tenant_requirement_locations: [],
    property_matches: [],
    saved_properties: [],
    enquiries: [],
    agent_assignments: [],
    appointments: [],
    agent_task_updates: [],
    deals: [],
    deal_terms: [],
    deal_status_history: [],
    agreements: [],
    brokerage_rules,
    offers: [],
    brokerage_entries: [],
    cash_collections: [],
    receipts: [],
    financial_ledger: [],
    reviews: [],
    complaints: [],
    notifications: [],
    blog_posts,
    system_settings,
    advertisements,
    advertisement_events: [],
    builder_logos: createDefaultBuilderLogos(now),
    subscription_plans: createDefaultSubscriptionPlans(now),
    user_subscriptions: subscriptions,
    subscription_payments: payments,
    crm_leads: createDefaultCrmLeads(now),
    regional_admin_assignments: createDefaultRegionalAssignments(now),
    role_permissions: createDefaultRolePermissions(now),
    login_history: [],
    audit_logs: [],
  };
}

const g = globalThis as typeof globalThis & { __forLocalDb?: LocalDbSchema };

function ensureSchemaMigrations(db: LocalDbSchema): boolean {
  let dirty = false;
  const now = new Date().toISOString();

  if (!Array.isArray(db.advertisements) || db.advertisements.length === 0) {
    db.advertisements = [
      ...createDefaultAdvertisements(now),
      ...createDefaultRegionalAds(now),
    ];
    dirty = true;
  } else {
    // Enrich existing ad rows with new Enterprise CRM fields without overwriting custom ads
    for (let i = 0; i < db.advertisements.length; i += 1) {
      const ad = db.advertisements[i];
      if (!ad.campaign_code) {
        ad.campaign_code = `AD-2026-0${i + 1}`;
        dirty = true;
      }
      if (!ad.approval_status) {
        ad.approval_status = "approved";
        ad.is_published = ad.is_active !== false;
        ad.is_enabled = ad.is_active !== false;
        ad.is_held = false;
        ad.is_archived = false;
        ad.region_slugs = Array.isArray(ad.region_slugs) ? ad.region_slugs : ["all"];
        ad.start_date = String(ad.start_date || "2026-01-01");
        ad.start_time = String(ad.start_time || "00:00");
        ad.end_date = String(ad.end_date || "2028-12-31");
        ad.end_time = String(ad.end_time || "23:59");
        ad.recurrence_type = String(ad.recurrence_type || "monthly");
        ad.priority = String(ad.priority || "normal");
        ad.advertiser_category = String(ad.advertiser_category || "external");
        ad.impressions = Number(ad.impressions ?? (120 + i * 75));
        ad.clicks = Number(ad.clicks ?? (8 + i * 5));
        ad.unique_reach = Number(ad.unique_reach ?? (95 + i * 60));
        dirty = true;
      }
    }
    const existingIds = new Set(db.advertisements.map((a) => String(a.id)));
    for (const regAd of createDefaultRegionalAds(now)) {
      if (!existingIds.has(String(regAd.id))) {
        db.advertisements.push(regAd);
        dirty = true;
      }
    }
  }

  if (!Array.isArray(db.advertisement_events)) {
    db.advertisement_events = [];
    dirty = true;
  }
  if (!Array.isArray(db.builder_logos) || db.builder_logos.length === 0) {
    db.builder_logos = createDefaultBuilderLogos(now);
    dirty = true;
  }
  if (!Array.isArray(db.subscription_plans) || db.subscription_plans.length === 0) {
    db.subscription_plans = createDefaultSubscriptionPlans(now);
    dirty = true;
  }
  if (!Array.isArray(db.user_subscriptions) || db.user_subscriptions.length === 0) {
    const { subscriptions, payments } = createDefaultUserSubscriptions(now);
    db.user_subscriptions = subscriptions;
    db.subscription_payments = payments;
    dirty = true;
  }
  if (!Array.isArray(db.subscription_payments)) {
    db.subscription_payments = [];
    dirty = true;
  }
  if (!Array.isArray(db.crm_leads) || db.crm_leads.length === 0) {
    db.crm_leads = createDefaultCrmLeads(now);
    dirty = true;
  }
  if (!Array.isArray(db.regional_admin_assignments) || db.regional_admin_assignments.length === 0) {
    db.regional_admin_assignments = createDefaultRegionalAssignments(now);
    dirty = true;
  }
  if (!Array.isArray(db.role_permissions) || db.role_permissions.length === 0) {
    db.role_permissions = createDefaultRolePermissions(now);
    dirty = true;
  }
  if (!Array.isArray(db.login_history)) {
    db.login_history = [];
    dirty = true;
  }

  // Ensure fictional Regional Admin demo accounts exist cleanly in existing db.json
  const regionalSeeds = [
    { role: "regional_admin", email: "regional.palghar@flatonrent.local", fullName: "Sneha Joshi", mobile: "9820445566" },
    { role: "regional_admin", email: "regional.surat@flatonrent.local", fullName: "Devendra Desai", mobile: "9825112233" },
  ];
  const existingEmails = new Set((db.auth_users || []).map((u) => String(u.email).toLowerCase()));
  const demoPassHash = hashPassword("Password@123");
  for (const regAcc of regionalSeeds) {
    if (!existingEmails.has(regAcc.email)) {
      const uid = deterministicUuid(`user:${regAcc.email}`);
      db.auth_users.push({
        id: uid,
        email: regAcc.email,
        password_hash: demoPassHash,
        email_confirmed_at: now,
        user_metadata: {
          full_name: regAcc.fullName,
          mobile: regAcc.mobile,
          requested_role: regAcc.role,
        },
        created_at: now,
      });
      db.profiles.push({
        id: uid,
        full_name: regAcc.fullName,
        email: regAcc.email,
        mobile: regAcc.mobile,
        preferred_contact_method: "phone",
        avatar_path: null,
        email_verified: true,
        mobile_verified: true,
        is_active: true,
        created_at: now,
        updated_at: now,
      });
      db.user_roles.push({
        id: deterministicUuid(`role:${regAcc.email}:${regAcc.role}`),
        user_id: uid,
        role: regAcc.role,
        is_primary: true,
        granted_by: null,
        created_at: now,
      });
      dirty = true;
    }
  }

  if (!Array.isArray(db.system_settings)) {
    db.system_settings = [];
    dirty = true;
  }
  const hasAdConfig = db.system_settings.some((s) => s.key === "dashboard_ad_config");
  if (!hasAdConfig) {
    db.system_settings.push({
      key: "dashboard_ad_config",
      value: { orientation: "horizontal" },
      description: "Controls whether user dashboards (Owner/Tenant/Broker) render advertisements horizontally or vertically.",
      updated_at: now,
    });
    dirty = true;
  }
  if (!db.system_settings.some((s) => s.key === "platform_governance")) {
    db.system_settings.push(createDefaultGovernanceSetting(now));
    dirty = true;
  }

  // Non-destructively sync newly added static locations (e.g. Delhi corridor)
  if (Array.isArray(db.locations)) {
    const existingSlugs = new Set(db.locations.map((l) => String(l.slug)));
    const slugToId = new Map(db.locations.map((l) => [String(l.slug), String(l.id)]));
    const idToStaticSlug = new Map(LOCATIONS.map((l) => [l.id, l.slug]));

    for (const loc of LOCATIONS) {
      if (!existingSlugs.has(loc.slug)) {
        const parentSlug = loc.parentId ? idToStaticSlug.get(loc.parentId) : undefined;
        const parentId = parentSlug
          ? slugToId.get(parentSlug) ?? deterministicUuid(`loc:${parentSlug}`)
          : null;
        const newId = deterministicUuid(`loc:${loc.slug}`);
        db.locations.push({
          id: newId,
          name: loc.name,
          slug: loc.slug,
          level: loc.level,
          parent_id: parentId,
          tagline: loc.tagline ?? null,
          highlights: loc.highlights ?? [],
          sort_order: loc.sortOrder,
          is_active: loc.isActive,
          deleted_at: null,
          created_at: now,
          updated_at: now,
        });
        existingSlugs.add(loc.slug);
        slugToId.set(loc.slug, newId);
        dirty = true;
      }
    }
  }

  return dirty;
}

export function getLocalDb(): LocalDbSchema {
  if (g.__forLocalDb) return g.__forLocalDb;

  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, "utf8");
      const parsed = JSON.parse(raw) as LocalDbSchema;
      const migrated = ensureSchemaMigrations(parsed);
      g.__forLocalDb = parsed;
      if (migrated) persistLocalDb();
      return parsed;
    }
  } catch {
    // Re-seed below if unreadable
  }

  const seeded = createInitialDb();
  g.__forLocalDb = seeded;
  persistLocalDb();
  return seeded;
}

export function persistLocalDb(): void {
  const db = g.__forLocalDb;
  if (!db) return;
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmp = `${DB_PATH}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(db, null, 2), "utf8");
    fs.renameSync(tmp, DB_PATH);
  } catch {
    // Keep operating from memory if disk write fails
  }
}

export function getPublicPropertiesViewRows(db: LocalDbSchema): DbRow[] {
  const catById = new Map(db.property_categories.map((c) => [c.id, c]));
  const locById = new Map(db.locations.map((l) => [l.id, l]));

  return db.properties
    .filter((p) => p.status === "approved" && !p.deleted_at)
    .map((p) => {
      const cat = catById.get(p.category_id);
      const st = locById.get(p.state_id);
      const ct = locById.get(p.city_id);
      const loc = locById.get(p.locality_id);
      return {
        id: p.id,
        property_code: p.property_code,
        slug: p.slug,
        title: p.title,
        segment: p.segment,
        category_slug: cat?.slug ?? "",
        category_name: cat?.name ?? "",
        state_slug: st?.slug ?? "",
        state_name: st?.name ?? "",
        city_slug: ct?.slug ?? "",
        city_name: ct?.name ?? "",
        locality_slug: loc?.slug ?? "",
        locality_name: loc?.name ?? "",
        display_locality: p.display_locality,
        landmark: p.landmark ?? null,
        description: p.description ?? null,
        bedrooms: p.bedrooms,
        bathrooms: p.bathrooms,
        balcony: p.balcony,
        kitchen: p.kitchen,
        drawing_room: p.drawing_room,
        hall: p.hall,
        furnishing: p.furnishing,
        facing: p.facing,
        kitchen_length_ft: p.kitchen_length_ft ?? null,
        kitchen_width_ft: p.kitchen_width_ft ?? null,
        carpet_area: p.carpet_area,
        built_up_area: p.built_up_area,
        area_unit: p.area_unit,
        covered_parking: p.covered_parking,
        open_parking: p.open_parking,
        monthly_rent: p.monthly_rent,
        security_deposit: p.security_deposit,
        maintenance_amount: p.maintenance_amount,
        agreement_duration: p.agreement_duration,
        available_from: p.available_from ?? null,
        availability_status: p.availability_status,
        is_featured: p.is_featured,
        is_brokerage_free_offer: p.is_brokerage_free_offer,
        offer_badge_text: p.offer_badge_text ?? null,
        public_contact_mask: p.public_contact_mask ?? null,
        is_fictional_demo: Boolean(p.is_fictional_demo),
        listed_at: p.created_at,
      };
    });
}
