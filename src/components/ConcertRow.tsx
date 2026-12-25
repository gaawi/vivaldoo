import Image from "next/image";
import Link from "next/link";
import type { Concert } from "@/lib/concerts";
import { formatClock, formatPrice } from "@/lib/format";
import { concertImage } from "@/lib/images";
import { Pill } from "./Button";
import { ConcertTags, ConcertTitle, ProgramInline, SourceLine } from "./ConcertParts";

/**
 * A concert in the day list. Desktop: time, photo, title + programme,
 * tags, source, price. Mobile: time, photo, then title, programme, tags.
 */
export function ConcertRow({ concert }: { concert: Concert }) {
  const img = concertImage(concert);
  const cancelled = concert.status === "cancelled";
  return (
    <Link
      href={`/concerts/${concert.slug}`}
      className="grid grid-cols-[44px_48px_minmax(0,1fr)] items-start gap-3 border-t border-line py-3 text-ink no-underline last:border-b hover:text-ink md:grid-cols-[64px_52px_minmax(0,1fr)_250px_130px_96px] md:items-center md:gap-4"
    >
      <span className="pt-[3px] text-[15px] font-bold md:pt-0 md:text-lg">{formatClock(concert.startsAt)}</span>
      <Image src={img.src} alt="" width={104} height={104} className="size-12 rounded-full object-cover md:size-[52px]" />
      <span className="flex min-w-0 flex-col gap-1 md:gap-0.5">
        <ConcertTitle concert={concert} className="text-[18px] leading-[21px] md:text-concert-title-s" />
        {cancelled && <span className="text-[13px] font-medium text-velvet-deep">Cancelled</span>}
        <ProgramInline concert={concert} className="text-[13px] leading-[18px] md:text-small" />
        <span className="md:hidden">
          <ConcertTags concert={concert} priceStyle="under" />
        </span>
      </span>
      <span className="hidden md:block">
        <ConcertTags concert={concert} priceStyle="under" />
      </span>
      <span className="hidden md:block">
        <SourceLine concert={concert} className="text-[12px]" prefix={false} />
      </span>
      <span className="hidden justify-self-end md:block">
        {concert.priceMin != null ? (
          <Pill variant="dark" size="sm">{formatPrice(concert.priceMin)}+</Pill>
        ) : (
          <Pill variant="outline" size="sm" className="py-[5px]">Tickets →</Pill>
        )}
      </span>
    </Link>
  );
}
