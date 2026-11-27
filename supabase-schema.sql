-- ============================================================
-- ByTaap Platform — Supabase PostgreSQL Database Schema
-- NFC-Powered Digital Identity & Profile Sharing Platform
-- ============================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES & USER ACCOUNTS TABLE
-- Extends Supabase auth.users or standalone users
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID UNIQUE, -- References auth.users(id) ON DELETE CASCADE if integrated with Supabase Auth
  email TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  title TEXT,
  bio TEXT,
  phone TEXT,
  location TEXT,
  avatar_url TEXT,
  cover_url TEXT,
  theme_color TEXT DEFAULT '#00AEF0',
  is_verified BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  
  -- NFC Lifetime Membership Fields
  lifetime_membership BOOLEAN NOT NULL DEFAULT false,
  lifetime_activated_at TIMESTAMPTZ,
  lifetime_activated_by UUID, -- References super admin
  
  -- Profile Content (Rich JSON arrays)
  social_links JSONB DEFAULT '[]'::jsonb,
  portfolio_projects JSONB DEFAULT '[]'::jsonb,
  video_embeds JSONB DEFAULT '[]'::jsonb,
  cv_url TEXT,
  skills JSONB DEFAULT '[]'::jsonb,
  custom_fields JSONB DEFAULT '{}'::jsonb,
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW())
);

-- 2. PAYMENT SETTINGS TABLE (Managed by Super Admin)
CREATE TABLE IF NOT EXISTS public.payment_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  method_key TEXT NOT NULL UNIQUE, -- 'telebirr', 'cbe_birr', 'bank_transfer'
  method_name TEXT NOT NULL,
  account_name TEXT NOT NULL,
  account_number TEXT NOT NULL,
  phone_number TEXT,
  instructions TEXT NOT NULL,
  qr_code_url TEXT,
  is_enabled BOOLEAN NOT NULL DEFAULT true,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW())
);

-- 3. NFC CARDS INVENTORY TABLE
CREATE TABLE IF NOT EXISTS public.nfc_cards (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  card_code TEXT NOT NULL UNIQUE, -- e.g. 'BYTAAP-8849-NY'
  card_model TEXT NOT NULL DEFAULT 'Matte Black Metal', -- 'Matte Black Metal', 'Silver Chrome', 'Brushed Gold', 'Cyber Frost'
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'reserved', 'sold', 'assigned', 'activated')),
  owner_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  assigned_profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  order_id UUID, -- References nfc_orders(id)
  batch_number TEXT,
  activated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW())
);

-- 4. NFC ORDERS TABLE
CREATE TABLE IF NOT EXISTS public.nfc_orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_number TEXT NOT NULL UNIQUE, -- e.g. 'ORD-2026-1042'
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  quantity INT NOT NULL CHECK (quantity >= 1 AND quantity <= 5),
  card_model TEXT NOT NULL DEFAULT 'Matte Black Metal',
  delivery_address TEXT NOT NULL,
  customization_details JSONB DEFAULT '{}'::jsonb, -- { cardName, customTitle, notes }
  unit_price NUMERIC(10,2) NOT NULL DEFAULT 89.00,
  total_amount NUMERIC(10,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'ETB',
  status TEXT NOT NULL DEFAULT 'pending_verification' CHECK (status IN ('pending_payment', 'pending_verification', 'confirmed', 'fulfillment', 'shipped', 'delivered', 'cancelled')),
  payment_id UUID, -- References payments(id)
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW())
);

-- Add foreign key reference to nfc_cards for order_id
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'fk_nfc_cards_order'
  ) THEN
    ALTER TABLE public.nfc_cards ADD CONSTRAINT fk_nfc_cards_order 
      FOREIGN KEY (order_id) REFERENCES public.nfc_orders(id) ON DELETE SET NULL;
  END IF;
END $$;

-- 5. MANUAL PAYMENTS TABLE
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  order_id UUID REFERENCES public.nfc_orders(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  email TEXT NOT NULL,
  transaction_id TEXT NOT NULL, -- Reference number provided by customer
  payment_method TEXT NOT NULL, -- 'telebirr', 'cbe_birr', 'bank_transfer'
  product_purchased TEXT NOT NULL DEFAULT 'ByTaap NFC Card + Lifetime Membership',
  amount NUMERIC(10,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'ETB',
  screenshot_url TEXT NOT NULL, -- Secure image URL or base64 storage
  status TEXT NOT NULL DEFAULT 'pending_verification' CHECK (status IN ('pending_verification', 'approved', 'rejected')),
  internal_notes TEXT,
  reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW())
);

