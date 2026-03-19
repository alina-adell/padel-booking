-- ============================================================
-- Padel Booking — Supabase schema
-- Run this in the Supabase SQL Editor (supabase.com → SQL Editor)
-- ============================================================

-- 1. Urbanizations (multi-tenant)
create table if not exists urbanizations (
  id        uuid primary key default gen_random_uuid(),
  name      text not null,
  slug      text unique not null,  -- used in URL: /panorama-mar
  tg_chat_id text,                 -- Telegram group ID for security notifications
  photo_url text                   -- URL to the header background photo
);

-- 2. Courts (one urbanization can have multiple courts)
create table if not exists courts (
  id     uuid primary key default gen_random_uuid(),
  urb_id uuid references urbanizations(id) on delete cascade not null,
  name   text not null
);

-- 3. Bookings
create table if not exists bookings (
  id               uuid primary key default gen_random_uuid(),
  court_id         uuid references courts(id) on delete cascade not null,
  booking_date     date not null,
  time_slot        text not null,                              -- "08:00", "09:00", etc.
  apartment_number text not null,
  created_at       timestamptz default now() not null,
  constraint bookings_unique_slot unique (court_id, booking_date, time_slot)
);

-- ============================================================
-- Seed data: Panorama Mar
-- ============================================================
insert into urbanizations (name, slug, photo_url)
values (
  'Panorama Mar (Punta Prima)',
  'panorama-mar',
  null  -- replace with your photo URL after upload
)
on conflict (slug) do nothing;

insert into courts (urb_id, name)
select id, 'Корт 1'
from urbanizations where slug = 'panorama-mar'
on conflict do nothing;

-- ============================================================
-- Row Level Security (RLS)
-- ============================================================

-- Enable RLS on all tables
alter table urbanizations enable row level security;
alter table courts enable row level security;
alter table bookings enable row level security;

-- Anyone can READ urbanizations and courts (public)
drop policy if exists "Public read urbanizations" on urbanizations;
create policy "Public read urbanizations"
  on urbanizations for select using (true);

drop policy if exists "Public read courts" on courts;
create policy "Public read courts"
  on courts for select using (true);

-- Anyone can READ bookings (to see availability)
drop policy if exists "Public read bookings" on bookings;
create policy "Public read bookings"
  on bookings for select using (true);

-- Anyone can INSERT bookings (residents book without auth)
drop policy if exists "Anyone can book" on bookings;
create policy "Anyone can book"
  on bookings for insert with check (true);

-- Only authenticated staff can DELETE bookings
drop policy if exists "Staff can delete bookings" on bookings;
create policy "Staff can delete bookings"
  on bookings for delete
  using (auth.role() = 'authenticated');

-- ============================================================
-- Database Webhook for Telegram notifications
-- After schema is set up, go to:
--   Supabase Dashboard → Database → Webhooks → Create webhook
--   Table: bookings | Event: INSERT
--   URL: <your supabase project url>/functions/v1/notify-telegram
-- ============================================================
