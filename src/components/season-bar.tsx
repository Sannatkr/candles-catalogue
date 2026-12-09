import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { christmasMessage } from "@/lib/season";

/**
 * A thin line above the header with the one date a Christmas buyer needs.
 *
 * On every shop page, not only home: people from a reel or an ad usually land
 * on a product page, and that is where "will it arrive in time?" gets asked.
 * It works out the message itself (pan-India until 15 Dec, Delhi NCR only
 * until 22 Dec) and disappears after that, so nobody has to remember to take
 * it down.
 */
export function SeasonBar({ href }: { href: string }) {
  const message = christmasMessage();
  if (!message) return null;

  return (
    <div className="bg-[#7a1f1f] text-canvas">
      <Link
        href={href}
        className="group mx-auto flex max-w-[1240px] items-center justify-center gap-2 px-5 py-2.5 text-center text-[0.82rem] leading-snug sm:px-8 sm:text-[0.86rem]"
      >
        <span aria-hidden className="text-[0.95rem]">
          🎄
        </span>
        <span>
          <strong className="font-semibold">{message.text}</strong>{" "}
          <span className="hidden text-canvas/80 sm:inline">{message.more}</span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 text-[#f3d9a4] underline-offset-4 group-hover:underline">
          Shop
          <ArrowRight size={13} className="transition-transform duration-300 group-hover:translate-x-0.5" />
        </span>
      </Link>
    </div>
  );
}
