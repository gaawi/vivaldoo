-- Public provenance line ("Source: carnegiehall.org · Verified Dec 14").
-- event_sources stays internal (it holds raw scraped data); the primary
-- source URL is copied here so the public pages can show it.
alter table public.events add column source_url text;

update public.events e
set source_url = s.source_url
from (
  select distinct on (event_id) event_id, source_url
  from public.event_sources
  order by event_id, fetched_at desc
) s
where s.event_id = e.id;
