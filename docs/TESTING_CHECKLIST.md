# Flat on Rent — Testing Checklist

## A. Automated Test Suite (`npm test`)
Run `npm test` (`tests/auth-and-privacy.test.mjs`) to verify:
1. **Authentication & Public Role Restriction:** Public signup restricts roles strictly to `owner`, `tenant`, `broker`; privileged roles sanitize to `tenant`.
2. **Role Permissions & Route Guards:** All 7 roles map to isolated `/dashboard/*` prefixes; cross-role access is blocked (`canAccessDashboardSegment`).
3. **Privacy Masking:** `maskPhoneNumber` outputs `987XXXXX12` format; `public_properties_view` omits private addresses and internal brokerage config.
4. **EXIF Stripping & Watermarking:** `sharp`-based `processPropertyImage()` removes synthetic EXIF/GPS metadata and applies the `FLAT ON RENT` watermark.
5. **Property Moderation & Approval:** Unapproved listings (`pending_review`, `on_hold`, `rejected`) never appear on public pages or search results.
6. **Weighted Matching Honesty:** `findGenuineMatches()` excludes unapproved/incompatible listings and never fabricates matches to fill quotas.
7. **14-Stage Deal Workflow:** Valid transitions across all 14 statuses; terminal states locked; `field_agent` restricted to permitted field stages.
8. **Brokerage Calculations:** Standard 1-month rent, 10%/50% discounts, 100% waivers, custom percentages/fixed amounts, and collection status derivation.
9. **Immutable Ledger & Cash Reconciliation:** Cash-only collections, overpayment prevention, immutable `financial_ledger` & `receipts` triggers, and required reasons for waivers/adjustments.
10. **Reports, Notifications & Unauthorized Access:** 7 reporting periods, CSV escaping, admin-only export/Blog CMS APIs, and honest `provider_not_configured` status when Email/SMS keys are absent.

---

## B. End-to-End Manual QA Checklist (Post-Migration)
- [ ] **Public Discovery:** Homepage renders all 15 sections; State → City → Locality cascading filter works; Reset Filters clears URL params; `FOR-MUM-001` (`pending_review`) and `FOR-GOA-001` (`on_hold`) return 404 publicly.
- [ ] **Signup & Verification:** Owner/Tenant/Broker signup sends Email OTP (`/verify-email`); attempting privileged role injection fails; Google OAuth redirects via `/auth/callback`.
- [ ] **Owner Flow:** Complete 3-step Owner KYC uploading ID & ownership docs to private buckets (`signed-url` preview works, public direct URL fails); submit 8-step property wizard → status `pending_review`.
- [ ] **Broker Gate:** Newly signed-up Broker lands on `/dashboard/pending-approval`, submits agency KYC, and remains blocked from `/dashboard/broker` until Admin marks `approved`.
- [ ] **Admin Moderation & CMS:** Admin approves listing (`FOR-...`), triggering waitlist notification; adds/disables/reorders a Locality & Category.
- [ ] **Enquiry → Visit → Deal:** Tenant submits interest (`ENQ-...`), Operations verifies & assigns Field Agent, Agent schedules & completes visit with feedback, Operations initiates Deal (`DEAL-...`) and advances through `Negotiation` → `Confirmed` → `Agreement Pending` → `Handover Pending` → `Closed`.
- [ ] **Brokerage & Cash Receipt:** Admin generates separate Owner & Tenant brokerage entries, Field Agent/Admin records Cash payment, printable receipt (`/dashboard/receipts/[id]`) opens, Admin reconciles cash, and exports Monthly CSV/Excel report.
