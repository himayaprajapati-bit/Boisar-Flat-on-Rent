# Phase 2 Setup Guide — Supabase Database, Auth & RLS

## 1. Environment Configuration (`.env.local`)
`.env.local` has been initialized for project `ofkqegrnqatzxzgfznsd`:
- `NEXT_PUBLIC_SUPABASE_URL=https://ofkqegrnqatzxzgfznsd.supabase.co`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_ZcyCV_K5C-0UheKjrDr4mQ_lOJlEvQh`

**Required Server-Only Key:**
Copy your **`service_role` secret key** from **Supabase Dashboard → Project Settings → API** and paste it into `SUPABASE_SERVICE_ROLE_KEY=` inside `.env.local` (never expose it in client code or commit it to git).

---

## 2. Apply Database Migrations & Policies
Open **Supabase Dashboard → SQL Editor** and execute these four files in exact order:
1. `supabase/migrations/0001_initial_schema.sql` — Creates all 38 normalized tables, ENUMs, constraints, phone masking function, immutable ledger/receipt/audit triggers, safe auth signup trigger, and `public_properties_view`.
2. `supabase/migrations/0002_rls_policies.sql` — Enables Row Level Security on every sensitive table and applies least-privilege policies for all 7 roles.
3. `supabase/migrations/0003_storage_buckets_and_policies.sql` — Creates the 8 storage buckets (`property-public` public; `owner-private`, `tenant-private`, `broker-private`, `identity-documents`, `ownership-documents`, `agreements`, `profile-images` private) and object policies.
4. `supabase/migrations/0004_seed_taxonomies_and_demo.sql` — Seeds states/cities/localities, 20 categories, 14 amenities, 5 initial blog posts, default settings/brokerage rules, and clearly labeled fictional demo properties (`FOR-PAL-001`, `FOR-PAL-002`, `FOR-MUM-001`, `FOR-FBD-001`, `FOR-GOA-001`, `FOR-SUR-001`).

---

## 3. Configure Supabase Authentication Providers
In **Supabase Dashboard → Authentication**:
1. **URL Configuration:**
   - Site URL: `http://localhost:3000` (and your Vercel domain in production)
   - Redirect URLs: `http://localhost:3000/auth/callback`
2. **Email Provider:**
   - Enable Email confirmations / Email OTP so `/verify-email` validates 6-digit codes and confirmation links cleanly.
3. **Google OAuth (Separate Provider):**
   - Enable Google under **Authentication → Providers → Google**, paste your Google Cloud OAuth Client ID & Client Secret, and add Supabase's callback URL to Google Cloud Console.
4. **Admin MFA:**
   - Enable TOTP MFA under **Authentication → Multi-Factor** for administrator accounts.

---

## 4. Provision Optional Demo Accounts & Super Admin
Once migrations are applied and `SUPABASE_SERVICE_ROLE_KEY` is in `.env.local`, run:
```bash
DEMO_USER_PASSWORD="ReplaceWithStrongTempPassword!" \
SUPER_ADMIN_EMAIL="superadmin@flatonrent.demo" \
SUPER_ADMIN_PASSWORD="ReplaceWithSuperAdminPassword!" \
node --env-file=.env.local scripts/provision-demo-users.mjs
```
Never seed `auth.users` via raw SQL and never deploy shared demo passwords to production.
