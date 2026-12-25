import type { ReactNode } from "react";
import { Rings } from "./Wordmark";

export type TagKind = "format" | "room" | "free" | "cheap" | "passport" | "extra";

const STYLES: Record<TagKind, string> = {
  format: "bg-velvet-tint text-velvet-deep",
  room: "bg-room-tag text-ink",
  free: "bg-paper text-velvet-deep shadow-[inset_0_0_0_1.5px_var(--color-velvet)]",
  cheap: "bg-paper text-ink shadow-[inset_0_0_0_1.5px_var(--color-ink)]",
  passport: "bg-velvet text-paper",
  extra: "bg-paper text-ink-muted shadow-[inset_0_0_0_1px_var(--color-line)]",
};

export function BigHallIcon({ className = "h-[11px] w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 40" className={className} aria-hidden="true">
      <path d="M4 38V18a28 14 0 0 1 56 0v20" fill="none" stroke="currentColor" strokeWidth="5" />
      <path d="M14 30h36" stroke="currentColor" strokeWidth="5" />
    </svg>
  );
}

export function SmallRoomIcon({ className = "h-[11px] w-[14px]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 40" className={className} aria-hidden="true">
      <rect x="8" y="6" width="48" height="30" rx="5" fill="none" stroke="currentColor" strokeWidth="5" />
      <path d="M22 26h20" stroke="currentColor" strokeWidth="5" />
    </svg>
  );
}

/**
 * Pill label. Same vocabulary as the filters, so a tag shows what filtering
 * would do. Order on a concert: format, room, price, passport, extras.
 */
export function Tag({
  kind,
  children,
  room,
}: {
  kind: TagKind;
  children: ReactNode;
  /** For kind="room": which mini icon to show. */
  room?: "big" | "small";
}) {
  return (
    <span
      className={`inline-flex items-center gap-[5px] whitespace-nowrap rounded-pill px-2.5 py-1 text-tag max-sm:px-[9px] max-sm:py-[3px] ${STYLES[kind]}`}
    >
      {kind === "room" && room === "big" && <BigHallIcon />}
      {kind === "room" && room === "small" && <SmallRoomIcon />}
      {kind === "passport" && <Rings className="h-[7px] w-[15px]" color="#FFFFFF" />}
      {children}
    </span>
  );
}