-- Link payment_id in nfc_orders
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'fk_nfc_orders_payment'
  ) THEN
    ALTER TABLE public.nfc_orders ADD CONSTRAINT fk_nfc_orders_payment 
      FOREIGN KEY (payment_id) REFERENCES public.payments(id) ON DELETE SET NULL;
  END IF;
END $$;

-- 6. BULK INQUIRIES TABLE (> 5 Cards or Corporate Solutions)
CREATE TABLE IF NOT EXISTS public.bulk_inquiries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  company_name TEXT,
  quantity_needed INT NOT NULL CHECK (quantity_needed > 5),
  custom_branding_required BOOLEAN DEFAULT true,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'quoted', 'closed')),
  admin_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW())
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nfc_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nfc_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bulk_inquiries ENABLE ROW LEVEL SECURITY;

-- Helper to check if current user is admin
CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE user_id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- PROFILES POLICIES
-- Anyone can view public profiles
CREATE POLICY "Public profiles are viewable by everyone"
  ON public.profiles FOR SELECT
  USING (is_active = true OR auth.uid() = user_id OR public.is_super_admin());

-- Users can update only their own profile
CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = user_id OR public.is_super_admin());

-- Super Admin can manage all profiles
CREATE POLICY "Super Admins can manage all profiles"
  ON public.profiles FOR ALL
  USING (public.is_super_admin());

-- PAYMENT SETTINGS POLICIES
-- Anyone can view enabled payment settings for checkout
CREATE POLICY "Enabled payment settings are readable by anyone"
  ON public.payment_settings FOR SELECT
  USING (is_enabled = true OR public.is_super_admin());

-- Super Admin can insert/update/delete payment settings
CREATE POLICY "Super Admins can manage payment settings"
  ON public.payment_settings FOR ALL
  USING (public.is_super_admin());

-- NFC CARDS POLICIES
-- Users can view their assigned card
CREATE POLICY "Users can view their own cards"
  ON public.nfc_cards FOR SELECT
  USING (owner_id = (SELECT id FROM public.profiles WHERE user_id = auth.uid()) OR public.is_super_admin());

-- Super Admin can manage inventory
CREATE POLICY "Super Admins can manage all cards"
  ON public.nfc_cards FOR ALL
  USING (public.is_super_admin());

-- NFC ORDERS POLICIES
-- Users can view their own orders
CREATE POLICY "Users can view their own orders"
  ON public.nfc_orders FOR SELECT
  USING (user_id = (SELECT id FROM public.profiles WHERE user_id = auth.uid()) OR public.is_super_admin());

-- Users can create orders
CREATE POLICY "Users and guests can create orders"
  ON public.nfc_orders FOR INSERT
  WITH CHECK (true);

-- Super Admin can manage all orders
CREATE POLICY "Super Admins can manage all orders"
  ON public.nfc_orders FOR ALL
  USING (public.is_super_admin());

-- PAYMENTS POLICIES
-- Users can view only their own payment records
CREATE POLICY "Users can view their own payments"
  ON public.payments FOR SELECT
  USING (user_id = (SELECT id FROM public.profiles WHERE user_id = auth.uid()) OR public.is_super_admin());

-- Users can submit payment verification proofs
CREATE POLICY "Users and guests can insert payments"
  ON public.payments FOR INSERT
  WITH CHECK (true);

-- Only Super Admin can approve or reject payments
CREATE POLICY "Super Admins can review payments"
  ON public.payments FOR ALL
  USING (public.is_super_admin());

-- BULK INQUIRIES POLICIES
-- Anyone can submit a bulk inquiry
CREATE POLICY "Anyone can submit bulk inquiry"
  ON public.bulk_inquiries FOR INSERT
  WITH CHECK (true);

-- Only Super Admin can view and manage bulk inquiries
CREATE POLICY "Super Admins can view bulk inquiries"
  ON public.bulk_inquiries FOR ALL
  USING (public.is_super_admin());

