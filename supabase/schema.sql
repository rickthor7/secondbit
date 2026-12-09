-- ============================================================================
-- SecondBit Database Schema for Supabase (PostgreSQL + RLS)
-- Jalankan file ini di Supabase SQL Editor (Dashboard -> SQL Editor -> New Query)
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. PROFILES & ROLES (Terhubung dengan auth.users)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  name text not null,
  phone text,
  avatar_url text,
  role text not null default 'buyer' check (role in ('buyer', 'seller', 'admin')),
  status text not null default 'Aktif' check (status in ('Aktif', 'Ditangguhkan')),
  campus_area text default 'UNESA Ketintang',
  shop_name text,
  orders_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Helper functions for RLS (SECURITY DEFINER avoids infinite recursion on profiles)
create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and status = 'Aktif'
  );
$$;

-- Trigger: otomatis buat profil saat user baru register lewat Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_role text;
  final_role text;
  display_name text;
begin
  requested_role := coalesce(new.raw_user_meta_data->>'role', 'buyer');
  -- Cegah self-escalation menjadi admin saat registrasi publik
  if requested_role in ('buyer', 'seller') then
    final_role := requested_role;
  else
    final_role := 'buyer';
  end if;

  display_name := coalesce(
    nullif(trim(new.raw_user_meta_data->>'name'), ''),
    nullif(trim(new.raw_user_meta_data->>'shop_name'), ''),
    split_part(new.email, '@', 1)
  );

  insert into public.profiles (id, email, name, phone, role, shop_name, campus_area)
  values (
    new.id,
    new.email,
    display_name,
    new.raw_user_meta_data->>'phone',
    final_role,
    new.raw_user_meta_data->>'shop_name',
    coalesce(new.raw_user_meta_data->>'campus_area', 'UNESA Ketintang')
  )
  on conflict (id) do update set
    email = excluded.email,
    name = excluded.name,
    phone = coalesce(excluded.phone, public.profiles.phone),
    updated_at = now();

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 2. CATEGORIES & UMKM
-- ----------------------------------------------------------------------------
create table if not exists public.categories (
  id text primary key,
  name text not null,
  icon text not null,
  slug text unique not null
);

