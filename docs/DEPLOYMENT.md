# Flat on Rent — Vercel Deployment Documentation

## 1. Pre-Deployment Checklist
- All 4 SQL migrations (`0001`–`0004`) applied on your production Supabase project.
- Production **Super Admin** account created via secure admin API (`scripts/provision-demo-users.mjs` or Supabase Dashboard) with **TOTP MFA enabled**.
- Never deploy shared demo passwords (`DEMO_USER_PASSWORD`) or test demo users to a live production environment unless explicitly isolated.
- Legal templates (`/privacy-policy`, `/terms-and-conditions`, `/disclaimer`, rental agreements, stamp duty, RERA, and tax handling) reviewed by qualified legal and accounting counsel.

---

## 2. Vercel Project Setup
1. Import the repository into **Vercel** (`vercel.json` is preconfigured for Next.js).
2. Configure **Environment Variables** in Vercel Project Settings (Production & Preview):
   - `NEXT_PUBLIC_APP_URL` → `https://your-production-domain.com`
   - `NEXT_PUBLIC_SITE_NAME` → `"Flat on Rent"`
   - `NEXT_PUBLIC_SUPABASE_URL` → `https://ofkqegrnqatzxzgfznsd.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` → Publishable/Anon key
   - `SUPABASE_SERVICE_ROLE_KEY` → Server-only secret key (Encrypted, Production/Preview only)
   - Optional notification & bot protection keys:
     - `EMAIL_PROVIDER`, `EMAIL_API_KEY`
     - `SMS_PROVIDER`, `SMS_API_KEY`
     - `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`
3. Deploy via `vercel --prod` or push to your connected Git branch.

---

## 3. Post-Deployment Supabase Configuration
1. Update **Supabase Dashboard → Authentication → URL Configuration**:
   - **Site URL:** `https://your-production-domain.com`
   - **Redirect URLs:** `https://your-production-domain.com/auth/callback`
2. Verify HTTP Security Headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`) via `curl -I https://your-production-domain.com`.
3. Verify `/sitemap.xml` and `/robots.txt` return valid production URLs.
