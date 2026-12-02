-- Aprende: child profiles and their learning history.
-- All access goes through the Next.js server with the secret key. RLS is on with no policies,
-- so the public (anon/publishable) key can read or write nothing.

create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(btrim(name)) between 1 and 30),
  created_at timestamptz not null default now()
);

-- Per-item totals that decide what comes up in practice (old localStorage key aprende.v1).
create table public.item_progress (
  profile_id uuid not null references public.profiles (id) on delete cascade,
  pid text not null check (length(pid) between 1 and 200),
  seen integer not null default 0 check (seen >= 0),
  missed integer not null default 0 check (missed >= 0),
  last date,
  primary key (profile_id, pid),
  check (missed <= seen)
);

-- Dated answer log for Mis resultados (old aprende.log.v1). src: 'p' practice, 'e' exam.
create table public.answer_events (
  id bigint generated always as identity primary key,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  pid text not null check (length(pid) between 1 and 200),
  ok boolean not null,
  src char(1) not null check (src in ('p', 'e'))
);
create index answer_events_profile_day on public.answer_events (profile_id, day);

-- Finished exams (old aprende.examenes.v1). `answers` keeps what the report needs to reopen.
create table public.exams (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  topics text[] not null,
  points integer not null check (points >= 0),
  max integer not null check (max >= 0),
  nota integer not null check (nota between 0 and 100),
  answers jsonb not null check (jsonb_typeof(answers) = 'array'),
  created_at timestamptz not null default now(),
  check (points <= max)
);
create index exams_profile_day on public.exams (profile_id, day);

alter table public.profiles enable row level security;
alter table public.item_progress enable row level security;
alter table public.answer_events enable row level security;
alter table public.exams enable row level security;

-- Records a batch of answers atomically: bumps item_progress and appends to answer_events.
-- p_rows: [{ "pid": text, "ok": bool, "src": "p"|"e", "day": "YYYY-MM-DD" }, …]
create function public.record_answers(p_profile uuid, p_rows jsonb)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if jsonb_typeof(p_rows) <> 'array' then
    raise exception 'p_rows must be an array';
  end if;

  insert into public.answer_events (profile_id, day, pid, ok, src)
  select p_profile, (r->>'day')::date, r->>'pid', (r->>'ok')::boolean, r->>'src'
  from jsonb_array_elements(p_rows) r;

  insert into public.item_progress as ip (profile_id, pid, seen, missed, last)
  select p_profile, r->>'pid', count(*),
         count(*) filter (where not (r->>'ok')::boolean),
         max((r->>'day')::date)
  from jsonb_array_elements(p_rows) r
  group by r->>'pid'
  on conflict (profile_id, pid) do update
    set seen = ip.seen + excluded.seen,
        missed = ip.missed + excluded.missed,
        last = greatest(ip.last, excluded.last);
end;
$$;

revoke all on function public.record_answers(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.record_answers(uuid, jsonb) to service_role;
