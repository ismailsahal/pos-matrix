-- ── POS Comparison Matrix — Supabase Schema ──────────────────────────────
-- Run this in the Supabase SQL editor to set up the database.

-- POS Systems
create table if not exists pos_systems (
  id            uuid    default gen_random_uuid() primary key,
  name          text    not null,
  notebooklm_url text,
  created_at    timestamptz default now()
);

-- Features (rows of the comparison matrix)
create table if not exists features (
  id            uuid    default gen_random_uuid() primary key,
  name          text    not null,
  value_type    text    not null check (value_type in ('score', 'boolean')),
  description   text,
  display_order integer default 0,
  created_at    timestamptz default now()
);

-- Feature values per system (cells of the matrix)
create table if not exists feature_values (
  id            uuid    default gen_random_uuid() primary key,
  system_id     uuid    references pos_systems(id) on delete cascade,
  feature_id    uuid    references features(id)    on delete cascade,
  score         numeric(3,1),      -- used when value_type = 'score'
  boolean_value boolean,           -- used when value_type = 'boolean'
  details       text,              -- shown in expanded row view
  unique (system_id, feature_id)
);

-- Business verticals (filter buttons above the matrix)
create table if not exists verticals (
  id            uuid    default gen_random_uuid() primary key,
  name          text    not null,
  created_at    timestamptz default now()
);

-- Which features are prioritised for each vertical
create table if not exists vertical_feature_priorities (
  vertical_id   uuid    references verticals(id) on delete cascade,
  feature_id    uuid    references features(id)  on delete cascade,
  priority_rank integer not null default 1,
  primary key (vertical_id, feature_id)
);

-- Which systems are recommended for each vertical
create table if not exists vertical_system_priorities (
  vertical_id   uuid    references verticals(id)    on delete cascade,
  system_id     uuid    references pos_systems(id)  on delete cascade,
  priority_rank integer not null default 1,
  primary key (vertical_id, system_id)
);

-- ── Row Level Security ─────────────────────────────────────────────────────
-- Public read + write (no auth required, as intended for this project)

alter table pos_systems                 enable row level security;
alter table features                    enable row level security;
alter table feature_values              enable row level security;
alter table verticals                   enable row level security;
alter table vertical_feature_priorities enable row level security;
alter table vertical_system_priorities  enable row level security;

-- Allow anyone to read and write all tables
create policy "public_all" on pos_systems                 for all using (true) with check (true);
create policy "public_all" on features                    for all using (true) with check (true);
create policy "public_all" on feature_values              for all using (true) with check (true);
create policy "public_all" on verticals                   for all using (true) with check (true);
create policy "public_all" on vertical_feature_priorities for all using (true) with check (true);
create policy "public_all" on vertical_system_priorities  for all using (true) with check (true);
