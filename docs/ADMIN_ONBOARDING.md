# Flat on Rent — Administrator Onboarding Instructions

## 1. Initial Super Admin Provisioning
1. Apply `supabase/migrations/0001` through `0004` in Supabase SQL Editor.
2. Add `SUPABASE_SERVICE_ROLE_KEY` to `.env.local` (server-only).
3. Run the secure provisioning script with strong unique credentials:
   ```bash
   DEMO_USER_PASSWORD="StrongTempDemoPassword!99" \
   SUPER_ADMIN_EMAIL="superadmin@yourcompany.com" \
   SUPER_ADMIN_PASSWORD="StrongUniqueSuperAdminPassword!99" \
   node --env-file=.env.local scripts/provision-demo-users.mjs
   ```
   *(For production, omit demo users or remove them before launch, and never reuse shared demo passwords.)*

---

## 2. Enable Administrator MFA
1. Sign in at `/login` with the Super Admin credentials.
2. Open **Super Admin Control Center (`/dashboard/super-admin`) → Security & Admin MFA**.
3. Click **Enroll TOTP Factor**, scan the QR code in Google Authenticator / Authy, and verify the 6-digit code.

---

## 3. Provision Staff Accounts
Inside `/dashboard/super-admin` → **Admins & Role Provisioning**:
- Create **Admin**, **Operations Admin**, and **Field Agent** accounts with unique 10+ character temporary passwords.
- Instruct all Admins to enroll TOTP MFA on first sign-in.

---

## 4. Daily Operations & Governance Workflow
1. **Listing Moderation (`/dashboard/admin` → Property Approvals):** Review `pending_review` listings; verify photos and ownership proof; click **Approve** (triggers automated waitlist notifications), **Request Changes**, **Hold**, or **Reject** with clear notes.
2. **Broker Approvals (`/dashboard/admin` → Broker Approvals):** Inspect RERA & agency KYC docs before changing status to `approved`.
3. **Locations & Categories CMS (`/dashboard/admin`):** Add, edit, disable, or reorder states, cities/districts, localities, and property categories dynamically.
4. **Enquiry & Deal Coordination (`/dashboard/operations`):** Verify incoming enquiries, assign Field Agents, track scheduled visits, and advance confirmed deals through the 14-stage pipeline.
5. **Brokerage & Cash Reconciliation (`/dashboard/admin` → Brokerage & Cash):** Configure independent Owner & Tenant brokerage entries, record/reconcile Cash collections, inspect printable receipts (`/dashboard/receipts/[id]`), and export periodic CSV/Excel reports.
