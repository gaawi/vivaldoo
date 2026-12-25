import Link from "next/link";

/** The two red rings that replace "oo". Also the Passport symbol. */
export function Rings({ className, color = "currentColor" }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 56 26" className={className} aria-hidden="true">
      <circle cx="13" cy="13" r="10.5" fill="none" stroke={color} strokeWidth="5" />
      <circle cx="41" cy="13" r="10.5" fill="none" stroke={color} strokeWidth="5" />
    </svg>
  );
}

/** "vivald" in Jost 500 + rings. Size it with a text-* class. */
export function Wordmark({ className = "text-[28px]", href = "/" }: { className?: string; href?: string }) {
  return (
    <Link
      href={href}
      aria-label="vivaldoo, home"
      className={`whitespace-nowrap font-medium leading-none tracking-[-0.02em] text-ink no-underline hover:text-ink ${className}`}
    >
      vivald
      <Rings className="ml-[0.03em] inline-block h-[0.5em] w-[1.077em] align-baseline text-velvet" />
    </Link>
  );
}
