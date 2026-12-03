begin;
create table public.rsvps (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(btrim(name)) between 1 and 100),
  attendance text not null check (attendance in ('yes', 'no')),
  guests integer not null,
  message text not null default '' check (char_length(message) <= 1000),
  constraint rsvps_guests_check check (
    (attendance = 'yes' and guests between 1 and 5)
    or (attendance = 'no' and guests = 0)
  )
);
alter table public.rsvps enable row level security;
revoke all on public.rsvps from anon, authenticated;
grant insert on public.rsvps to service_role;
commit;
