-- Abyss Agent — persistence schema
-- Run once against the Supabase Postgres database (see src/migrate.ts).

create table if not exists deployers (
  wallet              text primary key,
  first_seen_at       timestamptz not null default now(),
  last_launch_at      timestamptz not null default now(),
  launches_count      integer not null default 0,
  final_stretch_count integer not null default 0,
  migrated_count      integer not null default 0
);

-- creator/bonding_curve_key are nullable: a migration event can arrive for a
-- token whose creation we never saw (e.g. it launched before the agent was
-- running), and we still want to record the dive.
create table if not exists tokens (
  mint              text primary key,
  creator           text references deployers(wallet),
  bonding_curve_key text,
  symbol            text,
  name              text,
  created_at        timestamptz not null default now(),
  final_stretch_at  timestamptz,
  migrated_at       timestamptz
);

-- Relax constraints for anyone re-running this against a database created
-- before creator/bonding_curve_key were made nullable.
alter table tokens alter column creator drop not null;
alter table tokens alter column bonding_curve_key drop not null;

create index if not exists tokens_creator_idx on tokens (creator);

-- One row per dive (a token can appear twice: final_stretch, then migrated).
create table if not exists dives (
  id               bigint generated always as identity primary key,
  mint             text not null references tokens(mint),
  stage            text not null check (stage in ('final_stretch', 'migrated')),
  top10_supply_pct numeric,
  signals          jsonb not null default '{}'::jsonb,
  level            text check (level in ('surface', 'twilight', 'midnight', 'abyss')),
  report           text,
  ruleset_version  text,
  created_at       timestamptz not null default now(),
  unique (mint, stage)
);

create index if not exists dives_mint_idx on dives (mint);
create index if not exists dives_created_at_idx on dives (created_at desc);

-- Follow-up outcomes for the Ledger (+24h / +7d / +30d). Populated later by
-- a scheduled job, not by the detection agent itself.
create table if not exists follow_ups (
  id          bigint generated always as identity primary key,
  dive_id     bigint not null references dives(id),
  checkpoint  text not null check (checkpoint in ('24h', '7d', '30d')),
  outcome     jsonb not null default '{}'::jsonb,
  checked_at  timestamptz not null default now(),
  unique (dive_id, checkpoint)
);