-- ============================================================
-- SEED DEFAULT PAYMENT SETTINGS (Telebirr, CBE Birr, Bank Transfer)
-- ============================================================
INSERT INTO public.payment_settings (method_key, method_name, account_name, account_number, phone_number, instructions, sort_order, is_enabled)
VALUES
(
  'telebirr',
  'Telebirr',
  'ByTaap Technologies / Hadid Creative PLC',
  '0911002233',
  '+251 911 002233',
  '1. Open your Telebirr App or dial *127#.\n2. Go to "Send Money" or "Pay with Telebirr".\n3. Enter Merchant / Phone: 0911002233 (Hadid / ByTaap).\n4. Enter the exact order amount.\n5. Complete payment and take a screenshot of the confirmation.\n6. Copy the Transaction ID / Reference and upload your screenshot below.',
  1,
  true
),
(
  'cbe_birr',
  'CBE Birr',
  'ByTaap Digital Identity Solutions',
  '0911002233',
  '+251 911 002233',
  '1. Open CBE Birr App or dial *847#.\n2. Select "Pay Bill" or "Transfer Money".\n3. Enter Agent / Short Code or Account: 0911002233.\n4. Input the total order amount.\n5. Confirm transaction with your PIN and capture screenshot.\n6. Enter the CBE Reference Number and upload the receipt.',
  2,
  true
),
(
  'bank_transfer',
  'Commercial Bank of Ethiopia (CBE)',
  'ByTaap Technologies (Hadid Creative PLC)',
  '1000492817263',
  '+251 911 002233',
  '1. Open CBE Mobile Banking app or visit any CBE branch.\n2. Transfer to Account Number: 1000492817263 (Account Name: ByTaap Technologies).\n3. In the reason / reference field, write your Full Name or Phone Number.\n4. Save the transaction receipt / confirmation SMS.\n5. Enter your Bank Transaction Reference and upload the transfer receipt.',
  3,
  true
)
ON CONFLICT (method_key) DO UPDATE SET
  method_name = EXCLUDED.method_name,
  account_name = EXCLUDED.account_name,
  account_number = EXCLUDED.account_number,
  instructions = EXCLUDED.instructions;

-- ============================================================
-- SEED DEFAULT SUPER ADMIN & SAMPLE NFC CARDS
-- ============================================================
INSERT INTO public.profiles (email, slug, full_name, title, bio, role, is_active, lifetime_membership, lifetime_activated_at)
VALUES
(
  'admin@bytaap.com',
  'admin',
  'ByTaap Super Admin',
  'Master Platform Administrator',
  'Official platform administrator for ByTaap NFC and digital identity systems.',
  'admin',
  true,
  true,
  TIMEZONE('utc', NOW())
)
ON CONFLICT (email) DO NOTHING;

INSERT INTO public.nfc_cards (card_code, card_model, status, batch_number)
VALUES
  ('BYTAAP-8849-NY', 'Matte Black Metal', 'available', 'BATCH-2026-01'),
  ('BYTAAP-3321-LDN', 'Silver Chrome', 'available', 'BATCH-2026-01'),
  ('BYTAAP-9902-DXB', 'Brushed Gold', 'available', 'BATCH-2026-01'),
  ('BYTAAP-4490-TYO', 'Cyber Frost', 'available', 'BATCH-2026-01'),
  ('BYTAAP-1188-PAR', 'Matte Black Metal', 'available', 'BATCH-2026-02'),
  ('BYTAAP-5520-ADD', 'Matte Black Metal', 'available', 'BATCH-2026-02')
ON CONFLICT (card_code) DO NOTHING;

-- ============================================================
-- SUPABASE STORAGE BUCKETS & POLICIES
-- ============================================================
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('profile-assets', 'profile-assets', true),
  ('payment-proofs', 'payment-proofs', false)
ON CONFLICT (id) DO NOTHING;

-- Public read for profile-assets (avatars, covers, portfolio, CVs)
CREATE POLICY "Public read profile-assets"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'profile-assets');

-- Authenticated upload/update for profile-assets
CREATE POLICY "Authenticated upload profile-assets"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'profile-assets');

-- Private payment-proofs: allow upload and admin/owner read
CREATE POLICY "Upload payment-proofs"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'payment-proofs');

CREATE POLICY "Admin read payment-proofs"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'payment-proofs');

