import type { Concert, Work } from "@/lib/concerts";
import { formatPrice, nyDateKey } from "@/lib/format";

/** Venue shown after "at": the building (Carnegie Hall), not the room. */
export function titleVenue(c: Concert): string {
  return c.venue.parent?.name ?? c.venue.name;
}

/** Room line on the concert page: "Stern Auditorium" when it differs. */
export function roomName(c: Concert): string | null {
  return c.venue.parent ? c.venue.name : null;
}

export function isTonight(c: Concert, now = new Date()): boolean {
  return nyDateKey(c.startsAt) === nyDateKey(now);
}

export function conductor(c: Concert): string | null {
  return c.performers.find((p) => p.role === "conductor")?.name ?? null;
}

/** Performers shown as an extra programme line, e.g. "Soloists: Zetlan, Moody". */
export function performerLines(c: Concert): { label: string; names: string }[] {
  const others = c.performers.filter(
    (p) => p.role !== "conductor" && p.name !== c.headliner,
  );
  const byRole = new Map<string, string[]>();
  for (const p of others) {
    const role = p.role ?? "with";
    byRole.set(role, [...(byRole.get(role) ?? []), p.name]);
  }
  return [...byRole].map(([role, names]) => ({
    label: names.length > 1 && role === "soloist" ? "Soloists" : capitalize(role),
    names: names.join(", "),
  }));
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Composer for a work, full or short; null for works without one. */
export function composerOf(w: Work, style: "full" | "short"): string | null {
  if (w.composer) return style === "full" ? w.composer.full_name : w.composer.short_name;
  return w.composer_name;
}

/** "Goldberg Variations, BWV 988" / "The Magic Flute, holiday version in English" */
export function workText(w: Work): string {
  return [w.title, w.catalog, w.detail].filter(Boolean).join(", ");
}

/** Named works (with a title), in order. */
export function namedWorks(c: Concert): Work[] {
  return c.works.filter((w) => w.title);
}

/** "Esmail, Elgar, Grandjany and Oquin" for works past the visible ones. */
export function remainingComposers(c: Concert, visible: Work[]): string | null {
  const shown = new Set(visible.map((w) => w.position));
  const names = c.works
    .filter((w) => !shown.has(w.position))
    .map((w) => composerOf(w, "short"))
    .filter((n): n is string => Boolean(n));
  const unique = [...new Set(names)];
  if (unique.length === 0) return null;
  if (unique.length === 1) return unique[0];
  return `${unique.slice(0, -1).join(", ")} and ${unique.at(-1)}`;
}

export type PriceTagStyle = "from" | "under";

/** The price tag, only when the data is certain. */
export function priceTag(c: Concert, style: PriceTagStyle): { kind: "free" | "cheap"; label: string } | null {
  if (c.isFree) return { kind: "free", label: "Free" };
  if (c.priceMin == null) return null;
  if (style === "under") return c.priceMin < 30 ? { kind: "cheap", label: "Under $30" } : null;
  return { kind: "cheap", label: `From ${formatPrice(c.priceMin)}` };
}

export const FORMAT_LABELS: Record<string, string> = {
  chamber: "Chamber",
  orchestra: "Orchestra",
  opera: "Opera",
  choral: "Choral",
  recital: "Recital",
  contemporary: "Contemporary",
};
