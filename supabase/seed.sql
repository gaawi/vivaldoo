-- VIVALDOO · seed data: the real concerts of December 17–23, 2026 shown in
-- docs/design/reference. Only facts that appear in the mockups are stored;
-- unknown prices, capacities and coordinates stay null ("never invent").
-- Ticket links point to each presenter's site until the adapters fill in
-- the exact event pages.
--
-- Run once on an empty database (it stops if venues already exist).

do $$
begin
  if exists (select 1 from public.venues) then
    raise exception 'seed: database is not empty, aborting';
  end if;
end $$;

-- Venues ---------------------------------------------------------------
insert into public.venues (slug, name, address, neighborhood, borough, website, capacity, size) values
  ('carnegie-hall', 'Carnegie Hall', '881 Seventh Avenue, New York, NY 10019', 'Midtown', 'Manhattan', 'https://www.carnegiehall.org', null, null),
  ('lincoln-center', 'Lincoln Center', 'Lincoln Center Plaza, New York, NY 10023', 'Upper West Side', 'Manhattan', 'https://www.lincolncenter.org', null, null),
  ('david-geffen-hall', 'David Geffen Hall', '10 Lincoln Center Plaza, New York, NY 10023', 'Upper West Side', 'Manhattan', 'https://www.lincolncenter.org', 2200, 'big'),
  ('bargemusic', 'Bargemusic', 'Fulton Ferry Landing, Brooklyn, NY 11201', 'DUMBO', 'Brooklyn', 'https://www.bargemusic.org', null, 'small'),
  ('saint-thomas-church', 'Saint Thomas Church', '1 West 53rd Street, New York, NY 10019', 'Midtown', 'Manhattan', 'https://www.saintthomaschurch.org', null, null);

insert into public.venues (slug, name, parent_id, address, neighborhood, borough, website, capacity, size) values
  ('stern-auditorium', 'Stern Auditorium', (select id from public.venues where slug = 'carnegie-hall'),
   '881 Seventh Avenue, New York, NY 10019', 'Midtown', 'Manhattan', 'https://www.carnegiehall.org', 2804, 'big'),
  ('metropolitan-opera-house', 'Metropolitan Opera House', (select id from public.venues where slug = 'lincoln-center'),
   '30 Lincoln Center Plaza, New York, NY 10023', 'Upper West Side', 'Manhattan', 'https://www.metopera.org', 3800, 'big');

-- Presenters -----------------------------------------------------------
insert into public.presenters (slug, name, website, kind) values
  ('musica-sacra', 'Musica Sacra', 'https://musicasacrany.com', 'ensemble'),
  ('oratorio-society-of-new-york', 'Oratorio Society of New York', 'https://osny.org', 'ensemble'),
  ('bargemusic', 'Bargemusic', 'https://www.bargemusic.org', 'institution'),
  ('metropolitan-opera', 'Metropolitan Opera', 'https://www.metopera.org', 'institution'),
  ('saint-thomas-church', 'Saint Thomas Church Fifth Avenue', 'https://www.saintthomaschurch.org', 'church'),
  ('new-york-philharmonic', 'New York Philharmonic', 'https://nyphil.org', 'institution');

-- Composers (circle colours from the homepage mockup) -------------------
insert into public.composers (slug, full_name, short_name, birth_year, death_year, color) values
  ('bach', 'Johann Sebastian Bach', 'Bach', 1685, 1750, '#C8322B'),
  ('handel', 'George Frideric Handel', 'Handel', 1685, 1759, '#F8E3DF'),
  ('mozart', 'Wolfgang Amadeus Mozart', 'Mozart', 1756, 1791, '#C9A227'),
  ('beethoven', 'Ludwig van Beethoven', 'Beethoven', 1770, 1827, '#1C1B2E'),
  ('schubert', 'Franz Schubert', 'Schubert', 1797, 1828, '#9E2620'),
  ('britten', 'Benjamin Britten', 'Britten', 1913, 1976, '#FFFFFF'),
  ('glass', 'Philip Glass', 'Glass', 1937, null, '#5E5A6B'),
  ('manfredini', 'Francesco Manfredini', 'Manfredini', 1684, 1762, null),
  ('lauridsen', 'Morten Lauridsen', 'Lauridsen', 1943, null, null),
  ('esmail', 'Reena Esmail', 'Esmail', 1983, null, null),
  ('elgar', 'Edward Elgar', 'Elgar', 1857, 1934, null),
  ('leopold-mozart', 'Leopold Mozart', 'Leopold Mozart', 1719, 1787, null),
  ('grandjany', 'Marcel Grandjany', 'Grandjany', 1891, 1975, null),
  ('oquin', 'Wayne Oquin', 'Oquin', 1977, null, null),
  ('john-williams', 'John Williams', 'John Williams', 1932, null, null);

