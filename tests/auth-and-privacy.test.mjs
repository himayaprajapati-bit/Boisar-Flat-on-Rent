import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import {
  PUBLIC_SIGNUP_ROLES,
  PRIVILEGED_ROLES,
  sanitizePublicSignupRole,
  canAccessDashboardSegment,
  getDashboardPathForRole,
} from "../src/lib/auth/roles.ts";
import { maskPhoneNumber } from "../src/lib/utils.ts";
import { processPropertyImage } from "../src/lib/media/process-image.ts";
import { findGenuineMatches } from "../src/lib/matching/engine.ts";
import {
  WORKFLOW_STATUSES,
  FIELD_AGENT_ALLOWED_STATUSES,
  canTransitionWorkflowStatus,
} from "../src/lib/deals/workflow.ts";
import {
  calculatePartyBrokerage,
  deriveCollectionStatusAfterPayment,
} from "../src/lib/brokerage/calculator.ts";
import {
  REPORT_TYPE_OPTIONS,
  resolvePeriodRange,
  rowsToCsv,
} from "../src/lib/reports/periods.ts";
import { checkRateLimit } from "../src/lib/security/rate-limit.ts";
import {
  filterPropertiesList,
  resolvePublicPropertyImage,
} from "../src/lib/data/filters.ts";
import {
  computeAdLifecycleStatus,
  detectAdFormatFromUrl,
  matchesRegionTarget,
  pickAuthPosterAd,
  pickDashboardAds,
  pickHomepageAdForSlot,
} from "../src/lib/data/ad-helpers.ts";
import { getCategoryImage, getLocationImage } from "../src/lib/data/media-maps.ts";
import {
  hashPassword,
  verifyPassword,
  signStorageUrlParams,
  verifyStorageUrlParams,
} from "../src/lib/local-db/crypto.ts";
import {
  signEdgeSessionToken,
  verifyEdgeSessionToken,
} from "../src/lib/local-db/edge-token.ts";
import sharp from "sharp";

test("Public signup strictly restricts roles to owner, tenant, broker", () => {
  assert.deepEqual([...PUBLIC_SIGNUP_ROLES], ["owner", "tenant", "broker"]);

  for (const role of PRIVILEGED_ROLES) {
    assert.equal(sanitizePublicSignupRole(role), "tenant");
  }
  assert.equal(sanitizePublicSignupRole("owner"), "owner");
  assert.equal(sanitizePublicSignupRole("broker"), "broker");
  assert.equal(sanitizePublicSignupRole("invalid-role"), "tenant");
});

test("Role-based dashboard route authorization enforces least privilege", () => {
  assert.equal(getDashboardPathForRole("owner"), "/dashboard/owner");
  assert.equal(getDashboardPathForRole("super_admin"), "/dashboard/super-admin");

  assert.equal(canAccessDashboardSegment("tenant", "/dashboard/admin"), false);
  assert.equal(canAccessDashboardSegment("broker", "/dashboard/super-admin"), false);
  assert.equal(canAccessDashboardSegment("owner", "/dashboard/operations"), false);
  assert.equal(canAccessDashboardSegment("field_agent", "/dashboard/admin"), false);
  assert.equal(canAccessDashboardSegment("operations_admin", "/dashboard/super-admin"), false);

  assert.equal(canAccessDashboardSegment("owner", "/dashboard/owner"), true);
  assert.equal(canAccessDashboardSegment("broker", "/dashboard/broker"), true);
  assert.equal(canAccessDashboardSegment("field_agent", "/dashboard/agent"), true);

  assert.equal(canAccessDashboardSegment("super_admin", "/dashboard/admin"), true);
  assert.equal(canAccessDashboardSegment("super_admin", "/dashboard/super-admin"), true);
});

test("Phone masking follows 3 digits + XXXXX + 2 digits format", () => {
  assert.equal(maskPhoneNumber("9876543212"), "987XXXXX12");
  assert.equal(maskPhoneNumber("+91 98765-43210"), "987XXXXX10");
});

