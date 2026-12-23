-- OneZeroFour Complete Digital Bakery Platform — Supabase PostgreSQL Schema
-- Run this SQL migration in your Supabase SQL Editor when connecting a Supabase project.
-- Prices are stored strictly as integer paise (INR * 100) to avoid floating-point errors.

create extension if not exists pgcrypto;

-- 1. Profiles (extends Supabase auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text default '',
  email text not null unique,
  role text not null default 'customer' check (role in ('customer', 'admin', 'owner')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Categories
create table if not exists public.categories (
  id text primary key,
  name text not null unique,
  description text default '',
  image_url text default '',
  display_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 3. Products
create table if not exists public.products (
  id text primary key,
  name text not null,
  slug text not null unique,
  description text not null,
  editorial_note text default '',
  category_id text not null references public.categories(id) on delete restrict,
  price_paise integer check (price_paise is null or price_paise >= 0),
  image_url text not null,
  gallery_images text[] not null default array[]::text[],
  availability text not null default 'enquiry' check (availability in ('available', 'limited', 'enquiry', 'sold_out')),
  stock_quantity integer check (stock_quantity is null or stock_quantity >= 0),
  low_stock_threshold integer default 5 check (low_stock_threshold is null or low_stock_threshold >= 0),
  featured boolean not null default false,
  is_fresh_drop boolean not null default false,
  drop_label text default '',
  ingredients text default '',
  allergens text default '',
  active boolean not null default true,
  demo_content boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_category on public.products(category_id);
create index if not exists idx_products_active_featured on public.products(active, featured);

-- 4. Product Variants
create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products(id) on delete cascade,
  variant_name text not null,
  variant_value text not null,
  additional_price_paise integer not null default 0 check (additional_price_paise >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_variants_product on public.product_variants(product_id);

-- 5. Orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_id uuid references public.profiles(id) on delete set null,
  customer_name text not null,
  customer_phone text not null,
  pickup_date date not null,
  subtotal_paise integer check (subtotal_paise is null or subtotal_paise >= 0),
  total_paise integer check (total_paise is null or total_paise >= 0),
  has_enquiry_items boolean not null default true,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'preparing', 'ready_for_pickup', 'completed', 'cancelled')),
  payment_status text not null default 'pending_enquiry' check (payment_status in ('unpaid', 'pending_enquiry', 'paid', 'refunded')),
  order_notes text default '',
  internal_notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_customer on public.orders(customer_id);
create index if not exists idx_orders_status on public.orders(status);
create index if not exists idx_orders_created_at on public.orders(created_at desc);

-- 6. Order Items (snapshots preserve historical pricing & names)
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text references public.products(id) on delete set null,
  product_name_snapshot text not null,
  quantity integer not null check (quantity > 0 and quantity <= 50),
  unit_price_paise integer check (unit_price_paise is null or unit_price_paise >= 0),
  variant_snapshot text default '',
  notes text default ''
);

create index if not exists idx_order_items_order on public.order_items(order_id);

-- 7. Custom Cake Enquiries
create table if not exists public.cake_enquiries (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.profiles(id) on delete set null,
  customer_name text not null,
  customer_phone text not null,
  cake_type text not null,
  flavour text default '',
  size text not null,
  layers text default '',
  frosting text default '',
  chocolate_preference text default '',
  decoration text default '',
  custom_message text default '',
  reference_image_url text default '',
  pickup_date text default '',
  special_instructions text default '',
  status text not null default 'pending' check (status in ('pending', 'reviewing', 'quoted', 'confirmed', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_cake_enquiries_status on public.cake_enquiries(status);

-- 8. General Enquiries
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_phone text not null,
  enquiry_type text not null default 'general' check (enquiry_type in ('custom_cake', 'general', 'wholesale')),
  message text not null,
  status text not null default 'pending' check (status in ('pending', 'contacted', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 9. Reviews (moderated; only approved shown publicly)
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.profiles(id) on delete set null,
  customer_name text not null,
  product_id text references public.products(id) on delete set null,
  rating integer not null check (rating between 1 and 5),
  review_text text not null,
  approval_status text not null default 'pending' check (approval_status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create index if not exists idx_reviews_approved on public.reviews(approval_status);

-- 10. Favourites
create table if not exists public.favourites (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id) on delete cascade,
  product_id text not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(customer_id, product_id)
);

-- 11. Loyalty Accounts
create table if not exists public.loyalty_accounts (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null unique references public.profiles(id) on delete cascade,
  points_balance integer not null default 0 check (points_balance >= 0),
  lifetime_points integer not null default 0 check (lifetime_points >= 0),
  updated_at timestamptz not null default now()
);

-- 12. Loyalty Transactions (unique constraint prevents duplicate order awards)
create table if not exists public.loyalty_transactions (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id) on delete cascade,
  order_id uuid references public.orders(id) on delete set null,
  points integer not null,
  transaction_type text not null check (transaction_type in ('earn', 'redeem', 'adjustment')),
  created_at timestamptz not null default now()
);

create unique index if not exists idx_loyalty_unique_order_earn
  on public.loyalty_transactions(order_id, transaction_type)
  where order_id is not null and transaction_type = 'earn';

-- 13. Promotions
create table if not exists public.promotions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text default '',
  discount_type text not null check (discount_type in ('percentage', 'flat_paise', 'bundle')),
  discount_value integer not null check (discount_value >= 0),
  start_date timestamptz,
  end_date timestamptz,
  active boolean not null default false,
  created_at timestamptz not null default now()
);

-- 14. Inventory Logs
create table if not exists public.inventory_logs (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products(id) on delete cascade,
  quantity_change integer not null,
  reason text not null,
  created_at timestamptz not null default now()
);

-- 15. Notification Logs
create table if not exists public.notification_logs (
  id uuid primary key default gen_random_uuid(),
  recipient text not null,
  notification_type text not null,
  delivery_status text not null check (delivery_status in ('queued', 'sent', 'failed', 'unconfigured')),
  created_at timestamptz not null default now()
);

-- Seed default categories (idempotent)
insert into public.categories (id, name, display_order) values
  ('artisan-bread', 'Artisan Bread', 1),
  ('sourdough', 'Sourdough', 2),
  ('cakes', 'Cakes', 3),
  ('chocolate-desserts', 'Chocolate Desserts', 4),
  ('croissants', 'Croissants', 5),
  ('viennoiserie', 'Viennoiserie', 6),
  ('cookies-brownies', 'Cookies and Brownies', 7),
  ('cheesecakes', 'Cheesecakes', 8),
  ('seasonal-specials', 'Seasonal Specials', 9),
  ('weekend-specials', 'Weekend Specials', 10)
on conflict (id) do nothing;

-- Helper function checking admin role from profiles
create or replace function public.is_admin()
returns boolean language sql security definer stable as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('admin', 'owner')
  );
$$;

-- Enable Row Level Security on ALL tables
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.cake_enquiries enable row level security;
alter table public.enquiries enable row level security;
alter table public.reviews enable row level security;
alter table public.favourites enable row level security;
alter table public.loyalty_accounts enable row level security;
alter table public.loyalty_transactions enable row level security;
alter table public.promotions enable row level security;
alter table public.inventory_logs enable row level security;
alter table public.notification_logs enable row level security;

-- Public catalogue read policies
create policy "Public reads active categories" on public.categories for select using (active = true or public.is_admin());
create policy "Public reads active products" on public.products for select using (active = true or public.is_admin());
create policy "Public reads active variants" on public.product_variants for select using (active = true or public.is_admin());
create policy "Public reads active promotions" on public.promotions for select using (active = true or public.is_admin());
create policy "Public reads approved reviews" on public.reviews for select using (approval_status = 'approved' or public.is_admin());

-- Guest & customer submission policies
create policy "Anyone submits pending order" on public.orders for insert with check (status = 'pending');
create policy "Anyone submits order items" on public.order_items for insert with check (true);
create policy "Anyone submits pending cake enquiry" on public.cake_enquiries for insert with check (status = 'pending');
create policy "Anyone submits pending enquiry" on public.enquiries for insert with check (status = 'pending');
create policy "Anyone submits pending review" on public.reviews for insert with check (approval_status = 'pending');

-- Strict customer data isolation policies
create policy "Users view own profile" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "Users update own profile" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid() and role = 'customer');
create policy "Users view own orders" on public.orders for select using (customer_id = auth.uid() or public.is_admin());
create policy "Users view own order items" on public.order_items for select using (
  exists (select 1 from public.orders o where o.id = order_id and (o.customer_id = auth.uid() or public.is_admin()))
);
create policy "Users manage own favourites" on public.favourites for all using (customer_id = auth.uid()) with check (customer_id = auth.uid());
create policy "Users read own loyalty" on public.loyalty_accounts for select using (customer_id = auth.uid() or public.is_admin());
create policy "Users read own loyalty tx" on public.loyalty_transactions for select using (customer_id = auth.uid() or public.is_admin());

-- Admin management policies
create policy "Admins manage categories" on public.categories for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage products" on public.products for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage variants" on public.product_variants for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage orders" on public.orders for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage cake enquiries" on public.cake_enquiries for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage enquiries" on public.enquiries for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage reviews" on public.reviews for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage promotions" on public.promotions for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage inventory logs" on public.inventory_logs for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage loyalty accounts" on public.loyalty_accounts for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage loyalty tx" on public.loyalty_transactions for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage notification logs" on public.notification_logs for all using (public.is_admin()) with check (public.is_admin());
