/**
 * The winter season — Christmas, New Year, Lohri and Makar Sankranti — and the
 * one line the bar above the header says about it on any given day.
 *
 * Every line is written to stay true for the whole stretch it is shown in, and
 * the dates are plain strings, so next year is a change to this object only.
 * Dates are compared in India time: the bar is read in India, and a server in
 * another time zone must not flip at 5:30 in the morning.
 *
 * Pages cache for up to an hour, so the bar can lag a switch by that much.
 */

export const WINTER = {
  /** The theme and the bar start here… */
  starts: "2026-12-01",
  /** Last day to order for Christmas delivery anywhere in India. */
  christmasPanIndiaBy: "2026-12-15",
  /** Last day to order for Christmas delivery inside Delhi NCR. */
  christmasNcrBy: "2026-12-22",
  /** Christmas Day: no Christmas wording after it. */
  christmas: "2026-12-25",
  /**
   * Last day to order for delivery across India before Lohri (13 Jan) — the
   * same ten-day lead the Christmas cut-off used. Confirm with the courier.
   */
  lohriPanIndiaBy: "2027-01-03",
  /** Makar Sankranti. */
  sankranti: "2027-01-14",
  /** …and stop here. */
  ends: "2027-01-20",
  /** The collection the bar sends people to. */
  collectionSlug: "winter-gifts",
};

export type SeasonMessage = {
  /** The short line, phone width. */
  text: string;
  /** Extra words shown from tablet width up. */
  more: string;
};

/** Today in India as YYYY-MM-DD. */
export function indiaToday(now = new Date()) {
  // en-CA formats as 2026-12-09.
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(now);
}

/** Is the winter look on today? */
export function isWinter(now = new Date()) {
  const today = indiaToday(now);
  return today >= WINTER.starts && today <= WINTER.ends;
}

/** The bar's line for today, or null outside the season. */
export function winterMessage(now = new Date()): SeasonMessage | null {
  const today = indiaToday(now);
  if (today < WINTER.starts || today > WINTER.ends) return null;

  if (today <= WINTER.christmasPanIndiaBy) {
    return {
      text: "Christmas gifts: order by 15 Dec",
      more: "for delivery anywhere in India.",
    };
  }
  if (today <= WINTER.christmasNcrBy) {
    return {
      text: "Christmas delivery in Delhi NCR until 22 Dec",
      more: "New Year and Lohri gifts ship across India.",
    };
  }
  if (today <= WINTER.lohriPanIndiaBy) {
    return {
      text: "New Year and Lohri gifts, shipping across India",
      more: "Order by 3 Jan to have them in time for Lohri.",
    };
  }
  if (today <= WINTER.sankranti) {
    return {
      text: "Lohri and Sankranti gifts",
      more: "Handmade soy candles, delivered across India.",
    };
  }
  return {
    text: "Winter gifts, handmade in soy wax",
    more: "Delivered across India.",
  };
}
