-- Run once in the Supabase SQL editor.
-- Row-level security is on with no policies, so only the server's secret key can read or write.

create table if not exists reports (
  id text primary key,
  workload jsonb not null,
  result jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists leads (
  id bigint generated always as identity primary key,
  report_id text not null references reports (id),
  kind text not null check (kind in ('report', 'call', 'price_alert')),
  email text not null,
  company text,
  role text,
  spend_band text,
  created_at timestamptz not null default now()
);

create table if not exists counters (
  key text primary key,
  used numeric not null,
  expires_at timestamptz not null
);

alter table reports enable row level security;
alter table leads enable row level security;
alter table counters enable row level security;

-- Adds to a counter only if the result stays within the limit. One statement,
-- so two simultaneous requests cannot both take the last slot.
create or replace function take_quota(p_key text, p_amount numeric, p_limit numeric, p_ttl_seconds int)
returns boolean
language plpgsql
set search_path = public
as $$
declare
  taken numeric;
begin
  if p_amount > p_limit then
    return false;
  end if;
  delete from counters where key = p_key and expires_at < now();
  insert into counters (key, used, expires_at)
  values (p_key, p_amount, now() + make_interval(secs => p_ttl_seconds))
  on conflict (key) do update set used = counters.used + excluded.used
    where counters.used + excluded.used <= p_limit
  returning used into taken;
  return taken is not null;
end;
$$;

revoke execute on function take_quota(text, numeric, numeric, int) from public, anon, authenticated;
grant execute on function take_quota(text, numeric, numeric, int) to service_role;