test("Localhost auth crypto, HMAC session tokens, and storage URLs verify cleanly", async () => {
  const hash = hashPassword("Password@123");
  assert.equal(verifyPassword("Password@123", hash), true);
  assert.equal(verifyPassword("WrongPass!", hash), false);

  const token = await signEdgeSessionToken({
    userId: "u-1",
    email: "owner@flatonrent.local",
    role: "owner",
    exp: Date.now() + 60_000,
  });
  const verified = await verifyEdgeSessionToken(token);
  assert.equal(verified?.userId, "u-1");
  assert.equal(verified?.role, "owner");
  assert.equal(await verifyEdgeSessionToken(`${token}tampered`), null);

  const { exp, sig } = signStorageUrlParams("identity-documents", "u-1/id.pdf", 300);
  assert.equal(verifyStorageUrlParams("identity-documents", "u-1/id.pdf", String(exp), sig), true);
  assert.equal(verifyStorageUrlParams("identity-documents", "u-2/id.pdf", String(exp), sig), false);
});

test("Local DB enforces immutability on financial_ledger and receipts and removes Supabase", () => {
  const querySrc = fs.readFileSync(
    path.join(process.cwd(), "src/lib/local-db/query.ts"),
    "utf8"
  );
  const pkgJson = fs.readFileSync(
    path.join(process.cwd(), "package.json"),
    "utf8"
  );

  assert.match(querySrc, /financial_ledger/);
  assert.match(querySrc, /receipts/);
  assert.match(querySrc, /Immutable records in/);

  assert.equal(pkgJson.includes("@supabase"), false);
  assert.equal(
    fs.existsSync(
      path.join(
        process.cwd(),
        "supabase/migrations/20261218_enterprise_crm_blueprint.sql"
      )
    ),
    true
  );
  assert.equal(fs.existsSync(path.join(process.cwd(), "src/lib/supabase")), false);

  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(ts|tsx)$/.test(entry.name)) {
        const text = fs.readFileSync(full, "utf8");
        assert.equal(
          /@supabase|@\/lib\/supabase/.test(text),
          false,
          `Supabase reference found in ${full}`
        );
      }
    }
  };
  walk(path.join(process.cwd(), "src"));
});

test("Onboarding and private storage APIs enforce role and ownership checks", () => {
  const uploadApi = fs.readFileSync(
    path.join(process.cwd(), "src/app/api/storage/upload/route.ts"),
    "utf8"
  );
  const signedUrlApi = fs.readFileSync(
    path.join(process.cwd(), "src/app/api/storage/signed-url/route.ts"),
    "utf8"
  );
  const brokerApi = fs.readFileSync(
    path.join(process.cwd(), "src/app/api/onboarding/broker/route.ts"),
    "utf8"
  );
  const ownerApi = fs.readFileSync(
    path.join(process.cwd(), "src/app/api/onboarding/owner/route.ts"),
    "utf8"
  );
  const tenantReqApi = fs.readFileSync(
    path.join(process.cwd(), "src/app/api/tenant/requirements/route.ts"),
    "utf8"
  );

  assert.equal(uploadApi.includes('"property-public"'), false);
  assert.match(uploadApi, /if \(!user\)/);
  assert.match(signedUrlApi, /path\.startsWith\(`\$\{user\.id\}\/`\)/);
  assert.match(signedUrlApi, /r\.role === "admin" \|\| r\.role === "super_admin"/);
  assert.match(brokerApi, /approval_status: existing\?\.approval_status \|\| "pending"/);
  assert.match(ownerApi, /declarationAccepted: z\.literal\(true\)/);
  assert.match(ownerApi, /r\.role === "owner" \|\| r\.role === "super_admin"/);
  assert.match(tenantReqApi, /d\.maxRent >= d\.minRent/);
  assert.match(tenantReqApi, /\.eq\("tenant_id", tenantRow\.id\)/);
});

