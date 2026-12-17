"use client";

import { useSyncExternalStore } from "react";
import { ProductCard } from "@/components/product-card";
import { groupByBand, inSection, type Occasion } from "@/lib/occasions";
import type { Product } from "@/lib/types";

const readHash = () => window.location.hash.replace("#", "");
function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

/**
 * A season page: tabs for the occasions inside it (Christmas & Secret Santa,
 * New Year, Lohri & Sankranti), and inside each tab the candles grouped by
 * budget, because gift buying starts from a budget.
 *
 * A tab can be linked to directly — /collections/winter-gifts#lohri — so a
 * Lohri reel can send people straight to the Lohri candles. An empty tab stays
 * visible and says what is coming rather than vanishing.
 */
export function SeasonSections({ products, occasion }: { products: Product[]; occasion: Occasion }) {
  const sections = occasion.sections ?? [];
  // The open tab lives in the address (#lohri), so it can be linked to and
  // survives a refresh. "all" when the hash names no tab.
  const hash = useSyncExternalStore(subscribe, readHash, () => "");
  const active = sections.some((s) => s.key === hash) ? hash : "all";

  const counts = Object.fromEntries(sections.map((s) => [s.key, products.filter((p) => inSection(p, s)).length]));
  const section = sections.find((s) => s.key === active);
  const shown = section ? products.filter((p) => inSection(p, section)) : products;
  const groups = occasion.bands ? groupByBand(shown, occasion.bands) : [{ band: null, items: shown }];

  function choose(key: string) {
    history.replaceState(null, "", key === "all" ? window.location.pathname : `#${key}`);
    window.dispatchEvent(new Event("hashchange"));
  }

  const tab = (key: string, label: string, count: number) => (
    <button
      key={key}
      type="button"
      role="tab"
      aria-selected={active === key}
      onClick={() => choose(key)}
      className={`shrink-0 rounded-full border px-4 py-2 text-[0.88rem] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember ${
        active === key
          ? "border-[#142033] bg-[#142033] text-[#e8eef4]"
          : "border-line text-ink hover:border-ink"
      }`}
    >
      {label}
      <span className={active === key ? "text-[#e8eef4]/60" : "text-ink-faint"}> {count}</span>
    </button>
  );

  return (
    <>
      <div role="tablist" aria-label="Occasions" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {tab("all", "All winter gifts", products.length)}
        {sections.map((s) => tab(s.key, s.label, counts[s.key] ?? 0))}
      </div>

      {shown.length === 0 && section ? (
        <p className="mt-10 max-w-[52ch] text-[1rem] leading-relaxed text-ink-soft">{section.empty}</p>
      ) : (
        groups.map(({ band, items }) => (
          <div key={band?.label ?? "all"} className="pt-10">
            {band && groups.length > 1 && (
              <h2 className="font-display text-[clamp(1.4rem,2.8vw,1.85rem)] leading-tight text-ink">{band.label}</h2>
            )}
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-3">
              {items.map((product, i) => (
                <ProductCard key={product.id} product={product} priority={i < 3} />
              ))}
            </div>
          </div>
        ))
      )}
    </>
  );
}
