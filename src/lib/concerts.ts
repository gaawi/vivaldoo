import { createPublicClient } from "@/lib/supabase/public";
import { addDays, NY_TZ } from "@/lib/format";

// One query shape for every concert view.
const CONCERT_SELECT = `
  id, slug, headliner, starts_at, ends_at, performers, format, tags,
  price_min, price_max, is_free, passport_seats, ticket_url, status, blurb,
  last_verified_at, source_url,
  venue:venues!events_venue_id_fkey (
    id, slug, name, size, address, neighborhood,
    parent:parent_id ( slug, name )
  ),
  presenter:presenters ( slug, name, website ),
  works:event_works ( position, title, catalog, detail, and_more, composer_name,
    composer:composers ( slug, full_name, short_name ) ),
  images:images!images_event_id_fkey ( url, credit )
`;

export type Format = "chamber" | "orchestra" | "opera" | "choral" | "recital" | "contemporary";
export type RoomSize = "big" | "mid" | "small";

export type Performer = { name: string; role?: string };

export type Work = {
  position: number;
  title: string | null;
  catalog: string | null;
  detail: string | null;
  and_more: boolean;
  composer_name: string | null;
  composer: { slug: string; full_name: string; short_name: string } | null;
};

export type Concert = {
  id: number;
  slug: string;
  headliner: string;
  startsAt: Date;
  endsAt: Date | null;
  performers: Performer[];
  format: Format | null;
  tags: string[];
  priceMin: number | null;
  priceMax: number | null;
  isFree: boolean;
  passportSeats: number;
  ticketUrl: string | null;
  status: "scheduled" | "unconfirmed" | "cancelled" | "hidden";
  blurb: string | null;
  lastVerifiedAt: Date | null;
  venue: {
    slug: string;
    name: string;
    size: RoomSize | null;
    address: string | null;
    neighborhood: string | null;
    parent: { slug: string; name: string } | null;
  };
  presenter: { slug: string; name: string; website: string | null } | null;
  works: Work[];
  sourceUrl: string | null;
  image: { url: string; credit: string } | null;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toConcert(row: any): Concert {
  return {
    id: row.id,
    slug: row.slug,
    headliner: row.headliner,
    startsAt: new Date(row.starts_at),
    endsAt: row.ends_at ? new Date(row.ends_at) : null,
    performers: Array.isArray(row.performers) ? row.performers : [],
    format: row.format,
    tags: row.tags ?? [],
    priceMin: row.price_min,
    priceMax: row.price_max,
    isFree: row.is_free,
    passportSeats: row.passport_seats,
    ticketUrl: row.ticket_url,
    status: row.status,
    blurb: row.blurb,
    lastVerifiedAt: row.last_verified_at ? new Date(row.last_verified_at) : null,
    venue: row.venue,
    presenter: row.presenter,
    works: [...(row.works ?? [])].sort((a: Work, b: Work) => a.position - b.position),
    sourceUrl: row.source_url ?? null,
    image: row.images?.[0] ?? null,
  };
}

/** UTC instant of midnight in New York at the start of a "YYYY-MM-DD" day. */
function nyMidnight(key: string): string {
  // New York is UTC-5 in winter and UTC-4 in summer; find the right offset.
  const probe = new Date(`${key}T12:00:00Z`);
  const tzName = new Intl.DateTimeFormat("en-US", { timeZone: NY_TZ, timeZoneName: "shortOffset" })
    .formatToParts(probe)
    .find((p) => p.type === "timeZoneName")?.value; // "GMT-5"
  const offset = Number(tzName?.replace("GMT", "") || "-5");
  const sign = offset <= 0 ? "-" : "+";
  const hh = String(Math.abs(offset)).padStart(2, "0");
  return new Date(`${key}T00:00:00${sign}${hh}:00`).toISOString();
}

/** Visible concerts starting on New York days [fromKey, toKey). */
export async function getConcertsBetween(fromKey: string, toKey: string): Promise<Concert[]> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("events")
    .select(CONCERT_SELECT)
    .gte("starts_at", nyMidnight(fromKey))
    .lt("starts_at", nyMidnight(toKey))
    .neq("status", "hidden")
    .order("starts_at");
  if (error) throw new Error(`concerts: ${error.message}`);
  return (data ?? []).map(toConcert);
}

export async function getConcertsOnDay(key: string) {
  return getConcertsBetween(key, addDays(key, 1));
}

export async function getConcert(slug: string): Promise<Concert | null> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("events")
    .select(CONCERT_SELECT)
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error(`concert: ${error.message}`);
  return data ? toConcert(data) : null;
}

export type Pick = { position: number; reason: string | null; concert: Concert };

/** The latest published week of picks: its first day and the five picks. */
export async function getLatestPicks(): Promise<{ weekStart: string; picks: Pick[] } | null> {
  const supabase = createPublicClient();
  const { data: latest, error: e1 } = await supabase
    .from("picks")
    .select("week_start")
    .order("week_start", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (e1) throw new Error(`picks: ${e1.message}`);
  if (!latest) return null;

  const { data, error } = await supabase
    .from("picks")
    .select(`position, reason, event:events ( ${CONCERT_SELECT} )`)
    .eq("week_start", latest.week_start)
    .order("position");
  if (error) throw new Error(`picks: ${error.message}`);

  return {
    weekStart: latest.week_start,
    picks: (data ?? [])
      .filter((p) => p.event)
      .map((p) => ({ position: p.position, reason: p.reason, concert: toConcert(p.event) })),
  };
}