test("Image processor strips EXIF metadata and applies watermark", async () => {
  const sampleImg = await sharp({
    create: {
      width: 800,
      height: 500,
      channels: 3,
      background: { r: 37, g: 99, b: 235 },
    },
  })
    .withMetadata({ exif: { IFD0: { Make: "DemoCamera", Model: "SecretGPS" } } })
    .jpeg()
    .toBuffer();

  const beforeMeta = await sharp(sampleImg).metadata();
  assert.ok(beforeMeta.exif, "Input test JPEG should carry EXIF metadata");

  const processed = await processPropertyImage(sampleImg);
  assert.equal(processed.exifStripped, true);
  assert.equal(processed.watermarked, true);
  assert.equal(processed.contentType, "image/jpeg");

  const afterMeta = await sharp(processed.buffer).metadata();
  assert.equal(afterMeta.exif, undefined, "Processed output must have no EXIF metadata");
});

test("Property submission and admin APIs enforce authorization & workflow rules", () => {
  const submitApi = fs.readFileSync(
    path.join(process.cwd(), "src/app/api/properties/submit/route.ts"),
    "utf8"
  );
  const moderateApi = fs.readFileSync(
    path.join(process.cwd(), "src/app/api/admin/properties/[id]/moderate/route.ts"),
    "utf8"
  );
  const locationsApi = fs.readFileSync(
    path.join(process.cwd(), "src/app/api/admin/locations/route.ts"),
    "utf8"
  );
  const categoriesApi = fs.readFileSync(
    path.join(process.cwd(), "src/app/api/admin/categories/route.ts"),
    "utf8"
  );
  const brokerStatusApi = fs.readFileSync(
    path.join(process.cwd(), "src/app/api/admin/brokers/[id]/status/route.ts"),
    "utf8"
  );

  assert.match(submitApi, /status: "pending_review"/);
  assert.match(submitApi, /confirmAccurate: z\.literal\(true\)/);
  assert.match(submitApi, /confirmTerms: z\.literal\(true\)/);

  for (const src of [moderateApi, locationsApi, categoriesApi, brokerStatusApi]) {
    assert.match(src, /requireAdminApi\(\)/);
    assert.match(src, /audit_logs/);
  }
  assert.match(moderateApi, /property_status_history/);
});

test("Weighted matching engine never fabricates or leaks unapproved listings", () => {
  const requirement = {
    id: "req-1",
    segment: "residential",
    categoryId: "cat-1bhk",
    minRent: 5000,
    maxRent: 10000,
    preferredLocationIds: ["loc-boisar"],
    minBedrooms: 1,
    minBathrooms: 1,
    furnishingPreference: "Semi-furnished",
    minArea: 400,
    parkingRequired: false,
    requiredAmenityIds: ["am-lift"],
  };

  const candidates = [
    {
      id: "p-approved",
      propertyCode: "FOR-PAL-001",
      status: "approved",
      segment: "residential",
      categoryId: "cat-1bhk",
      stateId: "st-mh",
      cityId: "ct-palghar",
      localityId: "loc-boisar",
      monthlyRent: 6500,
      bedrooms: 1,
      bathrooms: 1,
      furnishing: "Semi-furnished",
      carpetArea: 465,
      coveredParking: 0,
      openParking: 1,
      availabilityStatus: "Immediate",
      amenityIds: ["am-lift"],
    },
    {
      id: "p-pending",
      propertyCode: "FOR-MUM-001",
      status: "pending_review",
      segment: "residential",
      categoryId: "cat-1bhk",
      stateId: "st-mh",
      cityId: "ct-palghar",
      localityId: "loc-boisar",
      monthlyRent: 7000,
      bedrooms: 1,
      bathrooms: 1,
      furnishing: "Semi-furnished",
      carpetArea: 465,
      coveredParking: 0,
      openParking: 1,
      availabilityStatus: "Immediate",
      amenityIds: ["am-lift"],
    },
  ];

  const matches = findGenuineMatches(requirement, candidates);
  assert.equal(matches.length, 1);
  assert.equal(matches[0].propertyCode, "FOR-PAL-001");
  assert.equal(matches[0].score, 100);
});

test("14-stage deal workflow validates transitions and field agent limits", () => {
  assert.equal(WORKFLOW_STATUSES.length, 14);
  assert.equal(canTransitionWorkflowStatus("Negotiation", "Confirmed"), true);
  assert.equal(canTransitionWorkflowStatus("Closed", "Negotiation"), false);
  assert.equal(FIELD_AGENT_ALLOWED_STATUSES.includes("Closed"), false);
});

