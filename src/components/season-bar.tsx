import Link from "next/link";
import { Snowflake } from "lucide-react";
import { winterMessage } from "@/lib/season";

/**
 * A thin line above the header with the one thing a winter gift buyer needs to
 * know today: until when, and where to.
 *
 * On every shop page, not only home: people from a reel or an ad usually land
 * on a product page, and that is where "will it arrive in time?" gets asked.
 * The line changes by itself through the season (see season.ts) and the bar
 * disappears after it, so nobody has to remember to take it down.
 *
 * Midnight blue rather than Christmas red: it has to carry New Year and Lohri
 * too, and a cold ground makes the gold read as candlelight.
 */
export function SeasonBar({ href }: { href: string }) {
  const message = winterMessage();
  if (!message) return null;

  return (
    <div className="bg-[#142033] text-[#e8eef4]">
      <Link
        href={href}
        className="group mx-auto flex max-w-[1240px] items-center justify-center gap-2.5 px-5 py-2.5 text-center text-[0.82rem] leading-snug sm:px-8 sm:text-[0.86rem]"
      >
        <Snowflake size={14} aria-hidden className="shrink-0 text-[#e5c07b]" />
        <span>
          <strong className="font-semibold">{message.text}</strong>
          <span className="hidden text-[#e8eef4]/75 sm:inline">. {message.more}</span>
        </span>
        <span className="shrink-0 text-[#e5c07b] underline decoration-[#e5c07b]/40 underline-offset-4 group-hover:decoration-[#e5c07b]">
          Winter gifts
        </span>
      </Link>
    </div>
  );
}
