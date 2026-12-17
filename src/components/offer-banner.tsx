"use client";

import Image from "next/image";
import { SnowDrift } from "@/components/snow-drift";
import { WinterScene } from "@/components/winter-scene";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Layers } from "lucide-react";
import { BulkEnquiryDialog } from "@/components/bulk-enquiry-dialog";
import { LotusMotif } from "@/components/lotus-motif";
import { track } from "@/lib/analytics";
import type { Product } from "@/lib/types";

/**
 * The offer, at the top of the page, before anything else.
 *
 * What it advertises has changed. It used to dangle a free candle over ₹1,499,
 * which is a retail lever on a business whose money comes from gifting orders —
 * a buyer working out fifty employee gifts was being sold a ₹149 candle. It now
 * leads with the thing that buyer actually wants to know: the rate falls with
 * quantity, the ladder is printed on the page rather than hidden behind "DM for
 * price", and fifty of one design ships free.
 *
 * Home page only, above the hero — an offer nobody scrolls to is an offer
 * nobody has. It is deliberately not repeated on the catalogue or the
 * collection pages: those are where someone browses, and a full-width slab
 * above the grid is a wall between them and the candles.
 *
 * The ground is drawn, not photographed. A darkened, blurred photo reads as a
 * photo someone has hidden; engraved gold linework reads as something made,
 * which is the claim the whole shop rests on — and it costs a few hundred bytes
 * instead of a hero JPEG.
 */
/**
 * Where each floating candle sits on the banner's canvas — left, top and
 * width as percentages, a layer, and which drift it follows. Five slots for
 * five collections; laid out so nothing overlaps badly and the first (the
 * lead collection) sits biggest and highest.
 */
const SLOTS = [
  { left: "35%", top: "0%", w: "30%", cls: "drift-a", z: 3 },
  { left: "3%", top: "12%", w: "28%", cls: "drift-b", z: 2 },
  { left: "69%", top: "12%", w: "28%", cls: "drift-c", z: 2 },
  { left: "19%", top: "56%", w: "25%", cls: "drift-c", z: 1 },
  { left: "51%", top: "56%", w: "25%", cls: "drift-b", z: 1 },
];

