"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Meta (Facebook/Instagram) Pixel, so ads can see what people did after the click.
 *
 * The shop's pixel ID is the default (a pixel ID is public: it sits in every
 * page's HTML). Set NEXT_PUBLIC_META_PIXEL_ID to override it, or to "off" to
 * switch the pixel off entirely (e.g. in local development).
 * `fbTrack` is called from the PostHog `track()` helper so every existing event
 * reaches both tools without touching the components that fire them.
 */

const RAW_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "3464135120427522";
const PIXEL_ID = RAW_ID === "off" ? "" : RAW_ID;

export const pixelEnabled = Boolean(PIXEL_ID);

type Fbq = ((...args: unknown[]) => void) & { queue?: unknown[]; loaded?: boolean };

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

let loaded = false;

function load() {
  if (loaded || !PIXEL_ID || typeof window === "undefined") return;
  loaded = true;
  if (!window.fbq) {
    const fbq: Fbq = (...args: unknown[]) => {
      fbq.queue?.push(args);
    };
    fbq.queue = [];
    fbq.loaded = true;
    window.fbq = fbq;
    window._fbq = fbq;
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(script);
  }
  window.fbq?.("init", PIXEL_ID);
}

/** Standard pixel events Meta can optimise ads on. Safe to call when the pixel is off. */
export function fbTrack(event: string, params?: Record<string, unknown>) {
  if (!PIXEL_ID || typeof window === "undefined") return;
  load();
  window.fbq?.("track", event, params);
}

/** An event of our own, for counting — Meta cannot optimise ads on these. */
function fbTrackCustom(event: string, params?: Record<string, unknown>) {
  if (!PIXEL_ID || typeof window === "undefined") return;
  load();
  window.fbq?.("trackCustom", event, params);
}

/** Our PostHog event names → Meta standard events (and the currency Meta expects). */
export function mirrorToPixel(event: string, properties?: Record<string, unknown>) {
  if (!PIXEL_ID) return;
  const value = typeof properties?.value === "number" ? properties.value : undefined;
  const money = value === undefined ? {} : { value, currency: "INR" };
  switch (event) {
    case "add_to_cart":
      fbTrack("AddToCart", { ...money, content_ids: [properties?.product], content_type: "product" });
      break;
    case "begin_checkout":
      fbTrack("InitiateCheckout", { ...money, num_items: properties?.pieces });
      break;
    case "purchase":
      fbTrack("Purchase", { ...money, num_items: properties?.pieces });
      break;
    // A Lead is a sent enquiry, not an opened form: bulk orders are most of
    // the money, so this is the number an ad should be judged (and optimised)
    // on. Opening the form is kept as a custom event, apart from it.
    case "bulk_enquiry_submitted":
      fbTrack("Lead", { ...money, num_items: properties?.qty });
      break;
    case "bulk_quote_opened":
    case "bulk_fab_clicked":
    case "bulk_banner_clicked":
    case "bulk_occasion_clicked":
      fbTrackCustom("BulkFormOpened", { from: event });
      break;
  }
}

export function MetaPixel() {
  const pathname = usePathname();

  useEffect(() => {
    if (!PIXEL_ID) return;
    load();
    window.fbq?.("track", "PageView");
    const slug = pathname?.match(/^\/products\/([^/?#]+)/)?.[1];
    if (slug) fbTrack("ViewContent", { content_ids: [slug], content_type: "product" });
  }, [pathname]);

  return null;
}
