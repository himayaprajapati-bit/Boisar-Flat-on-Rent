# Flat on Rent — Security Audit Checklist

- [x] **No Service-Role Key in Frontend:** `SUPABASE_SERVICE_ROLE_KEY` is never prefixed with `NEXT_PUBLIC_` and `createAdminClient()` throws immediately if invoked in browser code (`typeof window !== "undefined"`).
- [x] **Row Level Security (RLS) Everywhere:** `0002_rls_policies.sql` enables RLS on all 38 tables with least-privilege policies for all 7 roles.
- [x] **Public Role Privilege Boundary:** Public `/signup` UI, `/api/onboarding/*`, and DB trigger `handle_new_auth_user()` restrict self-registration strictly to `owner`, `tenant`, `broker`. Privileged roles require Super Admin provisioning.
- [x] **Broker Data Isolation:** Approved brokers can read only their own submitted listings and authorized enquiries; blocked from owner/tenant databases, brokerage rules, global deals, and bulk exports.
- [x] **Private Storage & Signed URLs:** Identity documents, ownership proofs, broker KYC, and agreements live in private buckets (`public = false`) accessed via 5-minute signed URLs verified server-side in `/api/storage/signed-url`.
- [x] **EXIF Metadata Stripping & Watermarking:** Uploaded listing photos pass through `sharp` (`processPropertyImage`) to strip EXIF/GPS metadata and apply the `FLAT ON RENT` watermark before saving to `property-public`.
- [x] **Public Privacy & Brokerage Protection:** Public pages use `987XXXXX12` phone masking, withhold exact flat/unit numbers and private addresses, and never expose standard brokerage charges or internal configurations.
- [x] **Immutable Financial & Audit Records:** PostgreSQL triggers (`prevent_immutable_mutation`) block `UPDATE`/`DELETE` on `financial_ledger`, `receipts`, and `audit_logs`; financial corrections use explicit `reversal`/`adjustment`/`refund` entries with mandatory reasons.
- [x] **Rate Limiting & Security Headers:** `checkRateLimit()` throttles mutating enquiry requests; `next.config.ts` sets `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy`.
- [x] **Admin MFA Support:** Super Admin Control Center provides live TOTP MFA enrollment & verification via Supabase Auth MFA.
- [ ] **Pre-Launch Production Gates:** Enable TOTP MFA enforcement for all administrator accounts, configure Cloudflare Turnstile keys, and complete legal/accounting review of state rental, RERA, stamp duty, GST/TDS, and DPDP Act compliance.