export function OfferBanner({
  showcase,
  fragrances,
  instagramHandle,
  businessName,
  winter = null,
}: {
  /** In season: where the winter collection lives (or all collections). */
  winter?: { href: string } | null;
  showcase: Product[];
  fragrances: string[];
  instagramHandle: string;
  businessName: string;
}) {
  const [enquiry, setEnquiry] = useState(false);

  return (
    <section className="relative isolate overflow-hidden bg-ink">
      {/* Depth first: a warm rise from the lower left, so the ground is lit
          rather than flat black. */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_140%_at_8%_110%,rgba(180,95,43,0.30)_0%,transparent_58%)]"
      />
      {/* Opposite the warm rise, a light from above: gold most of the year,
          cold blue in winter, so the candles read as the warm thing in a
          cold room. */}
      <span
        aria-hidden
        className={`pointer-events-none absolute inset-0 ${
          winter
            ? "bg-[radial-gradient(90%_120%_at_88%_-10%,rgba(140,175,220,0.34)_0%,transparent_64%)]"
            : "bg-[radial-gradient(90%_120%_at_88%_-10%,rgba(229,192,123,0.20)_0%,transparent_60%)]"
        }`}
      />
      {winter && <span aria-hidden className="snowfall" />}

      {/* In winter a quiet Christmas scene takes the rosette's place. */}
      {winter ? (
        <WinterScene />
      ) : (
        <>
        {/* The rosette, sized off the banner height so it never crops oddly, and
            bled off the right edge the way an engraved border would be. */}
        <LotusMotif className="spin-slow pointer-events-none absolute top-1/2 right-[-9rem] hidden h-[150%] -translate-y-1/2 text-[#e5c07b]/30 sm:right-[-6rem] sm:block lg:right-[26%]" />
        <LotusMotif className="spin-slow pointer-events-none absolute -top-16 -right-24 h-[22rem] text-[#e5c07b]/20 sm:hidden" />
        </>
      )}

      <div className="relative mx-auto flex max-w-[1240px] flex-col gap-8 px-5 py-11 sm:px-8 sm:py-14 lg:flex-row lg:items-center lg:justify-between lg:gap-14 lg:py-16">
        <div className="min-w-0 max-w-[46rem] flex-1">
          <p className="flex items-center gap-2 text-[0.7rem] font-semibold tracking-[0.2em] text-[#e5c07b] uppercase">
            <Layers size={13} className="shrink-0" />
            Corporate &amp; wedding gifting
          </p>

          <h2 className="mt-3.5 font-display text-[clamp(2rem,5.6vw,3.25rem)] leading-[1.06] tracking-[-0.02em] text-canvas">
            Gifting 25 to 500 people?{" "}
            <em className="text-[#e5c07b] not-italic">The price is on the page.</em>
          </h2>

          <p className="mt-4 max-w-[46ch] text-[0.98rem] leading-relaxed text-canvas/70 sm:text-[1.06rem]">
            Bulk rates on every candle, and a quote back the same working day.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setEnquiry(true);
                track("bulk_banner_clicked", {});
              }}
              className="group inline-flex items-center gap-2.5 rounded-full bg-canvas px-7 py-3.5 text-[0.92rem] text-ink transition-colors hover:bg-[#e5c07b]"
            >
              Get a bulk quote
              <ArrowRight
                size={16}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </button>

            <Link
              href={winter?.href ?? "/collections"}
              className="rounded-full border border-canvas/25 px-6 py-3.5 text-[0.9rem] text-canvas/80 transition-colors hover:border-canvas/60 hover:text-canvas"
            >
              {winter ? "Winter gifts" : "Collections"}
            </Link>
          </div>
        </div>

        {/* The range beside the promise — one candle from every collection,
            drifting in the air the way the collection pages open, so the
            banner shows the whole range it is selling. Phones get the first
            three; there is no room for five to move. */}
        {/* A phone has no room for five pieces in the air: it gets a neat row
            of three, the middle one lifted, still drifting. From `sm` up the
            five take their places on the canvas. */}
        <ul className="relative mt-6 flex w-full shrink-0 items-end justify-center gap-3 px-2 pt-6 sm:mt-0 sm:block sm:aspect-[5/2.6] sm:px-0 sm:pt-0 lg:aspect-[5/3.7] lg:w-[44%]">
          {showcase.slice(0, SLOTS.length).map((product, i) => {
            const s = SLOTS[i];
            return (
              <li
                key={product.slug}
                style={
                  {
                    "--l": s.left,
                    "--t": s.top,
                    "--w": s.w,
                    zIndex: s.z,
                    animationDelay: `${i * -1.9}s`,
                  } as React.CSSProperties
                }
                className={`${s.cls} w-[30%] sm:absolute sm:top-(--t) sm:left-(--l) sm:w-(--w) ${
                  i === 1 ? "-translate-y-3 sm:translate-y-0" : ""
                } ${i >= 3 ? "hidden sm:block" : ""}`}
              >
                <Link
                  href={`/products/${product.slug}`}
                  aria-label={product.name}
                  className="group block"
                >
                  <span className="relative block aspect-4/5 overflow-hidden rounded-[14px] bg-ink/40 shadow-[0_26px_50px_-18px_rgba(0,0,0,0.7)] ring-1 ring-[#e5c07b]/40 transition-shadow duration-500 group-hover:ring-[#e5c07b]/80">
                    <Image
                      src={product.images[0]}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 34vw, (max-width: 1024px) 22vw, 14vw"
                      className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.07]"
                    />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {enquiry && (
        <BulkEnquiryDialog
          fragrances={fragrances}
          instagramHandle={instagramHandle}
          businessName={businessName}
          onClose={() => setEnquiry(false)}
        />
      )}
      {winter && <SnowDrift />}
    </section>
  );
}
