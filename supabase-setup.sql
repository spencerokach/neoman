-- Neoman website database
-- Paste this whole file into Supabase > SQL Editor > New query, then press Run.
-- Safe to run more than once.

-- =====================================================================
-- 1. STAFF: only these emails can open the admin
-- =====================================================================
create table if not exists public.staff (
  email text primary key
);
alter table public.staff enable row level security;

create or replace function public.is_staff()
returns boolean language sql security definer set search_path = public stable as $$
  select exists (
    select 1 from public.staff
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
grant execute on function public.is_staff() to anon, authenticated;

-- Change these to the real staff emails (run this part again any time to add more)
insert into public.staff (email) values
  ('mariew.neoman@gmail.com'), ('spencer.okach@gmail.com')
on conflict do nothing;


-- =====================================================================
-- 2. PRODUCTS
-- =====================================================================
create table if not exists public.products (
  id           text primary key,                 -- product reference, e.g. NM-SU-101
  name         text not null,
  category     text not null,                    -- collection key, e.g. suits
  type         text not null default '',         -- e.g. Two-piece, Formal, Polo
  fit          text not null default '',         -- Slim, Tailored, Regular...
  collar       text not null default '',
  price        numeric,                          -- blank = price on request
  sale_price   numeric,                          -- lower price shows as a sale
  stock        integer,                          -- blank = not counted
  colours      jsonb not null default '[]',      -- [{name, hex, pattern, line}]
  sizes        jsonb not null default '[]',      -- ["38R","40R"]
  unavailable  jsonb not null default '[]',      -- sizes not in stock right now
  size_unit    text not null default '',
  availability text not null default '',
  art          jsonb,                            -- illustration + Fit Yourself settings
  images       jsonb not null default '[]',      -- [{url, colour}]
  description  text not null default '',
  details      jsonb not null default '[]',
  composition  text not null default '',
  care         text not null default '',
  look         jsonb not null default '[]',      -- "Complete the look" references
  is_new       boolean not null default false,
  badge        text not null default '',
  active       boolean not null default true,
  sort         integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
alter table public.products enable row level security;
drop policy if exists "Shop reads live products" on public.products;
create policy "Shop reads live products" on public.products
  for select using (active = true or public.is_staff());
drop policy if exists "Staff manage products" on public.products;
create policy "Staff manage products" on public.products for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

-- Product photos (public bucket so the shop can show them)
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;
drop policy if exists "Anyone can view product photos" on storage.objects;
create policy "Anyone can view product photos" on storage.objects
  for select using (bucket_id = 'product-images');
drop policy if exists "Staff upload product photos" on storage.objects;
create policy "Staff upload product photos" on storage.objects
  for insert to authenticated with check (bucket_id = 'product-images' and public.is_staff());
drop policy if exists "Staff replace product photos" on storage.objects;
create policy "Staff replace product photos" on storage.objects
  for update to authenticated using (bucket_id = 'product-images' and public.is_staff());
drop policy if exists "Staff delete product photos" on storage.objects;
create policy "Staff delete product photos" on storage.objects
  for delete to authenticated using (bucket_id = 'product-images' and public.is_staff());


-- =====================================================================
-- 3. SETTINGS (store details, categories, booking times, consulting,
--    promotions, looks, rewards, policy pages). Edited in the admin.
-- =====================================================================
create table if not exists public.settings (
  key   text primary key,
  value jsonb not null
);
alter table public.settings enable row level security;
drop policy if exists "Anyone can read settings" on public.settings;
create policy "Anyone can read settings" on public.settings for select using (true);
drop policy if exists "Staff change settings" on public.settings;
create policy "Staff change settings" on public.settings for all to authenticated
  using (public.is_staff()) with check (public.is_staff());
insert into public.settings (key, value) values ('loyalty', '{
  "programme": "Neoman Circle",
  "kes_per_point": 100,
  "point_value_kes": 1,
  "welcome_points": 200,
  "tiers": [
    {"name": "Essential", "min": 0,    "multiplier": 1},
    {"name": "Signature", "min": 1500, "multiplier": 1.25},
    {"name": "Distinct",  "min": 5000, "multiplier": 1.5}
  ]
}') on conflict (key) do nothing;


-- =====================================================================
-- 4. THE NEOMAN EDIT (articles)
-- =====================================================================
create table if not exists public.articles (
  id           text primary key default gen_random_uuid()::text,
  title        text not null,
  topic        text not null default '',
  minutes      integer not null default 3,
  dek          text not null default '',
  cover        text not null default '',          -- photo URL
  scene        text not null default '',          -- built-in illustration key
  body         text not null default '',          -- ## heading, - bullet, **bold**
  products     jsonb not null default '[]',       -- product references to shop
  status       text not null default 'draft' check (status in ('draft','published')),
  featured     boolean not null default false,
  sort         integer not null default 0,
  published_at timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
alter table public.articles enable row level security;
drop policy if exists "Anyone reads published articles" on public.articles;
create policy "Anyone reads published articles" on public.articles
  for select using (status = 'published' or public.is_staff());
drop policy if exists "Staff manage articles" on public.articles;
create policy "Staff manage articles" on public.articles for all to authenticated
  using (public.is_staff()) with check (public.is_staff());


-- =====================================================================
-- 5. CUSTOMERS, REWARDS AND STAFF NOTES
-- =====================================================================
create table if not exists public.customers (
  id                 uuid primary key references auth.users(id) on delete cascade,
  full_name          text not null default '',
  phone              text not null default '',
  email              text not null default '',
  birthday           date,
  town               text not null default '',
  occupation         text not null default '',
  sizes              jsonb not null default '{}',   -- jacket, shirt, waist, shoe...
  measurements       jsonb not null default '{}',   -- chest, waist, collar, sleeve, inseam (cm)
  fit_preference     text not null default '',
  heard_from         text not null default '',
  marketing_whatsapp boolean not null default false,
  marketing_email    boolean not null default false,
  consent_at         timestamptz,
  deletion_requested boolean not null default false,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);
alter table public.customers enable row level security;
drop policy if exists "Customers read own profile" on public.customers;
create policy "Customers read own profile" on public.customers for select to authenticated
  using (id = auth.uid() or public.is_staff());
drop policy if exists "Customers update own profile" on public.customers;
create policy "Customers update own profile" on public.customers for update to authenticated
  using (id = auth.uid() or public.is_staff()) with check (id = auth.uid() or public.is_staff());

create table if not exists public.customer_notes (
  customer_id uuid primary key references public.customers(id) on delete cascade,
  notes       text not null default '',
  updated_at  timestamptz not null default now()
);
alter table public.customer_notes enable row level security;
drop policy if exists "Staff manage customer notes" on public.customer_notes;
create policy "Staff manage customer notes" on public.customer_notes for all to authenticated
  using (public.is_staff()) with check (public.is_staff());


-- =====================================================================
-- 6. ORDERS (sales log: WhatsApp, walk-in, phone, Instagram, website)
-- =====================================================================
create table if not exists public.orders (
  id          uuid primary key default gen_random_uuid(),
  ref         text unique not null,
  customer_id uuid references public.customers(id) on delete set null,
  name        text not null default '',
  phone       text not null default '',
  delivery    text not null default '',
  location    text not null default '',
  note        text not null default '',
  items       jsonb not null default '[]',   -- [{ref, name, colour, size, qty, price}]
  subtotal    numeric not null default 0,
  amount_paid numeric,
  status      text not null default 'sent' check (status in ('sent','confirmed','paid','cancelled')),
  channel     text not null default 'website' check (channel in ('website','whatsapp','walkin','phone','instagram','booking','other')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
alter table public.orders enable row level security;
drop policy if exists "Customers see own orders" on public.orders;
create policy "Customers see own orders" on public.orders for select to authenticated
  using (customer_id = auth.uid() or public.is_staff());
drop policy if exists "Website records orders" on public.orders;
create policy "Website records orders" on public.orders for insert to anon, authenticated
  with check (status = 'sent' and channel = 'website' and amount_paid is null and (customer_id is null or customer_id = auth.uid()));
drop policy if exists "Staff manage orders" on public.orders;
create policy "Staff manage orders" on public.orders for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

create table if not exists public.loyalty_ledger (
  id          uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete cascade,
  points      integer not null,
  reason      text not null default 'adjust' check (reason in ('welcome','earn','redeem','adjust')),
  order_id    uuid references public.orders(id) on delete set null,
  note        text not null default '',
  created_at  timestamptz not null default now()
);
create unique index if not exists loyalty_one_earn_per_order on public.loyalty_ledger(order_id) where reason = 'earn';
alter table public.loyalty_ledger enable row level security;
drop policy if exists "Customers see own points" on public.loyalty_ledger;
create policy "Customers see own points" on public.loyalty_ledger for select to authenticated
  using (customer_id = auth.uid() or public.is_staff());
drop policy if exists "Staff manage points" on public.loyalty_ledger;
create policy "Staff manage points" on public.loyalty_ledger for all to authenticated
  using (public.is_staff()) with check (public.is_staff());


-- =====================================================================
-- 7. BOOKINGS (boutique fittings and image consultations)
-- =====================================================================
create table if not exists public.bookings (
  id          uuid primary key default gen_random_uuid(),
  ref         text unique not null,
  kind        text not null default 'fitting' check (kind in ('fitting','consult')),
  session     text not null default '',      -- consulting session id
  location    text not null default 'boutique' check (location in ('boutique','home','office')),
  address     text not null default '',
  day         date not null,
  slot        text not null,                 -- "11:00"
  customer_id uuid references public.customers(id) on delete set null,
  name        text not null default '',
  phone       text not null default '',
  email       text not null default '',
  notes       text not null default '',
  items       jsonb not null default '[]',
  status      text not null default 'requested' check (status in ('requested','confirmed','completed','cancelled','no_show')),
  staff_note  text not null default '',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
alter table public.bookings enable row level security;
drop policy if exists "Website records booking requests" on public.bookings;
create policy "Website records booking requests" on public.bookings for insert to anon, authenticated
  with check (status = 'requested' and staff_note = '' and (customer_id is null or customer_id = auth.uid()));
drop policy if exists "Customers see own bookings" on public.bookings;
create policy "Customers see own bookings" on public.bookings for select to authenticated
  using (customer_id = auth.uid() or public.is_staff());
drop policy if exists "Staff manage bookings" on public.bookings;
create policy "Staff manage bookings" on public.bookings for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

-- Taken times for the booking calendar (no names or numbers are shared)
create or replace function public.booked_slots(from_day date, to_day date)
returns table (day date, slot text, kind text, location text, n bigint)
language sql security definer set search_path = public stable as $$
  select b.day, b.slot, b.kind, b.location, count(*)
  from public.bookings b
  where b.day between from_day and to_day and b.status in ('requested','confirmed')
  group by b.day, b.slot, b.kind, b.location;
$$;
grant execute on function public.booked_slots(date, date) to anon, authenticated;


-- =====================================================================
-- 8. ENQUIRIES (product questions and general messages)
-- =====================================================================
create table if not exists public.enquiries (
  id          uuid primary key default gen_random_uuid(),
  ref         text unique not null,
  kind        text not null default 'general' check (kind in ('product','look','general')),
  customer_id uuid references public.customers(id) on delete set null,
  name        text not null default '',
  contact     text not null default '',
  method      text not null default 'whatsapp',
  intent      text not null default '',
  message     text not null default '',
  items       jsonb not null default '[]',
  status      text not null default 'new' check (status in ('new','replied','closed')),
  staff_note  text not null default '',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
alter table public.enquiries enable row level security;
drop policy if exists "Website records enquiries" on public.enquiries;
create policy "Website records enquiries" on public.enquiries for insert to anon, authenticated
  with check (status = 'new' and staff_note = '' and (customer_id is null or customer_id = auth.uid()));
drop policy if exists "Customers see own enquiries" on public.enquiries;
create policy "Customers see own enquiries" on public.enquiries for select to authenticated
  using (customer_id = auth.uid() or public.is_staff());
drop policy if exists "Staff manage enquiries" on public.enquiries;
create policy "Staff manage enquiries" on public.enquiries for all to authenticated
  using (public.is_staff()) with check (public.is_staff());


-- =====================================================================
-- 9. NEWSLETTER AND APP-LAUNCH SIGN-UPS
-- =====================================================================
create table if not exists public.subscribers (
  contact    text not null,
  source     text not null default 'newsletter' check (source in ('newsletter','app')),
  created_at timestamptz not null default now(),
  primary key (contact, source)
);
alter table public.subscribers enable row level security;
drop policy if exists "Website adds subscribers" on public.subscribers;
create policy "Website adds subscribers" on public.subscribers for insert to anon, authenticated with check (true);
drop policy if exists "Staff manage subscribers" on public.subscribers;
create policy "Staff manage subscribers" on public.subscribers for all to authenticated
  using (public.is_staff()) with check (public.is_staff());


-- =====================================================================
-- 10. NEW ACCOUNTS: create the customer profile and welcome points
-- =====================================================================
create or replace function public.handle_new_customer()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  welcome int;
begin
  if exists (select 1 from public.staff where lower(email) = lower(coalesce(new.email, ''))) then
    return new;
  end if;
  insert into public.customers (id, full_name, phone, email, birthday, marketing_whatsapp, marketing_email, consent_at)
  values (
    new.id,
    coalesce(m->>'full_name', ''),
    coalesce(m->>'phone', ''),
    coalesce(new.email, ''),
    nullif(m->>'birthday', '')::date,
    coalesce((m->>'marketing_whatsapp')::boolean, false),
    coalesce((m->>'marketing_email')::boolean, false),
    case when (m->>'consent')::boolean then now() else null end
  ) on conflict (id) do nothing;
  select coalesce((value->>'welcome_points')::int, 0) into welcome from public.settings where key = 'loyalty';
  if coalesce(welcome, 0) > 0 then
    insert into public.loyalty_ledger (customer_id, points, reason, note) values (new.id, welcome, 'welcome', 'Welcome bonus');
  end if;
  return new;
end; $$;
drop trigger if exists on_auth_user_created_customer on auth.users;
create trigger on_auth_user_created_customer after insert on auth.users
  for each row execute function public.handle_new_customer();
