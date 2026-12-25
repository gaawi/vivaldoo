import Link from "next/link";
import { dayParts } from "@/lib/format";

/** Row of day chips; the selected day is ink. */
export function DayStrip({ days, selected, hrefFor }: { days: string[]; selected: string; hrefFor: (day: string) => string }) {
  return (
    <nav aria-label="Days" className="no-scrollbar -mr-space-5 flex gap-1.5 overflow-x-auto md:mr-0 md:gap-2">
      {days.map((d) => {
        const p = dayParts(d);
        const on = d === selected;
        return (
          <Link
            key={d}
            href={hrefFor(d)}
            scroll={false}
            aria-current={on ? "date" : undefined}
            className={`flex w-[50px] flex-none flex-col items-center rounded-[14px] py-[7px] no-underline md:w-auto md:min-w-16 md:rounded-md md:px-4 md:py-2.5 ${
              on ? "bg-ink text-paper hover:text-paper" : "bg-surface text-ink"
            }`}
          >
            <span className="text-[10px] font-medium md:text-[12px]">{p.weekday}</span>
            <span className="text-[18px] font-bold md:text-[22px]">{p.day}</span>
          </Link>
        );
      })}
    </nav>
  );
}
