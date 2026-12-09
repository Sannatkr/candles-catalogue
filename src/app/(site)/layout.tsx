import { BulkFab } from "@/components/bulk-fab";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SeasonBar } from "@/components/season-bar";
import { getCollection, getSettings } from "@/lib/data";
import { ShopConfigProvider } from "@/lib/shop-config";
import { instagramDmLink } from "@/lib/format";
import { CHRISTMAS } from "@/lib/season";

/**
 * The catalogue is edited in the admin and sometimes straight in Supabase, so
 * pages must not stay frozen at the shape they had when the site was built.
 * Admin saves call revalidatePath for an instant refresh; this is the backstop
 * that picks up anything changed outside the app, so it only needs to be
 * slow — at 60s every page in this segment rewrote its cache entry once a
 * minute, which alone burned through Vercel's 200k/month ISR write tier.
 */
export const revalidate = 3600;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, christmas] = await Promise.all([
    getSettings(),
    getCollection(CHRISTMAS.collectionSlug),
  ]);

  return (
    <ShopConfigProvider bulkTiers={settings.bulkTiers}>
      <div className="flex min-h-dvh flex-col">
        {/* Until the Christmas collection exists, the bar points at them all. */}
        <SeasonBar href={christmas ? `/collections/${christmas.slug}` : "/collections"} />
        <SiteHeader
          businessName={settings.businessName}
          instagramHref={instagramDmLink(settings.instagramHandle)}
        />
        <main className="flex-1">{children}</main>
        <SiteFooter settings={settings} />
        <BulkFab
          fragrances={settings.fragrances}
          instagramHandle={settings.instagramHandle}
          businessName={settings.businessName}
        />
      </div>
    </ShopConfigProvider>
  );
}
