import Image from "next/image";
import Link from "next/link";
import type { Concert } from "@/lib/concerts";
import { conductor, isTonight } from "@/lib/concert-display";
import { formatKicker, formatPriceRange, formatTime } from "@/lib/format";
import { concertImage } from "@/lib/images";
import { Pill } from "./Button";
import { ConcertTags, ConcertTitle, Kicker, Program, ProgramInline, SourceLine } from "./ConcertParts";

type Variant = "featured" | "default" | "carousel";

/**
 * A concert as a card. "featured" is pick #1 with the full programme;
 * "default" is a pick in the row of four; "carousel" is the mobile pick.
 */
export function ConcertCard({
  concert,
  variant = "default",
  dateLabel,
  note,
  position,
  total,
}: {
  concert: Concert;
  variant?: Variant;
  /** Overrides the date kicker, e.g. "SAT 19 & SUN 20 · 2:00 PM". */
  dateLabel?: string;
  /** One sentence of our own (the pick reason or blurb). */
  note?: string | null;
  /** Carousel counter: "1 / 5". */
  position?: number;
  total?: number;
}) {
  const img = concertImage(concert);
  const href = `/concerts/${concert.slug}`;
  const tonight = isTonight(concert);

  if (variant === "featured") {
    const range = formatPriceRange(concert.priceMin, concert.priceMax);
    const cond = conductor(concert);
    return (
      <Link href={href} className="grid items-start gap-space-8 text-ink no-underline hover:text-ink md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="relative">
          <Image src={img.src} alt={img.alt} width={1200} height={900} sizes="(min-width: 768px) 600px, 100vw" className="block aspect-[4/3] w-full rounded-xl object-cover" priority />
          {tonight && <Badge className="left-[18px] top-[18px] px-3.5 py-[7px] text-[13px]">TONIGHT</Badge>}
          <Credit>{img.credit}</Credit>
        </div>
        <div className="flex flex-col gap-3.5">
          <Kicker className="text-[12px] text-ink-muted">{dateLabel ?? formatKicker(concert.startsAt, "long")}</Kicker>
          <ConcertTitle concert={concert} className="text-[34px] leading-[38px] md:text-concert-title-l" />
          <div className="flex flex-col gap-1">
            <Kicker className="text-ink">The program{cond ? ` · ${cond}, conductor` : ""}</Kicker>
            <Program concert={concert} limit={5} size="lg" showPerformers />
          </div>
          {note && <p className="m-0 text-[15px] leading-[23px] text-ink-muted">{note}</p>}
          <ConcertTags concert={concert} />
          <span className="flex flex-wrap items-center gap-3">
            <Pill variant="primary">{range ? `Tickets ${range}` : "Tickets →"}</Pill>
            <SourceLine concert={concert} />
          </span>
        </div>
      </Link>
    );
  }

  if (variant === "carousel") {
    return (
      <Link href={href} className="flex w-[318px] flex-none snap-start flex-col gap-[9px] text-ink no-underline hover:text-ink">
        <div className="relative h-[178px] overflow-hidden rounded-lg">
          <Image src={img.src} alt={img.alt} fill sizes="318px" className="object-cover" />
          <Badge className="left-3 top-3 px-[11px] py-[5px] text-[11px]">
            {tonight ? `TONIGHT · ${formatTime(concert.startsAt).replace(/\s?PM$/, "")}` : (dateLabel ?? formatKicker(concert.startsAt))}
          </Badge>
          {position && total && (
            <span className="absolute right-3 top-3 rounded-pill bg-paper/90 px-2.5 py-[5px] text-[11px] font-bold">
              {position} / {total}
            </span>
          )}
        </div>
        <ConcertTags concert={concert} />
        <ConcertTitle concert={concert} />
        <ProgramInline concert={concert} className="text-[14px] leading-5" showCount />
      </Link>
    );
  }

  return (
    <Link href={href} className="flex flex-col gap-2.5 text-ink no-underline hover:text-ink">
      <div className="relative">
        <Image src={img.src} alt={img.alt} width={600} height={400} sizes="(min-width: 768px) 280px, 100vw" className="block aspect-[3/2] w-full rounded-lg object-cover" />
        <Credit>{img.credit}</Credit>
      </div>
      <Kicker>{dateLabel ?? formatKicker(concert.startsAt)}</Kicker>
      <ConcertTitle concert={concert} />
      <Program concert={concert} limit={2} size="sm" showPerformers />
      <ConcertTags concert={concert} />
      <span className="flex flex-wrap items-center gap-space-2">
        <Pill variant="dark" size="sm">Tickets →</Pill>
        <SourceLine concert={concert} className="text-[12px]" />
      </span>
    </Link>
  );
}

function Badge({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`absolute rounded-pill bg-paper font-bold tracking-[0.08em] text-ink ${className}`}>{children}</span>
  );
}

/** Photographer credit, always visible next to the photo. */
function Credit({ children }: { children: React.ReactNode }) {
  return (
    <span className="absolute bottom-2.5 right-3 text-[10px] text-paper opacity-85 [text-shadow:0_0_4px_rgba(0,0,0,0.5)]">
      {children}
    </span>
  );
}
