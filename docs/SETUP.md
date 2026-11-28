# Flat on Rent — Complete Local & Supabase Setup Guide

## 1. Prerequisites
- Node.js 20+ (tested on Node v24.19.0) & npm 10+
- A Supabase project (configured for `ofkqegrnqatzxzgfznsd`)
- Optional: Supabase CLI (`supabase`) for deploying Edge Functions

---

## 2. Install Dependencies & Configure Environment
1. Install packages:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` (already initialized for `ofkqegrnqatzxzgfznsd`) and add your server-only **`SUPABASE_SERVICE_ROLE_KEY`** from **Supabase Dashboard → Project Settings → API**:
   ```env
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   NEXT_PUBLIC_SITE_NAME="Flat on Rent"
   NEXT_PUBLIC_SUPABASE_URL=https://ofkqegrnqatzxzgfznsd.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_ZcyCV_K5C-0UheKjrDr4mQ_lOJlEvQh
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
   ```
   > **Never** expose `SUPABASE_SERVICE_ROLE_KEY` in client components or commit `.env.local` to git.

---

## 3. Execute Database Migrations & Seed Data
In **Supabase Dashboard → SQL Editor**, run these four scripts in exact order:
1. `supabase/migrations/0001_initial_schema.sql` — 38 normalized tables, ENUMs, constraints, phone masking (`mask_phone`), immutable financial/audit triggers, safe signup trigger, and `public_properties_view`.
2. `supabase/migrations/0002_rls_policies.sql` — Row Level Security policies for all 7 roles (`owner`, `tenant`, `broker`, `field_agent`, `operations_admin`, `admin`, `super_admin`) and public views.
3. `supabase/migrations/0003_storage_buckets_and_policies.sql` — Creates 8 storage buckets (`property-public` public; 7 private role/KYC/agreement buckets).
4. `supabase/migrations/0004_seed_taxonomies_and_demo.sql` — Seeds all 6 Indian hubs & localities, 20 property categories, 14 amenities, 5 blog posts, default `system_settings` & `brokerage_rules`, and fictional demo properties (`FOR-PAL-001` through `FOR-SUR-001`).

---

## 4. Configure Authentication Providers
In **Supabase Dashboard → Authentication**:
- **Site URL:** `http://localhost:3000`
- **Redirect URLs:** `http://localhost:3000/auth/callback`
- **Email Provider:** Enabled (`confirm email` / OTP)
- **Google OAuth:** Enable under **Providers → Google** with your Google Cloud OAuth Client ID & Secret
- **Admin MFA:** Enable TOTP MFA under **Authentication → Multi-Factor**

---

## 5. Deploy Supabase Edge Functions (Optional)
```bash
supabase link --project-ref ofkqegrnqatzxzgfznsd
supabase functions deploy waitlist-matcher
supabase functions deploy cash-reconcile-report
```

---

## 6. Run Locally & Run Automated Tests
```bash
npm run test     # Automated security, matching, brokerage & workflow tests
npm run lint     # ESLint checks
npm run build    # Production Next.js build
npm run start    # Start production server on http://localhost:3000
```
