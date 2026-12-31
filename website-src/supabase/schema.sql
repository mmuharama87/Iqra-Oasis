-- Iqra Island parent accounts and invitations. Run once in Supabase: SQL Editor > New query > paste > Run.
-- Only the website's server can read these tables; browsers get nothing. No children's data is stored.
create table if not exists iqra_families (
  email text primary key check (email = lower(email)),
  name text,
  pass text not null,
  paused boolean not null default false,
  source text not null default 'invited' check (source in ('invited','signed up')),
  v int not null default 1,
  invited_at timestamptz not null default now(),
  last_sign_in timestamptz
);
create table if not exists iqra_fails (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  email text not null,
  ip text
);
create index if not exists iqra_fails_at on iqra_fails (at desc);
alter table iqra_families enable row level security;
alter table iqra_fails enable row level security;
revoke all on table iqra_families, iqra_fails from anon, authenticated;
grant usage on schema public to service_role;
grant all on table iqra_families, iqra_fails to service_role;
grant usage, select on all sequences in schema public to service_role;