create table if not exists public.umkm (
  id text primary key default ('u-' || substr(gen_random_uuid()::text, 1, 8)),
  owner_id uuid references public.profiles(id) on delete set null,
  name text not null,
  slug text unique not null,
  description text not null default '',
  image text not null default '/images/foods/nasi_pecel.jpg',
  cover_image text not null default '/images/foods/rawon_surabaya.jpg',
  category text not null,
  rating numeric(3,2) not null default 4.8,
  rating_count integer not null default 0,
  address text not null default '',
  distance text default '0.5 km',
  operating_hours text not null default '08:00 - 21:00',
  is_open boolean not null default true,
  is_mvp boolean not null default false,
  is_hidden_gem boolean not null default false,
  status text not null default 'Aktif' check (status in ('Aktif', 'Menunggu Verifikasi', 'Ditangguhkan')),
  total_products integer not null default 0,
  total_sold integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.umkm_applications (
  id text primary key default ('umkm-req-' || substr(gen_random_uuid()::text, 1, 6)),
  user_id uuid references public.profiles(id) on delete set null,
  name text not null,
  category text not null,
  owner_name text not null,
  phone text not null,
  address text not null,
  nib text not null default '',
  nik text,
  kk_file_name text,
  kk_document_url text,
  signature_data_url text,
  agreed_terms boolean not null default false,
  agreed_sop boolean not null default false,
  docs text not null default 'KTP & NIB Valid',
  est_surplus text not null default '5-10 porsi/hari',
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  submitted_label text default 'Baru saja',
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 3. PRODUCTS & SURPLUS BUNDLES
-- ----------------------------------------------------------------------------
create table if not exists public.products (
  id text primary key default ('p-' || substr(gen_random_uuid()::text, 1, 8)),
  umkm_id text not null references public.umkm(id) on delete cascade,
  umkm_name text not null,
  name text not null,
  slug text unique not null,
  description text not null default '',
  price integer not null,
  original_price integer,
  image text not null default '/images/foods/nasi_pecel.jpg',
  category text not null,
  rating numeric(3,2) not null default 4.8,
  rating_count integer not null default 0,
  sold_count integer not null default 0,
  type text not null default 'normal' check (type in ('normal', 'flash-deal', 'surplus', 'bundle')),
  is_best_seller boolean not null default false,
  pickup_time text,
  production_time text,
  shelf_life text,
  stock integer not null default 0,
  flash_deal_ends_at text,
  max_surplus_per_user integer,
  requires_regular_item boolean default false,
  surplus_policy_note text,
  is_bundle boolean default false,
  bundle_items jsonb,
  bundle_savings integer,
  bundle_margin_note text,
  created_at timestamptz not null default now()
);

create table if not exists public.surplus_bundles (
  id text primary key default ('BND-' || substr(gen_random_uuid()::text, 1, 6)),
  umkm_id text references public.umkm(id) on delete cascade,
  name text not null,
  regular_item text not null,
  surplus_item text not null,
  drinks_item text,
  bundle_price integer not null,
  normal_price integer not null,
  portions integer not null default 0,
  status text not null default 'Aktif' check (status in ('Aktif', 'Habis')),
  margin_protection_rate text not null default '70% Margin Terlindungi',
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 4. ORDERS, ORDER ITEMS & SETTLEMENTS
-- ----------------------------------------------------------------------------
create table if not exists public.orders (
  id text primary key default ('ord-' || substr(gen_random_uuid()::text, 1, 8)),
  order_number text unique not null,
  buyer_id uuid references public.profiles(id) on delete set null,
  customer_name text not null default 'Pembeli',
  umkm_id text references public.umkm(id) on delete set null,
  umkm_name text not null,
  total_price integer not null,
  status text not null default 'pending_payment' check (
    status in (
      'pending_payment', 'paid', 'ready_for_pickup', 'picked_up',
      'completed', 'cancelled', 'expired', 'refund_requested', 'refunded'
    )
  ),
  payment_method text not null default 'QRIS',
  pickup_time text not null default '17:00 - 18:00',
  qr_code text,
  pickup_code text,
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id text not null references public.orders(id) on delete cascade,
  product_id text references public.products(id) on delete set null,
  product_name text not null,
  quantity integer not null default 1,
  price integer not null,
  image text not null default '/images/foods/nasi_pecel.jpg'
);

create table if not exists public.settlements (
  id text primary key default ('STL-' || substr(gen_random_uuid()::text, 1, 6)),
  umkm_id text references public.umkm(id) on delete cascade,
  date date not null default current_date,
  amount integer not null,
  status text not null default 'Menunggu' check (status in ('Dicairkan', 'Diproses', 'Menunggu')),
  method text not null default 'BCA •••• 8821',
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 5. VOUCHERS, FAVORITES, REVIEWS
-- ----------------------------------------------------------------------------
create table if not exists public.vouchers (
  id text primary key,
  title text not null,
  code text unique not null,
  min_spend integer not null default 0,
  discount integer not null,
  type text not null check (type in ('nominal', 'percent')),
  expires_at text not null,
  is_active boolean not null default true
);

create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  product_id text not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(user_id, product_id)
);

create table if not exists public.reviews (
  id text primary key default ('rev-' || substr(gen_random_uuid()::text, 1, 8)),
  user_id uuid references public.profiles(id) on delete set null,
  user_name text not null,
  user_avatar text,
  rating integer not null check (rating between 1 and 5),
  comment text not null,
  product_id text references public.products(id) on delete set null,
  umkm_id text references public.umkm(id) on delete set null,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 6. SELLER DAILY HABIT LOG, REPORTS, ACTIVITY & SETTINGS
-- ----------------------------------------------------------------------------
create table if not exists public.daily_habit_logs (
  id uuid primary key default gen_random_uuid(),
  umkm_id text references public.umkm(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  log_date date not null default current_date,
  produced_portions integer not null default 0,
  sold_portions integer not null default 0,
  surplus_portions integer not null default 0,
  waste_portions integer not null default 0,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.umkm_reports (
  id text primary key default ('REP-' || substr(gen_random_uuid()::text, 1, 6)),
  reporter_id uuid references public.profiles(id) on delete set null,
  reporter_name text not null,
  umkm_id text references public.umkm(id) on delete set null,
  umkm_name text not null,
  order_number text,
  category text not null,
  description text not null,
  photo_proof_url text,
  status text not null default 'Perlu Investigasi' check (
    status in ('Perlu Investigasi', 'Dalam Mediasi', 'Selesai - Refund', 'Sanksi Diberikan', 'Ditolak')
  ),
  resolution_note text,
  created_at timestamptz not null default now()
);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  detail text not null,
  tag text not null default 'Sistem',
  color text not null default 'var(--info)',
  created_at timestamptz not null default now()
);

create table if not exists public.platform_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.umkm enable row level security;
alter table public.umkm_applications enable row level security;
alter table public.products enable row level security;
alter table public.surplus_bundles enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.settlements enable row level security;
alter table public.vouchers enable row level security;
alter table public.favorites enable row level security;
alter table public.reviews enable row level security;
alter table public.daily_habit_logs enable row level security;
alter table public.umkm_reports enable row level security;
alter table public.activity_logs enable row level security;
alter table public.platform_settings enable row level security;

-- Profiles
create policy "Users can view own profile or admin can view all"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Admin can manage all profiles"
  on public.profiles for all
  using (public.is_admin())
  with check (public.is_admin());

-- Public catalog tables (Categories, UMKM, Products, Surplus Bundles, Vouchers, Reviews)
create policy "Public read categories" on public.categories for select using (true);
create policy "Admin manage categories" on public.categories for all using (public.is_admin());

create policy "Public read umkm" on public.umkm for select using (true);
create policy "Owner or admin manage umkm" on public.umkm for all
  using (owner_id = auth.uid() or public.is_admin())
  with check (owner_id = auth.uid() or public.is_admin());

create policy "Public read products" on public.products for select using (true);
create policy "Seller owner or admin manage products" on public.products for all
  using (
    public.is_admin() or exists (
      select 1 from public.umkm u where u.id = products.umkm_id and u.owner_id = auth.uid()
    )
  )
  with check (
    public.is_admin() or exists (
      select 1 from public.umkm u where u.id = products.umkm_id and u.owner_id = auth.uid()
    )
  );

create policy "Public read surplus bundles" on public.surplus_bundles for select using (true);
create policy "Seller or admin manage surplus bundles" on public.surplus_bundles for all
  using (public.is_admin() or public.current_user_role() = 'seller');

create policy "Public read vouchers" on public.vouchers for select using (true);
create policy "Admin manage vouchers" on public.vouchers for all using (public.is_admin());

create policy "Public read reviews" on public.reviews for select using (true);
create policy "Authenticated users insert reviews" on public.reviews for insert
  with check (auth.uid() is not null);
create policy "Admin manage reviews" on public.reviews for all using (public.is_admin());

-- Orders & Order Items
create policy "Buyer, Seller, Admin read orders" on public.orders for select
  using (
    public.is_admin()
    or buyer_id = auth.uid()
    or exists (select 1 from public.umkm u where u.id = orders.umkm_id and u.owner_id = auth.uid())
    or public.current_user_role() = 'seller'
  );

create policy "Authenticated users create orders" on public.orders for insert
  with check (auth.uid() is not null);

create policy "Buyer, Seller, Admin update orders" on public.orders for update
  using (
    public.is_admin()
    or buyer_id = auth.uid()
    or public.current_user_role() = 'seller'
  );

create policy "Read order items" on public.order_items for select using (true);
create policy "Insert order items" on public.order_items for insert with check (auth.uid() is not null);

-- Favorites
create policy "Users manage own favorites" on public.favorites for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Settlements & Daily Habit Logs
create policy "Seller and admin read settlements" on public.settlements for select
  using (public.is_admin() or public.current_user_role() = 'seller');
create policy "Seller and admin manage settlements" on public.settlements for all
  using (public.is_admin() or public.current_user_role() = 'seller');

create policy "Seller and admin manage daily logs" on public.daily_habit_logs for all
  using (public.is_admin() or public.current_user_role() = 'seller');

-- UMKM Applications, Reports, Activity Logs, Platform Settings
create policy "Submit and view applications" on public.umkm_applications for select
  using (public.is_admin() or user_id = auth.uid());
create policy "Create application" on public.umkm_applications for insert
  with check (auth.uid() is not null);
create policy "Admin manage applications" on public.umkm_applications for all
  using (public.is_admin());

create policy "Read reports" on public.umkm_reports for select
  using (public.is_admin() or reporter_id = auth.uid());
create policy "Create reports" on public.umkm_reports for insert
  with check (auth.uid() is not null);
create policy "Admin manage reports" on public.umkm_reports for all
  using (public.is_admin());

create policy "Admin read activity logs" on public.activity_logs for select
  using (public.is_admin());
create policy "Authenticated insert activity logs" on public.activity_logs for insert
  with check (auth.uid() is not null);

create policy "Public read platform settings" on public.platform_settings for select using (true);
create policy "Admin manage platform settings" on public.platform_settings for all
  using (public.is_admin());
