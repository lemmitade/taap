-- ============================================================
-- Taap Platform — Neon Serverless PostgreSQL Schema
-- Run in Neon SQL Editor or via auto-init in db.js
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. PROFILES & USER ACCOUNTS
CREATE TABLE IF NOT EXISTS profiles (
  id TEXT PRIMARY KEY DEFAULT ('usr_' || substr(md5(random()::text), 1, 8)),
  email TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  title TEXT,
  bio TEXT,
  phone TEXT,
  location TEXT,
  avatar TEXT,
  cover TEXT,
  theme_color TEXT DEFAULT '#C9E610',
  verified BOOLEAN DEFAULT false,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  is_published BOOLEAN DEFAULT true,
  lifetime_membership BOOLEAN NOT NULL DEFAULT false,
  lifetime_activated_at TIMESTAMPTZ,
  nfc_card_code TEXT,
  appearance JSONB DEFAULT '{}'::jsonb,
  services JSONB DEFAULT '[]'::jsonb,
  portfolio_projects JSONB DEFAULT '[]'::jsonb,
  skills JSONB DEFAULT '[]'::jsonb,
  social_links JSONB DEFAULT '[]'::jsonb,
  video_embeds JSONB DEFAULT '[]'::jsonb,
  booking JSONB DEFAULT '{}'::jsonb,
  cv_url TEXT,
  deck_url TEXT,
  joined_date TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. PAYMENT SETTINGS (Managed by Super Admin)
CREATE TABLE IF NOT EXISTS payment_settings (
  id TEXT PRIMARY KEY,
  method_key TEXT NOT NULL UNIQUE,
  method_name TEXT NOT NULL,
  account_name TEXT NOT NULL,
  account_number TEXT NOT NULL,
  phone_number TEXT,
  instructions TEXT NOT NULL,
  qr_code_url TEXT,
  is_enabled BOOLEAN NOT NULL DEFAULT true,
  sort_order INT DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. NFC CARDS INVENTORY
CREATE TABLE IF NOT EXISTS nfc_cards (
  id TEXT PRIMARY KEY,
  card_code TEXT NOT NULL UNIQUE,
  card_model TEXT NOT NULL DEFAULT 'Matte Black Metal',
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'reserved', 'sold', 'assigned', 'activated')),
  owner_id TEXT REFERENCES profiles(id) ON DELETE SET NULL,
  assigned_profile_id TEXT REFERENCES profiles(id) ON DELETE SET NULL,
  order_id TEXT,
  batch_number TEXT,
  activated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. NFC ORDERS (1-5 Cards)
CREATE TABLE IF NOT EXISTS nfc_orders (
  id TEXT PRIMARY KEY,
  order_number TEXT NOT NULL UNIQUE,
  user_id TEXT REFERENCES profiles(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  quantity INT NOT NULL CHECK (quantity >= 1 AND quantity <= 5),
  card_model TEXT NOT NULL DEFAULT 'Matte Black Metal',
  delivery_address TEXT NOT NULL,
  customization_details JSONB DEFAULT '{}'::jsonb,
  unit_price NUMERIC(10,2) NOT NULL DEFAULT 3500.00,
  total_amount NUMERIC(10,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'ETB',
  status TEXT NOT NULL DEFAULT 'pending_verification',
  payment_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. MANUAL PAYMENTS
CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES profiles(id) ON DELETE SET NULL,
  order_id TEXT REFERENCES nfc_orders(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  email TEXT NOT NULL,
  transaction_id TEXT NOT NULL,
  payment_method TEXT NOT NULL,
  product_purchased TEXT NOT NULL DEFAULT 'Taap NFC Card + Lifetime Membership',
  amount NUMERIC(10,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'ETB',
  screenshot_url TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending_verification' CHECK (status IN ('pending_verification', 'approved', 'rejected')),
  internal_notes TEXT,
  reviewed_by TEXT,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. BULK INQUIRIES (>5 Cards)
CREATE TABLE IF NOT EXISTS bulk_inquiries (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  company_name TEXT,
  quantity_needed INT NOT NULL CHECK (quantity_needed > 5),
  custom_branding_required BOOLEAN DEFAULT true,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'new',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. APPOINTMENT BOOKINGS
CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY,
  profile_slug TEXT NOT NULL,
  visitor_name TEXT NOT NULL,
  visitor_email TEXT NOT NULL,
  visitor_phone TEXT,
  date TEXT NOT NULL,
  time TEXT NOT NULL,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. REAL ANALYTICS EVENTS
CREATE TABLE IF NOT EXISTS analytics_events (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL,
  event_type TEXT NOT NULL,
  source TEXT DEFAULT 'direct',
  label TEXT,
  visitor_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed Default Payment Methods
INSERT INTO payment_settings (id, method_key, method_name, account_name, account_number, phone_number, instructions, is_enabled, sort_order)
VALUES
  ('pay_set_telebirr', 'telebirr', 'Telebirr', 'Taap Technologies / Hadid PLC', '0911002233', '+251 911 002233', '1. Open Telebirr App or dial *127#\n2. Send exact amount to 0911002233\n3. Save screenshot & copy Transaction ID', true, 1),
  ('pay_set_cbebirr', 'cbe_birr', 'CBE Birr', 'Taap Digital Identity', '0911002233', '+251 911 002233', '1. Open CBE Birr App or dial *847#\n2. Transfer to 0911002233\n3. Capture receipt & reference ID', true, 2),
  ('pay_set_bank', 'bank_transfer', 'Commercial Bank of Ethiopia (Bank Transfer)', 'Taap Technologies (Hadid Creative PLC)', '1000492817263', '+251 911 002233', '1. Transfer to CBE Account 1000492817263\n2. Upload deposit slip or confirmation screenshot', true, 3)
ON CONFLICT (method_key) DO NOTHING;

-- Seed Super Admin
INSERT INTO profiles (id, email, slug, name, title, bio, role, verified, status, is_published, lifetime_membership, lifetime_activated_at, nfc_card_code)
VALUES
  ('usr_admin', 'admin@taap.com', 'admin', 'Taap Super Admin', 'Master Platform Administrator', 'Official platform administrator for Taap NFC and digital identity systems.', 'admin', true, 'active', true, true, NOW(), 'TAAP-0001-ADMIN')
ON CONFLICT (email) DO NOTHING;

-- 9. AUTHENTICATION & EMAIL OTP VERIFICATION (Non-destructive additions)
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS password_hash TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS email_verified BOOLEAN DEFAULT false;

CREATE TABLE IF NOT EXISTS email_otps (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  otp_hash TEXT NOT NULL,
  purpose TEXT NOT NULL DEFAULT 'signup' CHECK (purpose IN ('signup', 'login', 'reset')),
  pending_name TEXT,
  pending_password_hash TEXT,
  attempts INT NOT NULL DEFAULT 0,
  is_used BOOLEAN NOT NULL DEFAULT false,
  is_invalidated BOOLEAN NOT NULL DEFAULT false,
  ip_address TEXT,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_email_otps_email_created ON email_otps (email, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_email_otps_expires_at ON email_otps (expires_at);
CREATE INDEX IF NOT EXISTS idx_email_otps_ip_created ON email_otps (ip_address, created_at DESC);