-- Sources: one manual source per presenter site until adapters exist ----
insert into public.sources (slug, name, url, method, active, notes) values
  ('musicasacrany', 'Musica Sacra', 'https://musicasacrany.com', 'manual', false, 'Seed from design reference'),
  ('osny', 'Oratorio Society of New York', 'https://osny.org', 'manual', false, 'Seed from design reference'),
  ('bargemusic', 'Bargemusic', 'https://www.bargemusic.org', 'manual', false, 'Seed from design reference'),
  ('metopera', 'Metropolitan Opera', 'https://www.metopera.org', 'manual', false, 'Seed from design reference'),
  ('saintthomaschurch', 'Saint Thomas Church', 'https://www.saintthomaschurch.org', 'manual', false, 'Seed from design reference'),
  ('nyphil', 'New York Philharmonic', 'https://nyphil.org', 'manual', false, 'Seed from design reference');

-- Events ---------------------------------------------------------------
-- Helper view of the rows to insert, so slugs and lookups stay readable.
with e (slug, headliner, starts_at, venue, presenter, performers, format, tags, price_min, price_max, ticket_url, blurb) as (
  values
  ('musica-sacra-carnegie-hall-2026-12-17', 'Musica Sacra', timestamptz '2026-12-17 19:30 America/New_York',
   'stern-auditorium', 'musica-sacra', '[{"name":"Kent Tritle","role":"conductor"}]'::jsonb,
   'choral', '{}'::text[], 22.50, 130.00, 'https://musicasacrany.com',
   'Britten''s carols with solo harp, two trumpets in Manfredini, and a Handel coronation anthem to close.'),
  ('metropolitan-opera-magic-flute-2026-12-17', 'Metropolitan Opera', timestamptz '2026-12-17 19:00 America/New_York',
   'metropolitan-opera-house', 'metropolitan-opera', '[]'::jsonb,
   'opera', '{}'::text[], null, null, 'https://www.metopera.org', null),
  ('metropolitan-opera-magic-flute-2026-12-19', 'Metropolitan Opera', timestamptz '2026-12-19 13:00 America/New_York',
   'metropolitan-opera-house', 'metropolitan-opera', '[]'::jsonb,
   'opera', '{}'::text[], null, null, 'https://www.metopera.org', null),
  ('saint-thomas-choir-christmas-2026-12-17', 'Saint Thomas Choir', timestamptz '2026-12-17 17:30 America/New_York',
   'saint-thomas-church', 'saint-thomas-church', '[]'::jsonb,
   'choral', '{Family}'::text[], null, null, 'https://www.saintthomaschurch.org', null),
  ('saint-thomas-choir-christmas-2026-12-19', 'Saint Thomas Choir', timestamptz '2026-12-19 12:00 America/New_York',
   'saint-thomas-church', 'saint-thomas-church', '[]'::jsonb,
   'choral', '{Family,"1 hour"}'::text[], null, null, 'https://www.saintthomaschurch.org', null),
  ('new-york-philharmonic-harry-potter-2026-12-17', 'New York Philharmonic', timestamptz '2026-12-17 19:30 America/New_York',
   'david-geffen-hall', 'new-york-philharmonic', '[]'::jsonb,
   'orchestra', '{Film}'::text[], null, null, 'https://nyphil.org', null),
  ('steven-beck-goldberg-2026-12-19', 'Steven Beck', timestamptz '2026-12-19 14:00 America/New_York',
   'bargemusic', 'bargemusic', '[{"name":"Steven Beck","role":"piano"}]'::jsonb,
   'chamber', '{"Solo piano"}'::text[], null, null, 'https://www.bargemusic.org', null),
  ('steven-beck-goldberg-2026-12-20', 'Steven Beck', timestamptz '2026-12-20 14:00 America/New_York',
   'bargemusic', 'bargemusic', '[{"name":"Steven Beck","role":"piano"}]'::jsonb,
   'chamber', '{"Solo piano"}'::text[], null, null, 'https://www.bargemusic.org', null),
  ('oratorio-society-messiah-2026-12-21', 'Oratorio Society of New York', timestamptz '2026-12-21 19:00 America/New_York',
   'stern-auditorium', 'oratorio-society-of-new-york',
   '[{"name":"Zetlan","role":"soloist"},{"name":"Moody","role":"soloist"},{"name":"Giebler","role":"soloist"},{"name":"Woody","role":"soloist"}]'::jsonb,
   'choral', '{}'::text[], null, null, 'https://osny.org', null)
)
insert into public.events
  (slug, headliner, starts_at, venue_id, presenter_id, performers, format, tags,
   price_min, price_max, ticket_url, blurb, status, last_verified_at)
