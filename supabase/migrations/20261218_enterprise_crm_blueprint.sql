-- ============================================================================
-- Flat on Rent — Enterprise Rental Property CRM & Advertisement Management
-- Target: Supabase PostgreSQL 15+ with Row Level Security & pg_cron Scheduling
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Core Profiles & Role Authorization
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  mobile TEXT,
  preferred_contact_method TEXT DEFAULT 'phone',
  avatar_path TEXT,
  region_slug TEXT,
  email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  mobile_verified BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  is_locked BOOLEAN NOT NULL DEFAULT FALSE,
  session_epoch INTEGER NOT NULL DEFAULT 1,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (
    role IN ('tenant', 'owner', 'broker', 'field_agent', 'operations_admin', 'regional_admin', 'admin', 'super_admin')
  ),
  is_primary BOOLEAN NOT NULL DEFAULT TRUE,
  granted_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Regions & Regional Admin Delegation
CREATE TABLE IF NOT EXISTS public.regions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  level TEXT NOT NULL CHECK (level IN ('state', 'city', 'locality')),
  parent_id UUID REFERENCES public.regions(id) ON DELETE CASCADE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.regional_admin_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  region_slugs TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  user_limit INTEGER NOT NULL DEFAULT 500,
  can_approve_ads BOOLEAN NOT NULL DEFAULT FALSE,
  can_approve_listings BOOLEAN NOT NULL DEFAULT TRUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  assigned_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Properties, Media & Verification Documents
CREATE TABLE IF NOT EXISTS public.properties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_code TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  segment TEXT NOT NULL CHECK (segment IN ('residential', 'commercial')),
  category_slug TEXT NOT NULL,
  region_slug TEXT NOT NULL,
  display_locality TEXT NOT NULL,
  monthly_rent NUMERIC(12,2) NOT NULL,
  security_deposit NUMERIC(12,2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending',
  submitted_by_user_id UUID REFERENCES public.profiles(id),
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.property_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.property_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  verified_by UUID REFERENCES public.profiles(id),
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Enquiries, CRM Leads & Agent Assignments
CREATE TABLE IF NOT EXISTS public.enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_code TEXT NOT NULL UNIQUE,
  property_id UUID REFERENCES public.properties(id),
  inquirer_user_id UUID REFERENCES public.profiles(id),
  inquirer_name TEXT NOT NULL,
  inquirer_mobile TEXT NOT NULL,
  region_slug TEXT,
  status TEXT NOT NULL DEFAULT 'new',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.crm_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_code TEXT NOT NULL UNIQUE,
  enquiry_id UUID REFERENCES public.enquiries(id),
  lead_name TEXT NOT NULL,
  email TEXT,
  mobile_masked TEXT,
  region_slug TEXT NOT NULL,
  property_title TEXT,
  stage TEXT NOT NULL DEFAULT 'New Enquiry',
  assigned_agent_user_id UUID REFERENCES public.profiles(id),
  follow_up_at TIMESTAMPTZ,
  lost_reason TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.lead_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID NOT NULL REFERENCES public.crm_leads(id) ON DELETE CASCADE,
  agent_user_id UUID NOT NULL REFERENCES public.profiles(id),
  assigned_by UUID REFERENCES public.profiles(id),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Advertisement Management Centre, Regional Targeting, Schedules & Analytics
CREATE TABLE IF NOT EXISTS public.advertisements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_code TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  subtitle TEXT,
  advertiser_name TEXT NOT NULL,
  advertiser_category TEXT NOT NULL CHECK (advertiser_category IN ('agent', 'broker', 'external')),
  advertiser_contact TEXT,
  placement TEXT NOT NULL CHECK (placement IN ('homepage', 'dashboard', 'both', 'auth_login', 'auth_signup', 'all')),
  section_slot TEXT NOT NULL DEFAULT 'any',
  target_url TEXT NOT NULL,
  open_in_new_tab BOOLEAN NOT NULL DEFAULT TRUE,
  cta_text TEXT NOT NULL DEFAULT 'Learn More',
  priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('normal', 'high', 'premium')),
  approval_status TEXT NOT NULL DEFAULT 'pending' CHECK (approval_status IN ('pending', 'approved', 'rejected')),
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  is_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  is_held BOOLEAN NOT NULL DEFAULT FALSE,
  is_archived BOOLEAN NOT NULL DEFAULT FALSE,
  rejection_reason TEXT,
  remarks TEXT,
  submitted_by_user_id UUID REFERENCES public.profiles(id),
  impressions INTEGER NOT NULL DEFAULT 0,
  clicks INTEGER NOT NULL DEFAULT 0,
  unique_reach INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.advertisement_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  advertisement_id UUID NOT NULL REFERENCES public.advertisements(id) ON DELETE CASCADE,
  device_target TEXT NOT NULL CHECK (device_target IN ('desktop', 'tablet', 'mobile', 'vertical', 'square')),
  image_url TEXT NOT NULL,
  media_format TEXT NOT NULL CHECK (media_format IN ('png', 'jpeg', 'webp', 'gif')),
  file_size_bytes INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.advertisement_regions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  advertisement_id UUID NOT NULL REFERENCES public.advertisements(id) ON DELETE CASCADE,
  region_slug TEXT NOT NULL,
  city_slug TEXT,
  override_global BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS public.advertisement_placements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  advertisement_id UUID NOT NULL REFERENCES public.advertisements(id) ON DELETE CASCADE,
  surface TEXT NOT NULL CHECK (surface IN ('homepage', 'tenant_dashboard', 'owner_dashboard', 'broker_dashboard', 'regional_dashboard', 'auth_login', 'auth_signup')),
  section_slot TEXT DEFAULT 'any'
);

