import { notFound } from "next/navigation";
import { CollectionBanner } from "@/components/collection-banner";
import { OccasionBulkStrip } from "@/components/occasion-bulk-strip";
import { ProductCard } from "@/components/product-card";
import { Reveal } from "@/components/reveal";
import { SeasonSections } from "@/components/season-sections";
import { showcaseProducts } from "@/lib/collage";
import { getCollection, getCollections, getProducts, getSettings, inCollection } from "@/lib/data";
import { OCCASIONS, groupByBand } from "@/lib/occasions";
import { isWinter } from "@/lib/season";
import type { Product } from "@/lib/types";

export async function generateStaticParams() {
  const collections = await getCollections();
  return collections.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const collection = await getCollection(slug);
  return {
    title: collection?.name ?? "Collection",
    description: collection?.tagline,
    alternates: { canonical: `/collections/${slug}` },
  };
}

function Grid({ products }: { products: Product[] }) {
  return (
    <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-3">
      {products.map((product, i) => (
        <Reveal key={product.id} delay={(i % 3) * 80}>
          <ProductCard product={product} priority={i < 3} />
        </Reveal>
      ))}
    </div>
  );
}

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [collection, all, settings] = await Promise.all([getCollection(slug), getProducts(), getSettings()]);
  if (!collection) notFound();

  const occasion = OCCASIONS[slug];
  const products = all.filter((p) => inCollection(p, slug));
  // On an occasion page, candles made for it lead and the ones visiting from
  // another collection follow; in stock before sold out, so a gift page never
  // opens on a candle that cannot be bought. Other collections keep their
  // hand-set order.
  if (occasion) {
    products.sort(
      (a, b) =>
        Number(b.inStock) - Number(a.inStock) ||
        Number(b.collectionSlug === slug) - Number(a.collectionSlug === slug),
    );
  }
  // The dearest pieces float in the banner; the cheapest sets the "from".
  const floating = showcaseProducts(collection, all).sort((a, b) => b.basePrice - a.basePrice);
  const from = products.length ? Math.min(...products.map((p) => p.basePrice)) : 0;
  const groups = occasion?.bands ? groupByBand(products, occasion.bands) : null;

  return (
    <>
      <CollectionBanner
        collection={collection}
        products={floating}
        count={products.length}
        from={from}
        winter={Boolean(occasion?.sections) && isWinter()}
      />

      {occasion && (
        <OccasionBulkStrip
          occasion={occasion}
          collectionSlug={slug}
          fragrances={settings.fragrances}
          instagramHandle={settings.instagramHandle}
          businessName={settings.businessName}
        />
      )}

      <section className="mx-auto max-w-[1240px] px-5 pt-14 sm:px-8">
        {products.length === 0 ? (
          <p className="mt-8 text-ink-soft">Nothing published in this collection yet.</p>
        ) : occasion?.sections ? (
          <SeasonSections products={products} occasion={occasion} />
        ) : groups && groups.length > 1 ? (
          <>
            {/* Secret Santa starts from a budget, so the page does too. */}
            <nav aria-label="Budgets" className="flex flex-wrap gap-2">
              {groups.map(({ band, items }) => (
                <a
                  key={band.label}
                  href={`#budget-${band.max}`}
                  className="rounded-full border border-line px-4 py-2 text-[0.86rem] text-ink transition-colors hover:border-ink"
                >
                  {band.label} <span className="text-ink-faint">· {items.length}</span>
                </a>
              ))}
            </nav>
            {groups.map(({ band, items }) => (
              <div key={band.label} id={`budget-${band.max}`} className="scroll-mt-24 pt-12">
                <h2 className="font-display text-[clamp(1.5rem,3vw,2rem)] leading-tight text-ink">{band.label}</h2>
                <Grid products={items} />
              </div>
            ))}
          </>
        ) : (
          <>
            <p className="eyebrow">
              {products.length} {products.length === 1 ? "design" : "designs"}
            </p>
            <Grid products={products} />
          </>
        )}
      </section>
    </>
  );
}