select e.slug, e.headliner, e.starts_at, v.id, p.id, e.performers, e.format, e.tags,
       e.price_min, e.price_max, e.ticket_url, e.blurb, 'scheduled',
       timestamptz '2026-12-17 09:00 America/New_York'
from e
join public.venues v on v.slug = e.venue
join public.presenters p on p.slug = e.presenter;

-- Programmes -----------------------------------------------------------
with w (event, position, composer, composer_name, title, catalog, detail, and_more) as (
  values
  ('musica-sacra-carnegie-hall-2026-12-17', 1, 'britten', null, 'A Ceremony of Carols', null, null, false),
  ('musica-sacra-carnegie-hall-2026-12-17', 2, 'manfredini', null, 'Concerto for Two Trumpets', null, null, false),
  ('musica-sacra-carnegie-hall-2026-12-17', 3, 'lauridsen', null, 'O Magnum Mysterium', null, null, false),
  ('musica-sacra-carnegie-hall-2026-12-17', 4, 'esmail', null, 'The unexpected early hour', null, null, false),
  ('musica-sacra-carnegie-hall-2026-12-17', 5, 'elgar', null, 'The Snow', null, null, false),
  ('musica-sacra-carnegie-hall-2026-12-17', 6, 'leopold-mozart', null, 'Sleigh Ride', null, null, false),
  ('musica-sacra-carnegie-hall-2026-12-17', 7, 'handel', null, 'The King Shall Rejoice', null, null, false),
  -- Grandjany and Oquin are on the programme but the works are not named.
  ('musica-sacra-carnegie-hall-2026-12-17', 8, 'grandjany', null, null, null, null, true),
  ('musica-sacra-carnegie-hall-2026-12-17', 9, 'oquin', null, null, null, null, true),

  ('metropolitan-opera-magic-flute-2026-12-17', 1, 'mozart', null, 'The Magic Flute', null, 'holiday version in English', false),
  ('metropolitan-opera-magic-flute-2026-12-19', 1, 'mozart', null, 'The Magic Flute', null, 'holiday version in English', false),

  ('saint-thomas-choir-christmas-2026-12-17', 1, null, null, 'Christmas on Fifth Avenue', null, 'carols, winter favorites and sing-along hymns', false),
  ('saint-thomas-choir-christmas-2026-12-19', 1, null, null, 'Christmas on Fifth Avenue', null, 'carols, winter favorites and sing-along hymns', false),

  ('new-york-philharmonic-harry-potter-2026-12-17', 1, 'john-williams', null, 'Harry Potter and the Sorcerer''s Stone', null, 'live to film', false),

  ('steven-beck-goldberg-2026-12-19', 1, 'bach', null, 'Goldberg Variations', 'BWV 988', null, false),
  ('steven-beck-goldberg-2026-12-20', 1, 'bach', null, 'Goldberg Variations', 'BWV 988', null, false),

  ('oratorio-society-messiah-2026-12-21', 1, 'handel', null, 'Messiah', null, 'complete', false)
)
insert into public.event_works (event_id, position, composer_id, composer_name, title, catalog, detail, and_more)
select ev.id, w.position, c.id, w.composer_name, w.title, w.catalog, w.detail, w.and_more
from w
join public.events ev on ev.slug = w.event
left join public.composers c on c.slug = w.composer;

-- Provenance -----------------------------------------------------------
insert into public.event_sources (event_id, source_id, source_url, external_id, fetched_at, content_hash)
select ev.id, s.id, s.url, 'seed:' || ev.slug, ev.last_verified_at, md5(ev.slug)
from public.events ev
join public.presenters p on p.id = ev.presenter_id
join public.sources s on s.url = p.website;

-- This week's five picks (week of Thursday, December 17) ----------------
insert into public.picks (week_start, event_id, position, reason, author)
select date '2026-12-17', ev.id, x.position, x.reason, 'VIVALDOO'
from (values
  ('musica-sacra-carnegie-hall-2026-12-17', 1,
   'Britten''s carols with solo harp, two trumpets in Manfredini, and a Handel coronation anthem to close.'),
  ('oratorio-society-messiah-2026-12-21', 2, null),
  ('steven-beck-goldberg-2026-12-19', 3, null),
  ('metropolitan-opera-magic-flute-2026-12-19', 4, null),
  ('saint-thomas-choir-christmas-2026-12-19', 5, null)
) as x (slug, position, reason)
join public.events ev on ev.slug = x.slug;

-- Public source line (see migration 20261225130000_events_source_url).
update public.events e set source_url = s.source_url
from public.event_sources s where s.event_id = e.id;
