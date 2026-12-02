-- Vala Rent a Car: schema
-- Rule that matters most: a car can never have two active bookings that overlap.
-- It is enforced by the database (exclusion constraint), so two people booking the same car at the
-- same moment cannot both succeed, whatever happens in the app.

create extension if not exists btree_gist;

create table if not exists settings (
  key   text primary key,
  value jsonb not null
);

-- every text on the public site, editable from the admin panel, in three languages
create table if not exists content (
  key text primary key,
  sq  text not null default '',
  en  text not null default '',
  de  text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists locations (
  id      serial primary key,
  slug    text unique not null,
  name_sq text not null, name_en text not null, name_de text not null,
  address text not null default '',
  fee     numeric(10,2) not null default 0,     -- delivery / airport fee, charged once
  active  boolean not null default true,
  sort    int not null default 0
);

create table if not exists cars (
  id           serial primary key,
  slug         text unique not null,
  make         text not null,
  model        text not null,
  year         int not null,
  category     text not null check (category in ('economy','compact','suv','van','premium')),
  seats        int not null default 5,
  doors        int not null default 5,
  bags         int not null default 2,
  transmission text not null check (transmission in ('manual','automatic')),
  fuel         text not null check (fuel in ('petrol','diesel','hybrid','electric')),
  daily_price  numeric(10,2) not null check (daily_price > 0),
  deposit      numeric(10,2) not null default 200,
  min_age      int not null default 21,
  image_url    text,                              -- uploaded photo; if empty the site draws an illustration
  desc_sq text not null default '', desc_en text not null default '', desc_de text not null default '',
  active       boolean not null default true,
  sort         int not null default 0,
  created_at   timestamptz not null default now()
);

-- price multiplier for date ranges (e.g. summer +30%)
create table if not exists seasons (
  id         serial primary key,
  name       text not null,
  start_date date not null,
  end_date   date not null,
  multiplier numeric(4,2) not null check (multiplier > 0),
  check (end_date >= start_date)
);

-- longer rentals cost less per day
create table if not exists duration_discounts (
  min_days int primary key check (min_days > 1),
  percent  numeric(5,2) not null check (percent > 0 and percent < 90)
);

create table if not exists extras (
  id      serial primary key,
  code    text unique not null,
  name_sq text not null, name_en text not null, name_de text not null,
  price   numeric(10,2) not null,
  per     text not null check (per in ('day','rental')),
  max_qty int not null default 1,
  active  boolean not null default true,
  sort    int not null default 0
);

do $$ begin
  create type booking_status as enum ('pending','confirmed','picked_up','returned','cancelled','no_show','blocked');
exception when duplicate_object then null; end $$;

create table if not exists bookings (
  id             uuid primary key default gen_random_uuid(),
  ref            text unique not null,                 -- shown to the customer, e.g. VA-7K3Q9
  manage_token   text not null,                        -- secret part of the customer's private link
  car_id         int not null references cars(id),
  pickup_loc     int references locations(id),
  return_loc     int references locations(id),
  pickup_at      timestamptz not null,
  return_at      timestamptz not null,
  period         tstzrange not null,                   -- [pickup, return + cleaning buffer)
  status         booking_status not null default 'pending',
  -- customer (empty for maintenance blocks)
  first_name text not null default '', last_name text not null default '',
  email text not null default '', phone text not null default '',
  country text not null default '', birth_date date, license_no text not null default '',
  flight_no text not null default '', notes text not null default '',
  lang           text not null default 'sq' check (lang in ('sq','en','de')),
  -- price as quoted at booking time (prices can change later; the booking keeps its own)
  days           int not null default 0,
  base_total     numeric(10,2) not null default 0,
  extras_total   numeric(10,2) not null default 0,
  discount_total numeric(10,2) not null default 0,
  location_fees  numeric(10,2) not null default 0,
  total          numeric(10,2) not null default 0,
  deposit        numeric(10,2) not null default 0,
  admin_note     text not null default '',
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  check (return_at > pickup_at),
  exclude using gist (car_id with =, period with &&)
    where (status in ('pending','confirmed','picked_up','blocked'))
);
create index if not exists bookings_period_idx on bookings using gist (period);
create index if not exists bookings_created_idx on bookings (created_at desc);

create table if not exists booking_extras (
  booking_id uuid references bookings(id) on delete cascade,
  extra_id   int references extras(id),
  qty        int not null check (qty > 0),
  unit_price numeric(10,2) not null,
  line_total numeric(10,2) not null,
  primary key (booking_id, extra_id)
);

create table if not exists admins (
  id            serial primary key,
  email         text unique not null,
  name          text not null default '',
  password_hash text not null,
  role          text not null default 'owner' check (role in ('owner','staff')),
  created_at    timestamptz not null default now()
);

-- failed logins, to slow down password guessing
create table if not exists login_attempts (
  email text not null,
  at    timestamptz not null default now()
);
create index if not exists login_attempts_idx on login_attempts (email, at desc);

-- simple audit trail of what the owner changed
create table if not exists activity (
  id       bigserial primary key,
  admin_id int references admins(id),
  action   text not null,
  detail   text not null default '',
  at       timestamptz not null default now()
);

-- car photos uploaded from the admin panel (resized in the browser first), served from /img/<id>
create table if not exists images (
  id         uuid primary key default gen_random_uuid(),
  mime       text not null,
  data       bytea not null,
  created_at timestamptz not null default now()
);
