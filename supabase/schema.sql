-- dompetku schema — run once in the Supabase SQL editor.
-- Assumes a fresh project with no existing `profiles`/`categories`/`transactions` tables.

create table profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null,
  avatar_url text,
  created_at timestamptz not null default now()
);

create table categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  icon text,
  color text,
  is_default boolean not null default false,
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now()
);

-- Expression-based uniqueness (case-insensitive name) needs an index, not a
-- table constraint — `unique (...)` constraints only accept column names.
create unique index categories_name_lower_idx on categories (lower(name));

create table transactions (
  id uuid primary key default gen_random_uuid(),
  amount numeric(14, 2) not null check (amount > 0),
  category_id uuid not null references categories (id) on delete restrict,
  occurred_on date not null,
  note text not null,
  created_by uuid not null references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index transactions_occurred_on_idx on transactions (occurred_on desc);
create index transactions_category_id_idx on transactions (category_id);
create index transactions_created_by_idx on transactions (created_by);

create function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger transactions_set_updated_at
  before update on transactions
  for each row
  execute function set_updated_at();

alter table profiles enable row level security;
alter table categories enable row level security;
alter table transactions enable row level security;

-- Shared household ledger: any authenticated user (there are only ever 2) can
-- see and edit everything. `created_by` is for attribution only, not access
-- control — do not scope these policies by row ownership.
create policy "authenticated read profiles" on profiles
  for select to authenticated using (true);
create policy "authenticated manage own profile" on profiles
  for update to authenticated using (auth.uid() = id);

create policy "authenticated full access categories" on categories
  for all to authenticated using (true) with check (true);

create policy "authenticated full access transactions" on transactions
  for all to authenticated using (true) with check (true);

-- Default categories shared by both household members.
-- First 8 colors are the validated categorical palette (fixed order, not
-- cycled); the remaining 5 are extended hues chosen to stay visually
-- distinct from those 8 (category names are always shown as a label
-- alongside the color, so identity never depends on color alone).
insert into categories (name, icon, color, is_default) values
  ('Amenities', 'Building2', '#2a78d6', true),
  ('Baby', 'Baby', '#eb6834', true),
  ('Cicilan', 'CreditCard', '#1baf7a', true),
  ('Entertain', 'Clapperboard', '#eda100', true),
  ('Food', 'UtensilsCrossed', '#e87ba4', true),
  ('Home', 'Home', '#008300', true),
  ('Other', 'MoreHorizontal', '#4a3aa7', true),
  ('Saving', 'PiggyBank', '#e34948', true),
  ('Sedekah', 'HandHeart', '#0d9488', true),
  ('Shopping', 'ShoppingCart', '#6366f1', true),
  ('Skin Care', 'Sparkles', '#db2777', true),
  ('Transport', 'Car', '#92400e', true),
  ('Useless', 'Ban', '#71717a', true);

-- After creating the 2 auth accounts in the dashboard (Authentication > Users),
-- run this for each one to populate their profile:
-- insert into profiles (id, display_name) values ('<auth-user-uuid>', 'Nama Tampilan');
