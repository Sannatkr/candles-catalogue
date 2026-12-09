/**
 * The Christmas delivery cut-offs, and the one line the offer bar says about
 * them. Kept as plain dates so next year is a three-line change.
 *
 * Dates are compared in India time: the bar is read in India, and a server in
 * another time zone must not flip to "NCR only" at 5:30 in the morning.
 *
 * Pages cache for up to an hour, so the bar can lag a cut-off by that much.
 */

export const CHRISTMAS = {
  /** Last day to order for delivery anywhere in India. */
  panIndiaBy: "2026-12-15",
  /** Last day to order for Christmas delivery inside Delhi NCR. */
  ncrBy: "2026-12-22",
  /** The collection the bar sends people to. */
  collectionSlug: "christmas",
};

export type SeasonMessage = {
  /** The short line, phone width. */
  text: string;
  /** Extra words shown from tablet width up. */
  more: string;
  phase: "pan-india" | "ncr-only";
};

/** Today in India as YYYY-MM-DD. */
export function indiaToday(now = new Date()) {
  // en-CA formats as 2026-12-09.
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(now);
}

/** The bar's message for today, or null once Christmas orders are over. */
export function christmasMessage(now = new Date()): SeasonMessage | null {
  const today = indiaToday(now);
  if (today <= CHRISTMAS.panIndiaBy) {
    return {
      phase: "pan-india",
      text: "Christmas gifts: order by 15 Dec",
      more: "for delivery anywhere in India.",
    };
  }
  if (today <= CHRISTMAS.ncrBy) {
    return {
      phase: "ncr-only",
      text: "Christmas delivery: Delhi NCR only, order by 22 Dec",
      more: "— the rest of India ships after Christmas.",
    };
  }
  return null;
}