CREATE TABLE IF NOT EXISTS public.advertisement_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  advertisement_id UUID NOT NULL REFERENCES public.advertisements(id) ON DELETE CASCADE,
  timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  start_time TIME NOT NULL DEFAULT '00:00:00',
  end_date DATE,
  end_time TIME DEFAULT '23:59:59',
  recurrence_type TEXT NOT NULL DEFAULT 'one_time' CHECK (
    recurrence_type IN ('one_time', 'fortnightly', 'monthly', 'quarterly', 'half_yearly', 'yearly', 'custom')
  )
);

CREATE TABLE IF NOT EXISTS public.advertisement_approvals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  advertisement_id UUID NOT NULL REFERENCES public.advertisements(id) ON DELETE CASCADE,
  actor_user_id UUID REFERENCES public.profiles(id),
  action TEXT NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.advertisement_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  advertisement_id UUID NOT NULL REFERENCES public.advertisements(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL CHECK (event_type IN ('impression', 'click')),
  region_slug TEXT,
  placement TEXT,
  device_type TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Agent / Broker Subscriptions & Revenue
CREATE TABLE IF NOT EXISTS public.subscription_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  billing_label TEXT NOT NULL,
  duration_months INTEGER NOT NULL,
  price_inr NUMERIC(12,2) NOT NULL,
  gst_percentage NUMERIC(5,2) NOT NULL DEFAULT 18.00,
  max_active_listings INTEGER NOT NULL,
  max_monthly_ads INTEGER NOT NULL DEFAULT 0,
  max_team_members INTEGER NOT NULL DEFAULT 1,
  featured_eligible BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.subscription_features (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID NOT NULL REFERENCES public.subscription_plans(id) ON DELETE CASCADE,
  feature_label TEXT NOT NULL,
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS public.subscription_entitlements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID NOT NULL REFERENCES public.subscription_plans(id) ON DELETE CASCADE,
  entitlement_key TEXT NOT NULL,
  limit_value INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS public.user_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  plan_id UUID NOT NULL REFERENCES public.subscription_plans(id),
  status TEXT NOT NULL CHECK (status IN ('active', 'trial', 'complimentary', 'expired', 'suspended')),
  start_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  end_date TIMESTAMPTZ NOT NULL,
  grace_period_days INTEGER NOT NULL DEFAULT 7,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.subscription_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_subscription_id UUID NOT NULL REFERENCES public.user_subscriptions(id) ON DELETE CASCADE,
  invoice_number TEXT NOT NULL UNIQUE,
  amount_inr NUMERIC(12,2) NOT NULL,
  gst_amount_inr NUMERIC(12,2) NOT NULL DEFAULT 0,
  discount_inr NUMERIC(12,2) NOT NULL DEFAULT 0,
  payment_mode TEXT NOT NULL CHECK (payment_mode IN ('online', 'offline_manual', 'complimentary')),
  verified_by UUID REFERENCES public.profiles(id),
  paid_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Private Brokerage, Permissions, Notifications, Security & Settings
CREATE TABLE IF NOT EXISTS public.brokerage_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  deal_code TEXT NOT NULL,
  party_type TEXT NOT NULL CHECK (party_type IN ('owner', 'tenant')),
  original_amount NUMERIC(12,2) NOT NULL,
  discount_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  waiver_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  final_payable_amount NUMERIC(12,2) NOT NULL,
  amount_received NUMERIC(12,2) NOT NULL DEFAULT 0,
  collection_method TEXT NOT NULL DEFAULT 'cash',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.role_permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role TEXT NOT NULL,
  module TEXT NOT NULL,
  actions JSONB NOT NULL DEFAULT '{}'::JSONB,
  UNIQUE(role, module)
);

CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id),
  target_audience TEXT DEFAULT 'all',
  channel TEXT DEFAULT 'in_app',
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  delivery_status TEXT NOT NULL DEFAULT 'delivered',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.support_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_code TEXT NOT NULL UNIQUE,
  user_id UUID REFERENCES public.profiles(id),
  subject TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id UUID REFERENCES public.profiles(id),
  actor_role TEXT,
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.system_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL DEFAULT '{}'::JSONB,
  description TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security across all sensitive tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.regional_admin_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.advertisements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscription_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brokerage_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Example Policy: Approved, published, enabled & in-schedule ads readable publicly
DROP POLICY IF EXISTS "Public read live ads" ON public.advertisements;
CREATE POLICY "Public read live ads" ON public.advertisements
  FOR SELECT TO anon, authenticated
  USING (
    approval_status = 'approved'
    AND is_published = TRUE
    AND is_enabled = TRUE
    AND is_held = FALSE
    AND is_archived = FALSE
  );

-- Example Policy: Private Brokerage strictly restricted to Super Admin / Admin roles
DROP POLICY IF EXISTS "Finance admins only brokerage" ON public.brokerage_records;
CREATE POLICY "Finance admins only brokerage" ON public.brokerage_records
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = (SELECT auth.uid())
        AND ur.role IN ('admin', 'super_admin')
    )
  );
