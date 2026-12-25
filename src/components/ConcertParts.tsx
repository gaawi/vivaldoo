import type { Concert, Work } from "@/lib/concerts";
import {
  composerOf,
  FORMAT_LABELS,
  namedWorks,
  performerLines,
  priceTag,
  remainingComposers,
  titleVenue,
  workText,
  type PriceTagStyle,
} from "@/lib/concert-display";
import { sourceDomain } from "@/lib/format";
import { Tag } from "./Tag";

/** "Musica Sacra at Carnegie Hall", with "at venue" in ink-muted. */
export function ConcertTitle({
  concert,
  className = "text-concert-title",
  as: As = "span",
}: {
  concert: Concert;
  className?: string;
  as?: "span" | "h1" | "h2" | "h3";
}) {
  return (
    <As className={`m-0 font-display font-normal ${className}`}>
      {concert.headliner} <span className="text-ink-muted">at {titleVenue(concert)}</span>
    </As>
  );
}

/** Uppercase spaced label: dates, section labels. */
export function Kicker({ children, className = "text-ink-muted" }: { children: React.ReactNode; className?: string }) {
  return <span className={`text-kicker uppercase ${className}`}>{children}</span>;
}

/**
 * Programme, one work per line: composer (full name, same size as the
 * work, heavier) and the work below it in ink-muted.
 */
export function Program({
  concert,
  limit,
  size = "md",
  showPerformers = false,
}: {
  concert: Concert;
  limit?: number;
  size?: "sm" | "md" | "lg";
  showPerformers?: boolean;
}) {
  const works = namedWorks(concert);
  const visible = limit ? works.slice(0, limit) : works;
  const rest = remainingComposers(concert, visible);
  const text = { sm: "text-[14px] leading-[19px]", md: "text-program", lg: "text-[17px] leading-[22px]" }[size];
  const lines = showPerformers ? performerLines(concert) : [];

  return (
    <div className="flex flex-col gap-1">
      <ol className="m-0 list-none p-0">
        {visible.map((w) => (
          <ProgramItem key={w.position} work={w} className={text} />
        ))}
        {lines.map((l) => (
          <li key={l.label} className="flex flex-col gap-px border-t border-line py-[7px]">
            <span className={`font-medium text-ink ${text}`}>{l.label}</span>
            <span className={`text-ink-muted ${text}`}>{l.names}</span>
          </li>
        ))}
      </ol>
      {rest && <span className="text-small text-ink-muted">+ {rest}</span>}
    </div>
  );
}

function ProgramItem({ work, className }: { work: Work; className: string }) {
  const composer = composerOf(work, "full");
  return (
    <li className="flex flex-col gap-px border-t border-line py-[7px]">
      {composer ? (
        <>
          <span className={`font-medium text-ink ${className}`}>{composer}</span>
          <span className={`text-ink-muted ${className}`}>{workText(work)}</span>
        </>
      ) : (
        <>
          <span className={`font-medium text-ink ${className}`}>{work.title}</span>
          {work.detail && <span className={`text-ink-muted ${className}`}>{capitalize(work.detail)}</span>}
        </>
      )}
    </li>
  );
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/**
 * One-line programme for lists: "**Britten** A Ceremony of Carols ·
 * **Handel** The King Shall Rejoice". First and last named work, then "+N".
 */
export function ProgramInline({ concert, className = "", showCount = false }: { concert: Concert; className?: string; showCount?: boolean }) {
  const works = namedWorks(concert);
  const picked = works.length > 2 ? [works[0], works.at(-1)!] : works;
  const hidden = concert.works.length - picked.length;
  return (
    <span className={`text-ink-muted ${className}`}>
      {picked.map((w, i) => {
        const composer = composerOf(w, "short");
        return (
          <span key={w.position}>
            {i > 0 && " · "}
            {composer ? (
              <>
                <b className="font-medium text-ink">{composer}</b> {[w.title, w.catalog, w.detail].filter(Boolean).join(", ")}
              </>
            ) : (
              <>
                <b className="font-medium text-ink">{w.title}</b> {w.detail}
              </>
            )}
          </span>
        );
      })}
      {showCount && hidden > 0 && <> +{hidden}</>}
    </span>
  );
}

/** Tags in the brand order: format, room, price, passport, extras. */
export function ConcertTags({ concert, priceStyle = "from" }: { concert: Concert; priceStyle?: PriceTagStyle }) {
  const price = priceTag(concert, priceStyle);
  const size = concert.venue.size;
  return (
    <span className="flex flex-wrap gap-space-2">
      {concert.format && <Tag kind="format">{FORMAT_LABELS[concert.format]}</Tag>}
      {size === "big" && <Tag kind="room" room="big">Big hall</Tag>}
      {size === "small" && <Tag kind="room" room="small">Small room</Tag>}
      {price && <Tag kind={price.kind}>{price.label}</Tag>}
      {concert.passportSeats > 0 && <Tag kind="passport">Passport</Tag>}
      {concert.tags.map((t) => (
        <Tag key={t} kind="extra">{t}</Tag>
      ))}
    </span>
  );
}

export function SourceLine({ concert, className = "text-[13px]", prefix = true }: { concert: Concert; className?: string; prefix?: boolean }) {
  const domain = sourceDomain(concert.sourceUrl);
  if (!domain) return null;
  return <span className={`text-ink-muted ${className}`}>{prefix ? `Source: ${domain}` : domain}</span>;
}
