/**
 * Collections built for an occasion rather than a kind of candle: Christmas &
 * Secret Santa, wedding return gifts, wedding décor, birthdays.
 *
 * They hold no candles of their own (bar the Christmas pieces). The products
 * join them through `also_in`, so the same peacock urli can sit in Festive
 * Candles and in Wedding Décor without being entered twice. What this file adds
 * is how their pages read: budget groups for Secret Santa, and a "Chat for
 * bulk" strip with the Instagram keyword the reels use, so a DM can be traced
 * back to the reel or page that sent it.
 */

export type PriceBand = { label: string; max: number };

export type Occasion = {
  /** Group the page by these budgets, cheapest first. */
  bands?: PriceBand[];
  /** The bulk strip: one question, one line under it. */
  bulkTitle: string;
  bulkBody: string;
  /** The word the reels ask people to DM, e.g. SANTA. */
  dmKeyword: string;
};

const SECRET_SANTA_BANDS: PriceBand[] = [
  { label: "Up to ₹299", max: 299 },
  { label: "Up to ₹499", max: 499 },
  { label: "Up to ₹999", max: 999 },
  { label: "₹1,000 and up", max: Infinity },
];

export const OCCASIONS: Record<string, Occasion> = {
  christmas: {
    bands: SECRET_SANTA_BANDS,
    bulkTitle: "Secret Santa for the whole office?",
    bulkBody: "Pick the gifts and the numbers, and we send a quote the same working day.",
    dmKeyword: "SANTA",
  },
  "wedding-return-gifts": {
    bulkTitle: "50 to 500 return gifts?",
    bulkBody: "The price per piece drops as the number grows. Send the list and we quote the same working day.",
    dmKeyword: "SHAADI",
  },
  "wedding-decor": {
    bulkTitle: "Dressing a mandap, a stage or a haldi?",
    bulkBody: "Tell us the function, the colours and the numbers, and we quote the same working day.",
    dmKeyword: "DECOR",
  },
  birthday: {
    bulkTitle: "Return gifts for the party?",
    bulkBody: "Pick the candles and the numbers, and we quote the same working day.",
    dmKeyword: "BDAY",
  },
};

/**
 * Splits a list into budget groups. A product sits in the first band its
 * price fits, so a ₹279 sachet shows under "Up to ₹299", not three times.
 * Empty bands are dropped.
 */
export function groupByBand<T extends { basePrice: number }>(items: T[], bands: PriceBand[]) {
  const groups = bands.map((band) => ({ band, items: [] as T[] }));
  for (const item of items) {
    const group = groups.find((g) => item.basePrice <= g.band.max);
    group?.items.push(item);
  }
  return groups.filter((g) => g.items.length > 0);
}