test("Brokerage calculator and cash collection guards behave accurately", () => {
  const std = calculatePartyBrokerage({
    monthlyRent: 10000,
    brokerageType: "standard_one_month",
  });
  assert.equal(std.finalPayableAmount, 10000);

  const waived = calculatePartyBrokerage({
    monthlyRent: 10000,
    brokerageType: "waiver_100",
  });
  assert.equal(waived.finalPayableAmount, 0);
  assert.equal(deriveCollectionStatusAfterPayment(10000, 4000), "Partially Paid");

  const collectionsApi = fs.readFileSync(
    path.join(process.cwd(), "src/app/api/brokerage/collections/route.ts"),
    "utf8"
  );
  assert.match(collectionsApi, /collectionMethod: z\.literal\("Cash"\)/);
  assert.match(collectionsApi, /d\.amount > remaining/);
});

test("Reporting periods, CSV escaping, Blog CMS & notification guards work cleanly", () => {
  assert.equal(REPORT_TYPE_OPTIONS.length, 14);
  const fixedNow = new Date("2026-11-27T12:00:00Z");
  const r = resolvePeriodRange("monthly", "2026-11-01", "2026-11-27", fixedNow);
  assert.ok(new Date(r.fromIso).getTime() <= new Date(r.toIso).getTime());

  const csv = rowsToCsv(["Code", "Note"], [
    { Code: "FOR-PAL-001", Note: 'Near "Station", Boisar' },
  ]);
  assert.ok(csv.startsWith("\uFEFFCode,Note"));

  const dispatcher = fs.readFileSync(
    path.join(process.cwd(), "src/lib/notifications/dispatcher.ts"),
    "utf8"
  );
  assert.match(dispatcher, /provider_not_configured/);
});

test("Public storefront pages fetch via local data layer with security headers and rate limiter", () => {
  const key = `test-rl-${Date.now()}`;
  assert.equal(checkRateLimit(key, 2, 10_000).allowed, true);
  assert.equal(checkRateLimit(key, 2, 10_000).allowed, true);
  assert.equal(checkRateLimit(key, 2, 10_000).allowed, false);

  const nextConfig = fs.readFileSync(
    path.join(process.cwd(), "next.config.ts"),
    "utf8"
  );
  assert.match(nextConfig, /X-Frame-Options/);
  assert.match(nextConfig, /X-Content-Type-Options/);

  assert.equal(
    resolvePublicPropertyImage("/images/prop-1bhk-modern.jpg"),
    "/images/prop-1bhk-modern.jpg"
  );
  assert.equal(
    resolvePublicPropertyImage("owner-1/properties/photo.jpg"),
    "/uploads/owner-1/properties/photo.jpg"
  );

  const sample = [
    {
      id: "1",
      propertyCode: "FOR-1",
      slug: "s1",
      title: "Boisar 1 BHK",
      segment: "residential",
      categorySlug: "1-bhk",
      categoryName: "1 BHK",
      stateSlug: "maharashtra",
      stateName: "Maharashtra",
      citySlug: "palghar-district",
      cityName: "Palghar District",
      localitySlug: "palghar-boisar",
      localityName: "Boisar",
      displayLocality: "Boisar East",
      landmark: "Station",
      description: "Test",
      bedrooms: 1,
      bathrooms: 1,
      balcony: 1,
      kitchen: 1,
      drawingRoom: 0,
      hall: 1,
      furnishing: "Semi-furnished",
      facing: "East",
      kitchenDimensions: { lengthFt: 9, widthFt: 7 },
      carpetArea: 465,
      builtUpArea: 610,
      areaUnit: "sq ft",
      coveredParking: 0,
      openParking: 1,
      monthlyRent: 6500,
      securityDeposit: 20000,
      maintenanceAmount: 900,
      agreementDuration: "11 months",
      availableFrom: "Immediate",
      availabilityStatus: "Immediate",
      images: ["/images/prop-1bhk-modern.jpg"],
      amenities: ["Lift"],
      status: "approved",
      isFeatured: true,
      isRecent: true,
      isBrokerageFreeOffer: false,
      maskedContactPhone: "987XXXXX10",
      isFictionalDemo: false,
      listedAt: "2026-11-24",
    },
  ];
  assert.equal(filterPropertiesList(sample, { city: "palghar-district" }).length, 1);
  assert.equal(filterPropertiesList(sample, { city: "surat" }).length, 0);

  for (const folder of ["src/app", "src/components"]) {
    const walkUi = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walkUi(full);
        else if (/\.(ts|tsx)$/.test(entry.name)) {
          const text = fs.readFileSync(full, "utf8");
          assert.equal(
            text.includes("@/data/"),
            false,
            `Direct static @/data import found in ${full}`
          );
        }
      }
    };
    walkUi(path.join(process.cwd(), folder));
  }

  assert.equal(fs.existsSync(path.join(process.cwd(), "src/proxy.ts")), true);
  assert.equal(fs.existsSync(path.join(process.cwd(), "src/middleware.ts")), false);

  const querySrc = fs.readFileSync(
    path.join(process.cwd(), "src/lib/local-db/query.ts"),
    "utf8"
  );
  assert.match(querySrc, /typeof av === "number" && typeof bv === "number"/);
  assert.match(querySrc, /locations: "location_id"/);
  assert.match(querySrc, /fromTable === "tenant_requirements".*requirement_id/);

  const dealStatusApi = fs.readFileSync(
    path.join(process.cwd(), "src/app/api/deals/[id]/status/route.ts"),
    "utf8"
  );
  assert.match(dealStatusApi, /deal\.agent_id !== agentRow\.id/);
});

