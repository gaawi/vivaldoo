import { Suspense } from "react";
import { ConcertCard } from "@/components/ConcertCard";
import { ConcertRow } from "@/components/ConcertRow";
import { DayStrip } from "@/components/DayStrip";
import { PageFrame, SiteHeader } from "@/components/SiteHeader";
import { getConcertsBetween, getLatestPicks, type Concert } from "@/lib/concerts";
import { addDays, dayParts, formatKicker, formatShortDate, formatTime, nyDateKey } from "@/lib/format";

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <PageFrame>
      <SiteHeader />
      <Suspense fallback={<p className="text-small text-ink-muted">Loading this week…</p>}>
        <HomeContent searchParams={searchParams} />
      </Suspense>
    </PageFrame>
  );
}

async function HomeContent({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  const [{ day }, latest] = await Promise.all([searchParams, getLatestPicks()]);
  const today = nyDateKey(new Date());
  // The week on show is the latest week of picks (Thursday to Wednesday).
  const weekStart = latest?.weekStart ?? today;
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const requested = typeof day === "string" ? day : undefined;
  const selected = requested && days.includes(requested) ? requested : days.includes(today) ? today : weekStart;

  const week = await getConcertsBetween(weekStart, addDays(weekStart, 7));
  const dayList = week.filter((c) => nyDateKey(c.startsAt) === selected);
  const picks = latest?.picks ?? [];
  const label = (c: Concert, style: "long" | "short") => repeatLabel(c, week, style);

  const first = dayParts(weekStart);
  const last = dayParts(days[6]);
  const checked = latestCheck(dayList);

  return (
    <>
      {picks.length > 0 && (
        <section className="flex flex-col gap-4 md:gap-5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <h1 className="m-0 font-display text-[32px] font-normal leading-9 tracking-[-0.01em] md:text-display-l">
              this week&apos;s <span className="accent whitespace-nowrap">five picks.</span>
            </h1>
            <span className="max-w-[320px] text-[13px] text-ink-muted md:text-[15px] md:leading-[23px]">
              Chosen by musicians, {first.monthDay} to {last.day}. Real listings, checked on each presenter&apos;s site.
            </span>
          </div>

          {/* Mobile: carousel of all five */}
          <div className="no-scrollbar -mr-space-5 flex snap-x snap-mandatory gap-3 overflow-x-auto md:hidden">
            {picks.map((p) => (
              <ConcertCard key={p.position} concert={p.concert} variant="carousel" dateLabel={label(p.concert, "short")} position={p.position} total={picks.length} />
            ))}
          </div>

          {/* Desktop: #1 featured, then a row of four */}
          <div className="hidden flex-col gap-space-8 md:flex">
            <ConcertCard concert={picks[0].concert} variant="featured" dateLabel={label(picks[0].concert, "long")} note={picks[0].reason ?? picks[0].concert.blurb} />
            <div className="grid grid-cols-4 gap-space-5 pt-2">
              {picks.slice(1).map((p) => (
                <ConcertCard key={p.position} concert={p.concert} dateLabel={label(p.concert, "short")} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section id="everything" className="flex flex-col gap-3.5 pt-2 md:gap-[18px]">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="m-0 font-display text-[32px] font-normal leading-9 tracking-[-0.01em] md:text-[46px] md:leading-[50px]">
            and <span className="accent">everything else.</span>
          </h2>
          <span className="text-small text-ink-muted">
            {dayParts(selected).long} · real listings{checked ? ` · checked ${checked}` : ""}
          </span>
        </div>
        <DayStrip days={days} selected={selected} hrefFor={(d) => `/?day=${d}#everything`} />
        {dayList.length > 0 ? (
          <div className="flex flex-col">
            {dayList.map((c) => (
              <ConcertRow key={c.id} concert={c} />
            ))}
          </div>
        ) : (
          <p className="m-0 border-y border-line py-6 text-small text-ink-muted">No concerts listed for this day yet.</p>
        )}
      </section>
    </>
  );
}

/** "SAT 19 & SUN 20 · 2:00 PM" when the same concert repeats at the same time. */
function repeatLabel(c: Concert, week: Concert[], style: "long" | "short"): string {
  const same = week.filter(
    (o) => o.headliner === c.headliner && o.venue.slug === c.venue.slug && formatTime(o.startsAt) === formatTime(c.startsAt),
  );
  if (same.length < 2) return formatKicker(c.startsAt, style);
  const dates = same.map((o) => formatKicker(o.startsAt, style).split(" · ")[0]);
  return `${dates.join(" & ")} · ${formatTime(c.startsAt)}`.toUpperCase();
}

function latestCheck(list: Concert[]): string | null {
  const dates = list.map((c) => c.lastVerifiedAt).filter((d): d is Date => d != null);
  if (dates.length === 0) return null;
  const max = new Date(Math.max(...dates.map((d) => d.getTime())));
  return formatShortDate(max);
}
