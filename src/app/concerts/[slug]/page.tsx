import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ButtonLink } from "@/components/Button";
import { ConcertTags, ConcertTitle, Program } from "@/components/ConcertParts";
import { PageFrame, SiteHeader } from "@/components/SiteHeader";
import { getConcert } from "@/lib/concerts";
import { conductor, roomName, titleVenue } from "@/lib/concert-display";
import { formatDateLine, formatPriceRange, formatShortDate, sourceDomain } from "@/lib/format";
import { concertImage } from "@/lib/images";

export default function ConcertPage({ params }: PageProps<"/concerts/[slug]">) {
  return (
    <Suspense fallback={<PageFrame><SiteHeader /><p className="text-small text-ink-muted">Loading…</p></PageFrame>}>
      <Concert params={params} />
    </Suspense>
  );
}

async function Concert({ params }: { params: PageProps<"/concerts/[slug]">["params"] }) {
  const { slug } = await params;
  const concert = await getConcert(slug);
  if (!concert) notFound();

  const img = concertImage(concert);
  const range = formatPriceRange(concert.priceMin, concert.priceMax);
  const room = roomName(concert);
  const cond = conductor(concert);
  const domain = sourceDomain(concert.sourceUrl);
  const ticketHref = concert.ticketUrl ?? concert.presenter?.website ?? null;

  return (
    <>
      {/* Desktop keeps the site header; mobile uses the photo header from the app design. */}
      <div className="hidden md:block">
        <PageFrame>
          <SiteHeader />
        </PageFrame>
      </div>

      <main className="mx-auto w-full max-w-content pb-28 md:grid md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-space-8 md:px-space-10 md:pb-16">
        <div className="relative h-[250px] md:h-auto md:self-start">
          <Image src={img.src} alt={img.alt} width={1200} height={900} sizes="(min-width: 768px) 600px, 100vw" priority className="block size-full object-cover md:aspect-[4/3] md:h-auto md:rounded-xl" />
          <Link href="/" aria-label="Back" className="absolute left-4 top-11 flex size-10 items-center justify-center rounded-full bg-paper text-ink md:hidden">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
          </Link>
          <span className="absolute bottom-2.5 right-3 text-[10px] text-paper opacity-85 [text-shadow:0_0_4px_rgba(0,0,0,0.5)]">{img.credit}</span>
        </div>

        <div className="flex flex-col gap-2.5 px-space-5 pt-[18px] md:px-0 md:pt-0">
          <ConcertTags concert={concert} />
          <ConcertTitle as="h1" concert={concert} className="text-[30px] leading-[33px] md:text-concert-title-l" />
          <span className="text-[15px] text-ink-muted">
            {formatDateLine(concert.startsAt)}
            {room ? ` · ${room}` : ""}
          </span>
          {concert.status === "cancelled" && <span className="font-medium text-velvet-deep">This concert has been cancelled.</span>}
          {concert.blurb && <p className="m-0 text-[15px] leading-[23px] text-ink-muted">{concert.blurb}</p>}

          <div className="mt-1 flex items-baseline justify-between">
            <span className="font-display text-[22px]"><span className="accent">the program</span></span>
            {cond && <span className="text-[12px] text-ink-muted">{cond}, conductor</span>}
          </div>
          <Program concert={concert} showPerformers />

          <dl className="m-0 mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-small">
            <dt className="text-ink-muted">Venue</dt>
            <dd className="m-0">{titleVenue(concert)}{room ? `, ${room}` : ""}</dd>
            {concert.venue.address && (
              <>
                <dt className="text-ink-muted">Address</dt>
                <dd className="m-0">{concert.venue.address}</dd>
              </>
            )}
            {concert.presenter && (
              <>
                <dt className="text-ink-muted">Presented by</dt>
                <dd className="m-0">{concert.presenter.name}</dd>
              </>
            )}
          </dl>

          {/* Price + tickets: sticky bar on mobile, inline on desktop */}
          <div className="fixed inset-x-0 bottom-0 flex items-center justify-between gap-3 border-t border-line bg-paper px-space-5 pb-[30px] pt-3.5 md:static md:mt-4 md:border-t-0 md:p-0">
            <span className="flex flex-col">
              <span className="text-[20px] font-bold">{range ?? "See venue for prices"}</span>
              {domain && (
                <span className="text-[12px] text-ink-muted">
                  Source: {domain}
                  {concert.lastVerifiedAt ? ` · Verified ${formatShortDate(concert.lastVerifiedAt)}` : ""}
                </span>
              )}
            </span>
            {ticketHref && (
              <ButtonLink href={ticketHref} variant="primary" size="lg">
                Get tickets
              </ButtonLink>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