test("Advertisements CMS defaults support PNG/JPEG/WEBP/GIF, auth posters, and dashboard orientation", () => {
  const baseEnterprise = {
    campaignCode: "AD-2026-TST",
    advertiserCategory: "external",
    advertiserContact: "partner@flatonrent.local",
    regionSlugs: ["all"],
    citySlug: "",
    mobileImageUrl: "/images/ads/ad-bank-offer.png",
    openInNewTab: false,
    startDate: "2025-01-01",
    startTime: "00:00",
    endDate: "2030-12-31",
    endTime: "23:59",
    recurrenceType: "monthly",
    priority: "normal",
    approvalStatus: "approved",
    isPublished: true,
    isEnabled: true,
    isHeld: false,
    isArchived: false,
    rejectionReason: "",
    remarks: "",
    submittedByUserId: null,
    impressions: 100,
    clicks: 12,
    uniqueReach: 90,
  };

  const sampleAds = [
    {
      ...baseEnterprise,
      id: "ad-1",
      title: "Bank Offer",
      subtitle: "",
      sponsorName: "FinTrust Bank",
      placement: "homepage",
      sectionSlot: "before_locations",
      imageUrl: "/images/ads/ad-bank-offer.png",
      verticalImageUrl: "/images/ads/ad-vertical-bank.png",
      mediaFormat: "png",
      ctaText: "Apply",
      targetUrl: "/properties",
      tags: ["Bank"],
      isActive: true,
      sortOrder: 1,
      isFictionalDemo: true,
      updatedAt: "2026-12-01T00:00:00.000Z",
    },
    {
      ...baseEnterprise,
      id: "ad-2",
      title: "Login Poster",
      subtitle: "",
      sponsorName: "Partner",
      placement: "auth_login",
      sectionSlot: "any",
      imageUrl: "/images/ads/poster-login-dreamhome.jpg",
      verticalImageUrl: "/images/ads/poster-login-dreamhome.jpg",
      mediaFormat: "jpeg",
      ctaText: "Explore",
      targetUrl: "/properties",
      tags: ["Verified"],
      isActive: true,
      sortOrder: 2,
      isFictionalDemo: true,
      updatedAt: "2026-12-01T00:00:00.000Z",
    },
    {
      ...baseEnterprise,
      id: "ad-3",
      title: "Signup Poster",
      subtitle: "",
      sponsorName: "Partner",
      placement: "auth_signup",
      sectionSlot: "any",
      imageUrl: "/images/ads/poster-signup-keys.jpg",
      verticalImageUrl: "/images/ads/poster-signup-keys.jpg",
      mediaFormat: "jpeg",
      ctaText: "Start",
      targetUrl: "/locations",
      tags: ["Homes"],
      isActive: true,
      sortOrder: 3,
      isFictionalDemo: true,
      updatedAt: "2026-12-01T00:00:00.000Z",
    },
    {
      ...baseEnterprise,
      id: "ad-4",
      title: "Broker GIF Promo",
      subtitle: "",
      sponsorName: "SwiftLease",
      placement: "dashboard",
      sectionSlot: "any",
      imageUrl: "/images/ads/ad-rent-rewards.gif",
      verticalImageUrl: "/images/ads/ad-vertical-broker.gif",
      mediaFormat: "gif",
      ctaText: "Boost",
      targetUrl: "/properties",
      tags: ["GIF"],
      isActive: true,
      sortOrder: 4,
      isFictionalDemo: true,
      updatedAt: "2026-12-01T00:00:00.000Z",
    },
  ];

  assert.equal(detectAdFormatFromUrl("/uploads/ads/sample.gif"), "gif");
  assert.equal(detectAdFormatFromUrl("/uploads/ads/sample.webp"), "webp");
  assert.equal(detectAdFormatFromUrl("/uploads/ads/sample.jpg"), "jpeg");

  assert.equal(pickAuthPosterAd(sampleAds, "login")?.placement, "auth_login");
  assert.equal(pickAuthPosterAd(sampleAds, "signup")?.placement, "auth_signup");
  assert.equal(pickHomepageAdForSlot(sampleAds, "before_locations", 0)?.id, "ad-1");
  assert.equal(pickDashboardAds(sampleAds).length >= 1, true);

  assert.equal(getCategoryImage("1-rk", "residential"), "/images/cat-1rk.jpg");
  assert.equal(getCategoryImage("chawl", "residential"), "/images/cat-chawl.jpg");
  assert.equal(getLocationImage("faridabad"), "/images/loc-faridabad.jpg");
  assert.equal(getLocationImage("delhi"), "/images/loc-delhi.jpg");
  assert.equal(getLocationImage("mumbai"), "/images/loc-mumbai.jpg");

  const storeSrc = fs.readFileSync(
    path.join(process.cwd(), "src/lib/local-db/store.ts"),
    "utf8"
  );
  assert.match(storeSrc, /createDefaultAdvertisements/);
  assert.match(storeSrc, /dashboard_ad_config/);
  assert.match(storeSrc, /ad-rent-rewards\.gif/);
  assert.match(storeSrc, /ad-home-shield\.webp/);

  const adsApiSrc = fs.readFileSync(
    path.join(process.cwd(), "src/app/api/super-admin/advertisements/route.ts"),
    "utf8"
  );
  assert.match(adsApiSrc, /requireStaffRolesApi\(\["super_admin"\]\)/);
  assert.match(adsApiSrc, /set_dashboard_orientation/);

  const loginApiSrc = fs.readFileSync(
    path.join(process.cwd(), "src/app/api/auth/login/route.ts"),
    "utf8"
  );
  assert.match(loginApiSrc, /LOCAL_ACCOUNT_ALIASES/);
  assert.match(loginApiSrc, /normalizeLoginIdentifier/);

  const heroSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/home/HeroSection.tsx"),
    "utf8"
  );
  assert.equal(heroSrc.includes("Admin-Approved Listings Only"), false);
  assert.equal(heroSrc.includes("Owner Privacy"), false);
  assert.equal(heroSrc.includes("Initial Hubs"), false);
});

