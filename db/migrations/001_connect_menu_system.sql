-- Menu Maker Full-Stack Connection Migration
-- Safe idempotent migration for PostgreSQL (Vercel Postgres / Neon / Supabase / Cloud SQL)

CREATE TABLE IF NOT EXISTS menus (
  id TEXT PRIMARY KEY,
  short_code TEXT UNIQUE NOT NULL,
  restaurant_type TEXT DEFAULT 'restaurant',
  restaurant_name_ar TEXT NOT NULL DEFAULT '',
  restaurant_name_en TEXT NOT NULL DEFAULT '',
  menu_language_mode TEXT DEFAULT 'both',
  phone TEXT NOT NULL DEFAULT '',
  whatsapp_phone TEXT DEFAULT '',
  phone2 TEXT DEFAULT '',
  phone3 TEXT DEFAULT '',
  phone4 TEXT DEFAULT '',
  address_ar TEXT DEFAULT '',
  address_en TEXT DEFAULT '',
  welcome_ar TEXT DEFAULT '',
  welcome_en TEXT DEFAULT '',
  show_welcome_phrase BOOLEAN DEFAULT TRUE,
  open_time TEXT DEFAULT '',
  close_time TEXT DEFAULT '',
  has_delivery BOOLEAN DEFAULT FALSE,
  has_takeaway BOOLEAN DEFAULT FALSE,
  has_dine_in BOOLEAN DEFAULT FALSE,
  min_order NUMERIC DEFAULT 0,
  delivery_fee NUMERIC DEFAULT 0,
  logo_url TEXT DEFAULT '',
  logo_public_id TEXT DEFAULT '',
  keep_original_logo BOOLEAN DEFAULT TRUE,
  brand_bg_image_url TEXT DEFAULT '',
  brand_bg_image_public_id TEXT DEFAULT '',
  menu_bg_mode TEXT DEFAULT 'solid',
  menu_bg_image_url TEXT DEFAULT '',
  menu_bg_image_public_id TEXT DEFAULT '',
  menu_bg_color TEXT DEFAULT '',
  theme TEXT DEFAULT 'black-gold',
  template_id TEXT DEFAULT '',
  template_settings JSONB,
  allow_customer_color_choice BOOLEAN DEFAULT FALSE,
  show_qr_code BOOLEAN DEFAULT FALSE,
  custom_domain TEXT DEFAULT '',
  is_active BOOLEAN DEFAULT TRUE,
  deleted_at BIGINT,
  menu_data_json JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE menus ADD COLUMN IF NOT EXISTS brand_bg_image_url TEXT DEFAULT '';
ALTER TABLE menus ADD COLUMN IF NOT EXISTS brand_bg_image_public_id TEXT DEFAULT '';
ALTER TABLE menus ADD COLUMN IF NOT EXISTS menu_bg_mode TEXT DEFAULT 'solid';
ALTER TABLE menus ADD COLUMN IF NOT EXISTS menu_bg_image_url TEXT DEFAULT '';
ALTER TABLE menus ADD COLUMN IF NOT EXISTS menu_bg_image_public_id TEXT DEFAULT '';
ALTER TABLE menus ADD COLUMN IF NOT EXISTS menu_bg_color TEXT DEFAULT '';
ALTER TABLE menus ADD COLUMN IF NOT EXISTS logo_public_id TEXT DEFAULT '';
ALTER TABLE menus ADD COLUMN IF NOT EXISTS template_id TEXT DEFAULT '';
ALTER TABLE menus ADD COLUMN IF NOT EXISTS template_settings JSONB;
ALTER TABLE menus ADD COLUMN IF NOT EXISTS deleted_at BIGINT;
ALTER TABLE menus ADD COLUMN IF NOT EXISTS menu_data_json JSONB;

CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  menu_id TEXT NOT NULL REFERENCES menus(id) ON DELETE CASCADE,
  name_ar TEXT NOT NULL DEFAULT '',
  name_en TEXT NOT NULL DEFAULT '',
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  menu_id TEXT NOT NULL REFERENCES menus(id) ON DELETE CASCADE,
  category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  name_ar TEXT NOT NULL DEFAULT '',
  name_en TEXT NOT NULL DEFAULT '',
  desc_ar TEXT DEFAULT '',
  desc_en TEXT DEFAULT '',
  price NUMERIC NOT NULL DEFAULT 0,
  old_price NUMERIC,
  image_url TEXT DEFAULT '',
  image_public_id TEXT DEFAULT '',
  is_best_seller BOOLEAN DEFAULT FALSE,
  is_offer BOOLEAN DEFAULT FALSE,
  is_available BOOLEAN DEFAULT TRUE,
  is_enhanced BOOLEAN DEFAULT FALSE,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE products ADD COLUMN IF NOT EXISTS old_price NUMERIC;
ALTER TABLE products ADD COLUMN IF NOT EXISTS image_public_id TEXT DEFAULT '';
ALTER TABLE products ADD COLUMN IF NOT EXISTS is_offer BOOLEAN DEFAULT FALSE;

CREATE TABLE IF NOT EXISTS images (
  id TEXT PRIMARY KEY,
  menu_id TEXT NOT NULL REFERENCES menus(id) ON DELETE CASCADE,
  entity_type TEXT NOT NULL DEFAULT 'product',
  entity_id TEXT DEFAULT '',
  folder TEXT NOT NULL DEFAULT 'products',
  secure_url TEXT NOT NULL,
  public_id TEXT NOT NULL,
  caption TEXT DEFAULT '',
  slot INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_images_public_id ON images(public_id);
CREATE INDEX IF NOT EXISTS idx_images_menu_id ON images(menu_id);

CREATE TABLE IF NOT EXISTS branches (
  id TEXT PRIMARY KEY,
  menu_id TEXT NOT NULL REFERENCES menus(id) ON DELETE CASCADE,
  name_ar TEXT DEFAULT '',
  name_en TEXT DEFAULT '',
  address_ar TEXT DEFAULT '',
  address_en TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  whatsapp TEXT DEFAULT '',
  working_hours TEXT DEFAULT '',
  google_maps_url TEXT DEFAULT '',
  google_maps_embed_url TEXT DEFAULT '',
  google_reviews_url TEXT DEFAULT '',
  sort_order INTEGER DEFAULT 0
);

ALTER TABLE branches ADD COLUMN IF NOT EXISTS google_maps_url TEXT DEFAULT '';
ALTER TABLE branches ADD COLUMN IF NOT EXISTS google_maps_embed_url TEXT DEFAULT '';
ALTER TABLE branches ADD COLUMN IF NOT EXISTS google_reviews_url TEXT DEFAULT '';

CREATE TABLE IF NOT EXISTS social_links (
  menu_id TEXT PRIMARY KEY REFERENCES menus(id) ON DELETE CASCADE,
  phone TEXT DEFAULT '',
  show_phone BOOLEAN DEFAULT TRUE,
  whatsapp_number TEXT DEFAULT '',
  whatsapp_link TEXT DEFAULT '',
  show_whatsapp BOOLEAN DEFAULT TRUE,
  instagram_link TEXT DEFAULT '',
  show_instagram BOOLEAN DEFAULT TRUE,
  tiktok_link TEXT DEFAULT '',
  show_tiktok BOOLEAN DEFAULT TRUE,
  facebook_link TEXT DEFAULT '',
  show_facebook BOOLEAN DEFAULT TRUE,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS template_settings (
  template_id TEXT PRIMARY KEY,
  colors JSONB NOT NULL DEFAULT '{}'::jsonb,
  fonts JSONB NOT NULL DEFAULT '{}'::jsonb,
  design JSONB NOT NULL DEFAULT '{}'::jsonb,
  layout_order JSONB NOT NULL DEFAULT '[]'::jsonb,
  backgrounds JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
