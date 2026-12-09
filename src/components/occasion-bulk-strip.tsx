"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { BulkEnquiryDialog } from "@/components/bulk-enquiry-dialog";
import { InstagramIcon } from "@/components/instagram-icon";
import { track } from "@/lib/analytics";
import { instagramChatLink } from "@/lib/format";
import type { Occasion } from "@/lib/occasions";

/**
 * "Chat for bulk" on an occasion page: the enquiry form for anyone ready to
 * list candles and numbers, and an Instagram DM with the reel keyword for
 * anyone who would rather talk first. The keyword is what lets the page
 * runner see which reel or page a DM came from.
 */
export function OccasionBulkStrip({
  occasion,
  collectionSlug,
  fragrances,
  instagramHandle,
  businessName,
}: {
  occasion: Occasion;
  collectionSlug: string;
  fragrances: string[];
  instagramHandle: string;
  businessName: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <section className="mx-auto max-w-[1240px] px-5 pt-10 sm:px-8">
      <div className="flex flex-col gap-5 rounded-[18px] border border-line bg-surface px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="max-w-[52ch]">
          <p className="font-display text-[1.25rem] leading-snug text-ink">{occasion.bulkTitle}</p>
          <p className="mt-1.5 text-[0.93rem] leading-relaxed text-ink-soft">{occasion.bulkBody}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setOpen(true);
              track("bulk_occasion_clicked", { collection: collectionSlug });
            }}
            className="group inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-[0.9rem] text-canvas transition-colors hover:bg-ember"
          >
            Chat for bulk
            <ArrowRight size={15} className="transition-transform duration-300 group-hover:translate-x-1" />
          </button>
          <a
            href={`https://instagram.com/${instagramHandle.replace(/^@/, "")}`}
            onClick={(e) => {
              // A phone opens the DM thread; a computer gets the profile.
              e.currentTarget.href = instagramChatLink(instagramHandle);
              track("bulk_occasion_dm", { collection: collectionSlug, keyword: occasion.dmKeyword });
            }}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-3 text-[0.88rem] text-ink transition-colors hover:border-ink"
          >
            <InstagramIcon size={15} />
            DM “{occasion.dmKeyword}”
          </a>
        </div>
      </div>

      {open && (
        <BulkEnquiryDialog
          fragrances={fragrances}
          instagramHandle={instagramHandle}
          businessName={businessName}
          onClose={() => setOpen(false)}
        />
      )}
    </section>
  );
}