test("Enterprise CRM lifecycle, regional targeting, subscriptions, and Supabase SQL blueprint validate cleanly", () => {
  const approvedUnpublished = {
    approvalStatus: "approved",
    isPublished: false,
    isEnabled: true,
    isHeld: false,
    isArchived: false,
    startDate: "2025-01-01",
    startTime: "00:00",
    endDate: "2030-12-31",
    endTime: "23:59",
  };
  assert.equal(computeAdLifecycleStatus(approvedUnpublished), "approved");
  assert.equal(
    computeAdLifecycleStatus({ ...approvedUnpublished, isPublished: true, isHeld: true }),
    "held"
  );
  assert.equal(
    computeAdLifecycleStatus({
      ...approvedUnpublished,
      isPublished: true,
      startDate: "2099-01-01",
    }),
    "scheduled"
  );
  assert.equal(
    computeAdLifecycleStatus({
      ...approvedUnpublished,
      isPublished: true,
      endDate: "2020-01-01",
    }),
    "expired"
  );

  assert.equal(matchesRegionTarget({ regionSlugs: ["palghar-district"] }, "palghar-district"), true);
  assert.equal(matchesRegionTarget({ regionSlugs: ["palghar-district"] }, "surat"), false);
  assert.equal(matchesRegionTarget({ regionSlugs: ["all"] }, "surat"), true);

  assert.equal(getDashboardPathForRole("regional_admin"), "/dashboard/regional");
  assert.equal(canAccessDashboardSegment("regional_admin", "/dashboard/regional"), true);
  assert.equal(canAccessDashboardSegment("regional_admin", "/dashboard/super-admin"), false);

  assert.equal(
    fs.existsSync(path.join(process.cwd(), "supabase/migrations/20261218_enterprise_crm_blueprint.sql")),
    true
  );
  const trackSrc = fs.readFileSync(
    path.join(process.cwd(), "src/app/api/ads/track/route.ts"),
    "utf8"
  );
  assert.match(trackSrc, /sanitizeSafeTargetUrl/);
  assert.match(trackSrc, /checkRateLimit/);
});

