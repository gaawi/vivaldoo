-- VIVALDOO · initial schema (docs/spec.md → "Modelo de datos")
--
-- Access model:
--   * Public (anon + authenticated) can READ publishable data only:
--     venues, presenters, composers, events (not hidden), event_works,
--     picks, images with permission.
--   * Every write goes through the service role (server code, scrapers).
--     No insert/update/delete policies exist, so RLS blocks them for
--     anon and authenticated.
--   * Internal tables (sources, event_sources, review_queue, submissions,
--     leads, waitlist) have RLS on and no policies: service role only.
--   * Events are never deleted: status moves to 'unconfirmed' / 'cancelled'
--     / 'hidden' instead.

-- ---------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- sources: every website we collect from
-- ---------------------------------------------------------------------
create table public.sources (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name text not null,
  url text not null,
  method text not null
    check (method in ('api', 'ical', 'jsonld', 'html', 'ai', 'manual')),
  frequency text not null default 'daily',
  active boolean not null default true,
  last_run_at timestamptz,
  last_status text check (last_status in ('ok', 'empty', 'error')),
  last_error text,
  consecutive_failures integer not null default 0,
  event_count integer not null default 0,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- venues: buildings and halls (Zankel Hall has parent Carnegie Hall)
-- ---------------------------------------------------------------------
create table public.venues (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name text not null,
  parent_id bigint references public.venues (id),
  address text,
  neighborhood text,
  borough text,
  latitude numeric(9, 6),
  longitude numeric(9, 6),
  website text,
  capacity integer check (capacity > 0),
  -- big: 1000+ seats, mid, small: under 300. Derived by rule from capacity
  -- when known; can be set by hand.
  size text check (size in ('big', 'mid', 'small')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index venues_parent_id_idx on public.venues (parent_id);

-- ---------------------------------------------------------------------
-- presenters: organisers and ensembles
-- ---------------------------------------------------------------------
create table public.presenters (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name text not null,
  website text,
  kind text not null default 'institution'
    check (kind in ('institution', 'ensemble', 'school', 'church', 'other')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- composers
-- ---------------------------------------------------------------------
create table public.composers (
  id bigint generated always as identity primary key,
  slug text not null unique,
  full_name text not null,
  short_name text not null,
  birth_year smallint,
  death_year smallint,
  color text, -- filter circle colour, e.g. '#B23A2F'
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- events: the concerts. Visible title is "<headliner> at <venue>".
-- ---------------------------------------------------------------------
create table public.events (
  id bigint generated always as identity primary key,
  slug text not null unique,
  headliner text not null,
  starts_at timestamptz not null,
  ends_at timestamptz,
  venue_id bigint not null references public.venues (id),
  presenter_id bigint references public.presenters (id),
  -- [{ "name": "Yuja Wang", "role": "piano" }, ...]
  performers jsonb not null default '[]'::jsonb
    check (jsonb_typeof(performers) = 'array'),
  format text
    check (format in ('chamber', 'orchestra', 'opera', 'choral', 'recital', 'contemporary')),
  tags text[] not null default '{}', -- family, film, solo piano…
  price_min numeric(10, 2) check (price_min >= 0),
  price_max numeric(10, 2) check (price_max >= 0),
  is_free boolean not null default false,
  passport_seats integer not null default 0 check (passport_seats >= 0),
  ticket_url text,
  status text not null default 'scheduled'
    check (status in ('scheduled', 'unconfirmed', 'cancelled', 'hidden')),
  blurb text, -- our own short text, never copied from the source
  last_verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint events_price_range check (
    price_min is null or price_max is null or price_min <= price_max
  ),
  constraint events_time_range check (ends_at is null or ends_at > starts_at)
);
create index events_venue_id_idx on public.events (venue_id);
create index events_presenter_id_idx on public.events (presenter_id);
-- Calendar queries: upcoming visible events ordered by start time.
create index events_visible_starts_at_idx on public.events (starts_at)
  where status <> 'hidden';

-- ---------------------------------------------------------------------
-- event_works: the programme, work by work
-- ---------------------------------------------------------------------
create table public.event_works (
  id bigint generated always as identity primary key,
  event_id bigint not null references public.events (id) on delete cascade,
  position smallint not null check (position > 0),
  composer_id bigint references public.composers (id),
  composer_name text, -- as given by the source, when not linked yet
  title text, -- null for an "and more" row
  catalog text, -- BWV 1048, Op. 61…
  and_more boolean not null default false,
  unique (event_id, position),
  check (title is not null or and_more)
);
create index event_works_composer_id_idx on public.event_works (composer_id);

-- ---------------------------------------------------------------------
-- picks: the 5 weekly picks, chosen by hand
-- ---------------------------------------------------------------------
create table public.picks (
  id bigint generated always as identity primary key,
  week_start date not null, -- Monday of the week
  event_id bigint not null references public.events (id),
  position smallint not null check (position between 1 and 5),
  reason text,
  author text,
  created_at timestamptz not null default now(),
  unique (week_start, position),
  unique (week_start, event_id)
);
create index picks_event_id_idx on public.picks (event_id);

-- ---------------------------------------------------------------------
-- images: photos with recorded permission (docs/spec.md → Fotos y derechos)
-- ---------------------------------------------------------------------
create table public.images (
  id bigint generated always as identity primary key,
  event_id bigint references public.events (id),
  venue_id bigint references public.venues (id),
  url text not null,
  source_type text not null
    check (source_type in ('producer', 'press', 'agency', 'venue', 'stock', 'own')),
  credit text not null,
  permission boolean not null default false,
  permission_note text,
  granted_at timestamptz,
  created_at timestamptz not null default now(),
  check (num_nonnulls(event_id, venue_id) = 1),
  check (not permission or granted_at is not null)
);
create index images_event_id_idx on public.images (event_id);
create index images_venue_id_idx on public.images (venue_id);

-- ---------------------------------------------------------------------
-- event_sources: provenance of each event
-- ---------------------------------------------------------------------
create table public.event_sources (
  id bigint generated always as identity primary key,
  event_id bigint not null references public.events (id) on delete cascade,
  source_id bigint not null references public.sources (id),
  source_url text not null,
  external_id text not null,
  fetched_at timestamptz not null default now(),
  content_hash text not null,
  raw jsonb,
  unique (source_id, external_id)
);
create index event_sources_event_id_idx on public.event_sources (event_id);

-- ---------------------------------------------------------------------
-- review_queue: what needs human eyes
-- ---------------------------------------------------------------------
create table public.review_queue (
  id bigint generated always as identity primary key,
  kind text not null
    check (kind in ('duplicate', 'conflict', 'source_error', 'classification')),
  event_id bigint references public.events (id),
  related_event_id bigint references public.events (id),
  source_id bigint references public.sources (id),
  detail jsonb not null default '{}'::jsonb,
  status text not null default 'open'
    check (status in ('open', 'resolved', 'dismissed')),
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);
create index review_queue_open_idx on public.review_queue (created_at)
  where status = 'open';
create index review_queue_event_id_idx on public.review_queue (event_id);
create index review_queue_related_event_id_idx on public.review_queue (related_event_id);
create index review_queue_source_id_idx on public.review_queue (source_id);

-- ---------------------------------------------------------------------
-- submissions: concerts sent from /submit
-- ---------------------------------------------------------------------
create table public.submissions (
  id bigint generated always as identity primary key,
  payload jsonb not null, -- the concert as entered
  contact_name text not null,
  contact_email text not null,
  image_permission boolean not null default false,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  event_id bigint references public.events (id), -- set when approved
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
create index submissions_event_id_idx on public.submissions (event_id);

-- ---------------------------------------------------------------------
-- leads: contacts from /for-artists
-- ---------------------------------------------------------------------
create table public.leads (
  id bigint generated always as identity primary key,
  name text not null,
  email text not null,
  organization text,
  kind text check (kind in ('group', 'producer', 'tour', 'other')),
  message text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- waitlist: Passport waitlist
-- ---------------------------------------------------------------------
create table public.waitlist (
  id bigint generated always as identity primary key,
  email text not null,
  source_page text,
  created_at timestamptz not null default now()
);
create unique index waitlist_email_key on public.waitlist (lower(email));

-- ---------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------
create trigger sources_updated_at before update on public.sources
  for each row execute function public.set_updated_at();
create trigger venues_updated_at before update on public.venues
  for each row execute function public.set_updated_at();
create trigger presenters_updated_at before update on public.presenters
  for each row execute function public.set_updated_at();
create trigger composers_updated_at before update on public.composers
  for each row execute function public.set_updated_at();
create trigger events_updated_at before update on public.events
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------
alter table public.sources enable row level security;
alter table public.venues enable row level security;
alter table public.presenters enable row level security;
alter table public.composers enable row level security;
alter table public.events enable row level security;
alter table public.event_works enable row level security;
alter table public.picks enable row level security;
alter table public.images enable row level security;
alter table public.event_sources enable row level security;
alter table public.review_queue enable row level security;
alter table public.submissions enable row level security;
alter table public.leads enable row level security;
alter table public.waitlist enable row level security;

-- Public read of publishable data.
create policy "Public can read venues" on public.venues
  for select to anon, authenticated using (true);

create policy "Public can read presenters" on public.presenters
  for select to anon, authenticated using (true);

create policy "Public can read composers" on public.composers
  for select to anon, authenticated using (true);

create policy "Public can read visible events" on public.events
  for select to anon, authenticated using (status <> 'hidden');

create policy "Public can read works of visible events" on public.event_works
  for select to anon, authenticated using (
    exists (
      select 1 from public.events e
      where e.id = event_works.event_id and e.status <> 'hidden'
    )
  );

create policy "Public can read picks of visible events" on public.picks
  for select to anon, authenticated using (
    exists (
      select 1 from public.events e
      where e.id = picks.event_id and e.status <> 'hidden'
    )
  );

create policy "Public can read permitted images" on public.images
  for select to anon, authenticated using (permission);

-- Defence in depth: the public roles never write directly.
revoke insert, update, delete, truncate on all tables in schema public
  from anon, authenticated;
