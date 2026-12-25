import Link from "next/link";
import { ButtonLink } from "./Button";
import { Wordmark } from "./Wordmark";

const NAV = [
  { href: "/", label: "This week" },
  { href: "/concerts", label: "Calendar" },
  { href: "/blog", label: "Journal" },
  { href: "/for-artists", label: "For artists" },
];

function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </svg>
  );
}

export function SiteHeader() {
  return (
    <header className="flex items-center justify-between gap-4 pt-[22px] md:flex-wrap md:pt-6">
      <Wordmark className="text-[22px] md:text-[28px]" />
      <nav aria-label="Main" className="hidden flex-wrap gap-7 text-[15px] font-medium md:flex">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className="text-ink no-underline hover:text-velvet">
            {n.label}
          </Link>
        ))}
      </nav>
      <div className="flex items-center gap-2 md:gap-2.5">
        <Link
          href="/concerts"
          aria-label="Search concerts"
          className="flex size-[38px] items-center justify-center rounded-full bg-surface text-ink md:size-11 md:border-[1.5px] md:border-ink-muted md:bg-paper"
        >
          <SearchIcon />
        </Link>
        <span className="hidden md:block">
          <ButtonLink href="/passport" variant="dark" size="md" className="text-[14px]">
            Passport
          </ButtonLink>
        </span>
      </div>
    </header>
  );
}

/** Page frame: 1200px content, 20px padding on mobile, 40px on desktop. */
export function PageFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto box-border flex w-full max-w-content flex-col gap-space-8 px-space-5 pb-16 md:px-space-10">
      {children}
    </div>
  );
}
