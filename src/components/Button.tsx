import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "dark" | "outline" | "quiet";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  // velvet: "Get tickets" and other main actions
  primary: "bg-velvet text-paper hover:bg-velvet-deep hover:text-paper",
  // ink: Passport, Filters, ticket pills in cards
  dark: "bg-ink text-paper hover:bg-velvet hover:text-paper",
  outline: "border-[1.5px] border-ink bg-paper text-ink hover:border-velvet",
  quiet: "border-[1.5px] border-ink-muted bg-paper text-ink hover:border-velvet",
};

const SIZES: Record<Size, string> = {
  sm: "px-3 py-1.5 text-[13px]",
  md: "px-5 py-3 text-[15px]",
  lg: "px-6 py-[15px] text-base",
};

export function buttonClasses(variant: Variant = "dark", size: Size = "md") {
  return `inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-pill font-medium no-underline transition-colors ${VARIANTS[variant]} ${SIZES[size]}`;
}

type Common = { variant?: Variant; size?: Size; className?: string; children: ReactNode };

/** A link styled as a button. External URLs open in a new tab. */
export function ButtonLink({
  href,
  variant,
  size,
  className = "",
  children,
  ...rest
}: Common & Omit<ComponentProps<typeof Link>, "className" | "children">) {
  const external = typeof href === "string" && /^https?:\/\//.test(href);
  return (
    <Link
      href={href}
      className={`${buttonClasses(variant, size)} ${className}`}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...rest}
    >
      {children}
    </Link>
  );
}

export function Button({
  variant,
  size,
  className = "",
  children,
  ...rest
}: Common & Omit<ComponentProps<"button">, "className" | "children">) {
  return (
    <button className={`${buttonClasses(variant, size)} ${className}`} {...rest}>
      {children}
    </button>
  );
}

/** Same look as a button, for use inside a larger link (no nested <a>). */
export function Pill({ variant, size, className = "", children }: Common) {
  return <span className={`${buttonClasses(variant, size)} ${className}`}>{children}</span>;
}
