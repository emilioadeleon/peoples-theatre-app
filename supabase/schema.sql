-- ============================================================================
-- People's Theatre Seat Tracker — Supabase schema
-- Run this whole file once in Supabase Dashboard → SQL Editor → New query
-- ============================================================================

-- 1. Staff profiles (one row per authorized staff member, linked to Supabase Auth)
create table if not exists staff_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  role text not null default 'staff' check (role in ('staff', 'admin')),
  created_at timestamptz not null default now()
);

-- 2. Seats — one row per physical seat
create table if not exists seats (
  id text primary key,                         -- e.g. 'B5', 'S12'
  floor text not null check (floor in ('ground', 'mezzanine')),
  row_label text not null,
  seat_number int not null,
  price numeric(10,2),
  purchaser_name text,
  purchaser_contact text,
  status text not null default 'available' check (status in ('available', 'sold')),
  checked_in boolean not null default false,
  checked_in_at timestamptz,
  checked_in_by uuid references auth.users (id),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id)
);

create index if not exists seats_floor_idx on seats (floor);
create index if not exists seats_checked_in_idx on seats (checked_in);

-- 3. Keep updated_at fresh automatically
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists seats_set_updated_at on seats;
create trigger seats_set_updated_at
  before update on seats
  for each row execute function set_updated_at();

-- 4. Row Level Security — only authenticated staff (with a staff_profiles row)
--    may read or write seat data. There is no public/anonymous access.
alter table seats enable row level security;
alter table staff_profiles enable row level security;

drop policy if exists "staff can read seats" on seats;
create policy "staff can read seats" on seats
  for select
  using (exists (select 1 from staff_profiles p where p.id = auth.uid()));

drop policy if exists "staff can update seats" on seats;
create policy "staff can update seats" on seats
  for update
  using (exists (select 1 from staff_profiles p where p.id = auth.uid()));

drop policy if exists "staff can insert seats" on seats;
create policy "staff can insert seats" on seats
  for insert
  with check (exists (select 1 from staff_profiles p where p.id = auth.uid()));

drop policy if exists "staff can read own profile" on staff_profiles;
create policy "staff can read own profile" on staff_profiles
  for select
  using (id = auth.uid());

-- 5. Realtime — so every staff device sees check-ins the instant they happen
alter publication supabase_realtime add table seats;

-- ============================================================================
-- After running this file:
--   1. Go to Authentication → Users → Add user, for each staff member
--      (email + password). Copy their generated User UID.
--   2. Run one INSERT below per staff member (swap in their real UID/name):
--
--      insert into staff_profiles (id, full_name, role)
--      values ('paste-user-uid-here', 'Jane Doe', 'staff');
--
--   3. Then run the seed script (npm run seed) from the project root to
--      populate the `seats` table with every seat from the plan.
-- ============================================================================