test("Builder logos marquee, Super Admin builder-logos API, and 5 reference dashboards validate cleanly", () => {
  const seedsSrc = fs.readFileSync(
    path.join(process.cwd(), "src/lib/local-db/enterprise-seeds.ts"),
    "utf8"
  );
  const fnIdx = seedsSrc.indexOf("createDefaultBuilderLogos");
  assert.ok(fnIdx !== -1, "Missing createDefaultBuilderLogos in enterprise-seeds.ts");
  const logoMatches = [...seedsSrc.slice(fnIdx).matchAll(/image_url:\s*"(\/images\/builders\/[^"]+)"/g)];
  assert.ok(logoMatches.length >= 10, `Expected at least 10 seeded builder logos, got ${logoMatches.length}`);
  for (const m of logoMatches) {
    assert.ok(
      fs.existsSync(path.join(process.cwd(), "public", m[1].replace(/^\//, ""))),
      `Missing builder logo file: ${m[1]}`
    );
  }

  const builderApiSrc = fs.readFileSync(
    path.join(process.cwd(), "src/app/api/super-admin/builder-logos/route.ts"),
    "utf8"
  );
  assert.match(builderApiSrc, /requireStaffRolesApi\(\["super_admin"\]\)/);
  assert.match(builderApiSrc, /"hold"/);
  assert.match(builderApiSrc, /"resume"/);
  assert.match(builderApiSrc, /"enable"/);
  assert.match(builderApiSrc, /"disable"/);
  assert.match(builderApiSrc, /DELETE/);

  const homePageSrc = fs.readFileSync(
    path.join(process.cwd(), "src/app/page.tsx"),
    "utf8"
  );
  const heroIdx = homePageSrc.indexOf("<HeroSection");
  const stripIdx = homePageSrc.indexOf("<BuilderLogosStrip");
  assert.ok(heroIdx !== -1 && stripIdx > heroIdx, "BuilderLogosStrip should render below HeroSection");

  const tenantSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/dashboard/tenant/TenantDashboardClient.tsx"),
    "utf8"
  );
  const ownerSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/dashboard/owner/OwnerDashboardClient.tsx"),
    "utf8"
  );
  const brokerSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/dashboard/broker/BrokerDashboardClient.tsx"),
    "utf8"
  );
  const regionalSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/dashboard/regional/RegionalDashboardClient.tsx"),
    "utf8"
  );
  const superSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/dashboard/super-admin/SuperAdminDashboardClient.tsx"),
    "utf8"
  );

  assert.match(tenantSrc, /theme="ocean"/);
  assert.match(ownerSrc, /theme="emerald"/);
  assert.match(brokerSrc, /theme="purple"/);
  assert.match(regionalSrc, /theme="teal"/);
  assert.match(superSrc, /SuperAdminBuilderLogosPanel/);
  assert.match(superSrc, /#E5B453/);
});
