import type { Concert } from "@/lib/concerts";

// Photo order from docs/spec.md "Fotos y derechos": an image with recorded
// permission first; otherwise our own image for the format. (The licensed
// venue photo step plugs in here once venues have one.)
const FORMAT_IMAGES: Record<string, { src: string; alt: string }> = {
  chamber: { src: "/images/formats/quartet.jpg", alt: "String players performing" },
  orchestra: { src: "/images/formats/orchestra.jpg", alt: "Orchestra in a concert hall" },
  opera: { src: "/images/formats/orchestra-red.jpg", alt: "Stage under red light" },
  choral: { src: "/images/formats/choir.jpg", alt: "Choir singing in a church" },
  recital: { src: "/images/formats/pianist.jpg", alt: "Hands on a grand piano" },
  contemporary: { src: "/images/formats/cellist.jpg", alt: "Cellist performing" },
  piano: { src: "/images/formats/pianist.jpg", alt: "Hands on a grand piano" },
};

export const PLACEHOLDER_CREDIT = "Photo: placeholder (Pexels)";

export type ConcertImage = { src: string; alt: string; credit: string };

export function concertImage(c: Concert): ConcertImage {
  if (c.image) {
    return { src: c.image.url, alt: `${c.headliner} in concert`, credit: c.image.credit };
  }
  const key = c.tags.includes("Solo piano") ? "piano" : (c.format ?? "orchestra");
  const fallback = FORMAT_IMAGES[key] ?? FORMAT_IMAGES.orchestra;
  return { ...fallback, credit: PLACEHOLDER_CREDIT };
}

export function formatImage(format: string) {
  return FORMAT_IMAGES[format] ?? FORMAT_IMAGES.orchestra;
}
