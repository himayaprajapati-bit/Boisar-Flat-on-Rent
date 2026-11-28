# Flat on Rent — Platform Architecture & Development Plan

**Tagline:** *Find Your Space. Rent with Confidence.*

## 1. System Architecture Overview

Flat on Rent is built as a modular, server-first Next.js (App Router) application backed by Supabase (PostgreSQL, Auth, Storage, Edge Functions, and Row Level Security), designed for deployment on Vercel.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        Client & Edge Layer (Vercel)                     │
│  - Next.js App Router (RSC + Client Interactive Components)             │
│  - Tailwind CSS Design System (Manrope + Inter, Royal Blue / Navy)      │
│  - Framer Motion Transitions, React Hook Form + Zod Validation          │
│  - Role-Scoped Route Middleware & Server Actions                        │
└───────────────────────────────┬─────────────────────────────────────────┘
                                │ HTTPS / RLS-Scoped JWT
┌───────────────────────────────▼─────────────────────────────────────────┐
│                   Server Authorization & Business Layer                  │
│  - Next.js Server Components & Route Handlers (/api/*)                  │
│  - Supabase Edge Functions (EXIF strip, Watermark, Ledger, Matching)    │
│  - Strict Privacy Masking (987XXXXX12), No Public Brokerage Leakage     │
│  - Immutable Financial Ledger & Receipt Engine                          │
└───────────────────────────────┬─────────────────────────────────────────┘
                                │
┌───────────────────────────────▼─────────────────────────────────────────┐
│                        Supabase Data & Storage Layer                    │
│  - PostgreSQL with UUID PKs, FKs, Soft Deletes, & Audit Triggers        │
│  - Supabase Row Level Security (RLS) on all sensitive tables            │
│  - Supabase Auth (Email/OTP, Password Reset, Google OAuth, Admin MFA)   │
│  - Storage Buckets: property-public (public watermarked) +              │
│    owner/tenant/broker-private, identity/ownership-documents,           │
│    agreements (private, signed expiring URLs)                           │
└─────────────────────────────────────────────────────────────────────────┘
```

### Core Architectural Principles
1. **Strict Separation of Public vs. Authorized Data:** Public listings never expose owner phones, emails, exact flat numbers/private addresses, identity/ownership documents, or brokerage charges/internal configurations. Phone numbers use `987XXXXX12` masking unless the authenticated user is explicitly authorized for that lead/deal.
2. **Server-Side Authorization & Least Privilege:** Seven roles (`owner`, `tenant`, `broker`, `field_agent`, `operations_admin`, `admin`, `super_admin`). Only `owner`, `tenant`, and `broker` can self-register publicly. Privileged roles are provisioned exclusively by authorized administrators.
3. **Immutable Financial Ledger:** Brokerage entries (independent owner/tenant rules), cash collections, and receipts are append-only/immutable; corrections use reversal or adjustment entries with mandatory reason codes.
4. **Database-Driven Taxonomies:** Hierarchical `locations` (State → City/District → Locality) and `property_categories` (Residential & Commercial) are managed dynamically without hardcoded business constraints.

---

## 2. Modular Folder Structure

```
src/
├── app/
│   ├── (public)/                  # Public marketplace routes (grouped or root)
│   ├── about/                     # About Us
│   ├── blogs/                     # Blog listing & /blogs/[slug]
│   ├── brokerage-free-offers/     # Zero-brokerage promotional offers
│   ├── categories/                # Category directory & /categories/[slug]
│   ├── contact/                   # Contact Us with validated inquiry form
│   ├── disclaimer/                # Legal Disclaimer
│   ├── forgot-password/           # Password reset request
│   ├── how-it-works/              # Step-by-step platform workflow
│   ├── locations/                 # Hierarchical locations & /locations/[slug]
│   ├── login/                     # Email/Password + Google OAuth login
│   ├── privacy-policy/            # Privacy Policy
│   ├── properties/                # All, /residential, /commercial, /[code]
│   ├── signup/                    # Role-restricted public signup (Owner/Tenant/Broker)
│   ├── terms-and-conditions/      # Terms & Conditions
│   ├── verify-email/              # Email OTP / verification status page
│   ├── globals.css                # Design tokens, typography, shadows, utilities
│   ├── layout.tsx                 # Root layout (Manrope/Inter, Navbar, Footer)
│   ├── page.tsx                   # Homepage (15 structured sections)
│   ├── robots.ts                  # SEO robots rules
│   └── sitemap.ts                 # Dynamic SEO sitemap
├── components/
│   ├── home/                      # Hero, SearchBar, CategorySelector, Testimonials, etc.
│   ├── layout/                    # Navbar, Footer, MobileDrawer, PageHeader
│   ├── property/                  # PropertyCard, PropertyGallery, PropertyFilters, EnquiryModal
│   ├── forms/                     # Auth forms, Contact form, Newsletter/Waitlist
│   └── ui/                        # Reusable Button, Badge, Card, Modal, Select, Input
├── data/                          # Phase 1 realistic fictional demo data & taxonomies
│   ├── locations.ts               # 6 initial regions + all localities
│   ├── categories.ts              # 12 Residential + 8 Commercial categories
│   ├── properties.ts              # Fictional properties (FOR-PAL-001, etc.)
│   └── blogs.ts                   # 5 initial real-estate guides
├── lib/                           # Utilities (formatting, phone masking, filtering)
└── types/                         # Shared TypeScript interfaces for domain models
docs/
└── ARCHITECTURE.md                # Architecture, folder tree, DB plan & phases
```

*(Phases 2–9 will add `src/lib/supabase/`, `src/app/dashboard/{owner,tenant,broker,agent,operations,admin,super-admin}/`, `supabase/migrations/`, `supabase/functions/`, and `tests/`.)*

---

## 3. Database Relationship Plan (34 Core Tables)

All tables use `UUID` primary keys (`gen_random_uuid()`), `created_at` / `updated_at` timestamps, `created_by` / `updated_by` audit columns where appropriate, `deleted_at` for soft deletion, and strict RLS policies.

1. **Identity & Role Layer**
   - `profiles` (1:1 with `auth.users`) — full_name, email, phone, avatar_url, status
   - `user_roles` (M:1 `profiles`) — role enum (`owner`, `tenant`, `broker`, `field_agent`, `operations_admin`, `admin`, `super_admin`), granted_by
   - `owner_profiles`, `tenant_profiles`, `broker_profiles`, `agent_profiles` (1:1 `profiles`) — role-specific onboarding, KYC doc refs, service areas, approval status
2. **Taxonomy Layer**
   - `locations` (self-referencing `parent_id`: `state` → `city` → `locality`, `sort_order`, `is_active`)
   - `property_categories` (`property_type`: residential/commercial, `slug`, `sort_order`, `is_active`)
   - `amenities` (master list of configurable amenities)
3. **Property & Media Layer**
   - `properties` (M:1 `owner_profiles` / `broker_profiles`, `locations`, `property_categories`; `property_code` e.g. `FOR-PAL-001`; `status`: `pending_review`, `approved`, `rejected`, `changes_requested`, `on_hold`, `suspended`, `archived`; specs, dimensions, rent, deposit)
   - `property_images` (M:1 `properties`; bucket path, watermarked flag, EXIF-stripped flag, display order)
   - `property_documents` (M:1 `properties`; private bucket path, document type)
   - `property_amenities` (M:N `properties` ↔ `amenities`)
   - `property_status_history` (M:1 `properties`; immutable review/status audit trail)
4. **Tenant Requirements & Matching Layer**
   - `tenant_requirements` (M:1 `tenant_profiles`; budget, category, specs, waitlist opt-in)
   - `tenant_requirement_locations` (M:N `tenant_requirements` ↔ `locations`)
   - `property_matches` (M:1 `tenant_requirements`, `properties`; weighted score, match breakdown)
   - `saved_properties` (M:N `tenant_profiles` ↔ `properties`)
5. **Enquiries, Visits & Deals Workflow Layer**
   - `enquiries` (`enquiry_code`, M:1 `properties`, `tenant_profiles`; status progression)
   - `agent_assignments` (M:1 `enquiries`, `agent_profiles`; assigned_by)
   - `appointments` (M:1 `enquiries`, `agent_profiles`; scheduled_at, visit feedback)
   - `agent_task_updates` (M:1 `agent_assignments`; contact status, notes)
   - `deals` (`deal_code`, 1:1 `enquiries`, M:1 `properties`, `owner_profiles`, `tenant_profiles`, `agent_profiles`; 14-stage workflow status)
   - `deal_terms` (1:1 `deals`; agreed rent, deposit, duration, move-in date)
   - `deal_status_history` (M:1 `deals`; immutable status transition audit log)
   - `agreements` (M:1 `deals`; private document refs, execution status)
6. **Brokerage, Cash Collection & Immutable Ledger Layer**
   - `brokerage_rules` (default & custom percentage/fixed/waiver rules per party)
   - `offers` (promotional brokerage-free or discounted rules by location/category/party)
   - `brokerage_entries` (M:1 `deals`; separate `owner` and `tenant` rows, original fee, discount/waiver, reason, final payable)
   - `cash_collections` (M:1 `brokerage_entries`; collected_by, amount, collection_date)
   - `receipts` (1:1 `cash_collections`; unique receipt number)
   - `financial_ledger` (immutable append-only debit/credit/reversal/adjustment journal)
7. **Trust, Content, Operations & Governance Layer**
   - `reviews` (verified deal-linked feedback)
   - `complaints` (operational support & escalation tickets)
   - `notifications` (in-app + provider-configurable email/SMS logs)
   - `blog_posts` (SEO metadata, featured image, draft/published state)
   - `system_settings` (platform config, brokerage defaults, provider toggles)
   - `audit_logs` (immutable security & administrative action log)

---

## 4. Phased Delivery Roadmap

- **Phase 1 (Current):** Project initialization, design system, navigation, homepage, location/category taxonomies, property cards, search interface, and all 19 public pages with realistic fictional demo data.
- **Phase 2:** Supabase PostgreSQL schema migration SQL, RLS policies, private/public storage buckets, Email/OTP & Google OAuth authentication, and role-based route protection.
- **Phase 3:** Multi-step Owner, Tenant, and Broker registration & dedicated dashboards.
- **Phase 4:** 8-step Property Submission Wizard, EXIF stripping & watermarking, Admin approval workflow, Location & Category CMS.
- **Phase 5:** Weighted property matching engine, waitlist notifications, Enquiries, Site Visit scheduling, Agent assignment, and 14-stage Deal workflow.
- **Phase 6:** Configurable Owner/Tenant brokerage engine, promotional offers, cash collection tracking, immutable ledger, and printable cash receipts.
- **Phase 7:** Field Agent, Operations Admin, Admin, and Super Admin dashboards with MFA & audit controls.
- **Phase 8:** Multi-period analytics reports (CSV/Excel/PDF), Blog CMS, provider-configurable notifications, and SEO optimization.
- **Phase 9:** Automated security/RLS/workflow test suite, accessibility & responsiveness audit, performance tuning, and Vercel deployment guide.
