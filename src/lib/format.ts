// Dates, times and prices, always shown in New York time.

export const NY_TZ = "America/New_York";

function parts(date: Date, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("en-US", { timeZone: NY_TZ, ...options })
    .formatToParts(date)
    .reduce<Record<string, string>>((acc, p) => ({ ...acc, [p.type]: p.value }), {});
}

/** "2026-12-17" for the New York calendar day of an instant. */
export function nyDateKey(date: Date): string {
  const p = parts(date, { year: "numeric", month: "2-digit", day: "2-digit" });
  return `${p.year}-${p.month}-${p.day}`;
}

/** "7:30 PM" */
export function formatTime(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: NY_TZ,
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

/** "7:30" (list rows, where PM is implied in the evening listings) */
export function formatClock(date: Date): string {
  return formatTime(date).replace(/\s?[AP]M$/, "");
}

/** "THURSDAY 17 · 7:30 PM" or, short, "THU 17 · 7:30 PM" */
export function formatKicker(date: Date, style: "long" | "short" = "short"): string {
  const p = parts(date, { weekday: style, day: "numeric" });
  return `${p.weekday} ${p.day} · ${formatTime(date)}`.toUpperCase();
}

/** "Thu, Dec 17 · 7:30 PM" */
export function formatDateLine(date: Date): string {
  const p = parts(date, { weekday: "short", month: "short", day: "numeric" });
  return `${p.weekday}, ${p.month} ${p.day} · ${formatTime(date)}`;
}

/** "Dec 17" */
export function formatShortDate(date: Date): string {
  const p = parts(date, { month: "short", day: "numeric" });
  return `${p.month} ${p.day}`;
}

/** Day chip parts for a "YYYY-MM-DD" key: { weekday: "THU", day: "17", long: "Thursday 17" } */
export function dayParts(key: string) {
  const noonNY = new Date(`${key}T17:00:00Z`); // noon in New York, safe across DST
  const p = parts(noonNY, { weekday: "short", day: "numeric" });
  const l = parts(noonNY, { weekday: "long", month: "long", day: "numeric" });
  return {
    weekday: p.weekday.toUpperCase(),
    day: p.day,
    long: `${l.weekday} ${l.day}`,
    monthDay: `${l.month} ${l.day}`,
  };
}

/** Adds days to a "YYYY-MM-DD" key. */
export function addDays(key: string, days: number): string {
  const d = new Date(`${key}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** "$22.50", "$130" */
export function formatPrice(value: number): string {
  return Number.isInteger(value) ? `$${value}` : `$${value.toFixed(2)}`;
}

/** "$22.50–$130", "$40", or null when unknown. */
export function formatPriceRange(min: number | null, max: number | null): string | null {
  if (min == null && max == null) return null;
  if (min != null && max != null && min !== max) {
    return `${formatPrice(min)}–${formatPrice(max)}`;
  }
  return formatPrice((min ?? max)!);
}

/** "musicasacrany.com" from "https://www.musicasacrany.com/events/x" */
export function sourceDomain(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}
