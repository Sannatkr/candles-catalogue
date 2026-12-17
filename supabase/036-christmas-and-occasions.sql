-- 036 — Winter Gifts (Christmas & Secret Santa, New Year, Lohri & Sankranti),
-- wedding and birthday collections; the home tile order; Diwali wording taken
-- off the collection tiles; and the source of each bulk enquiry
-- (2026-12-09, widened from Christmas to winter on 2026-12-17).
--
-- Nothing is deleted, no price changes. Candles join the new collections
-- through `also_in` (they stay in their own collection too), so every new
-- collection is built from candles that are already in stock.
--
-- The Christmas and Lohri candles themselves are NOT in this file: their
-- prices, sizes and photos are not known yet. Until they are added, Winter
-- Gifts shows gifts from the existing range, grouped by budget. The page's
-- tabs fill by keyword: tag a candle "christmas", "new year" or "lohri" (in the
-- admin, Keywords) and it appears under that tab.
--
-- Safe to run twice. Run in Supabase → SQL Editor. Pages cache up to 1 h; the
-- deploy that ships the matching code clears it.

begin;

-- 1. The four new collections --------------------------------------------------

insert into public.collections (slug, name, tagline, description, cover_image, sort_order)
values
  ('winter-gifts',
   'Winter Gifts',
   'Christmas, New Year and Lohri',
   'Gifts for the cold months: Christmas and Secret Santa, New Year, and Lohri and Sankranti, sorted by budget. Every piece is 100% soy wax and poured by hand in Greater Noida.',
   '/products/red-hibiscus-sparkle-mini-hamper/red-hibiscus-sparkle-mini-hamper-1.webp',
   1),
  ('wedding-return-gifts',
   'Wedding Return Gifts',
   'For 50 to 500 guests',
   'Small urlis, tealight boxes, wax sachets and boxed mini hampers that guests can carry home. The price per piece drops as the number grows, and bulk orders get a quote the same working day.',
   '/products/blue-lotus-pond-boat-mini-hamper/blue-lotus-pond-boat-mini-hamper-1.webp',
   3),
  ('wedding-decor',
   'Wedding Décor',
   'Mandap, stage, haldi and mehendi',
   'Three-tier urlis, peacock urlis and rangoli sets that hold a stage or a table on their own, with lotus diyas and tealight boxes to line an aisle or a doorway.',
   '/products/three-tier-rose-ruby-urli-candle/three-tier-rose-ruby-urli-candle-1.webp',
   4),
  ('birthday',
   'Birthday Gifts',
   'Gifts from ₹179',
   'Wax sachets with real petals, coffee beans and shells, boxed mini hampers, a seashell jar and a brass tin. Return gifts for the party too, with the bulk rates on every page.',
   '/products/hibiscus-rose-mini-hamper/hibiscus-rose-mini-hamper-1.webp',
   5)
on conflict (slug) do update set
  name        = excluded.name,
  tagline     = excluded.tagline,
  description = excluded.description,
  cover_image = excluded.cover_image,
  sort_order  = excluded.sort_order;

-- 2. Home tile order: Winter Gifts first, the sold-out Mithai last ----------------

update public.collections set sort_order = 2 where slug = 'mini-hampers';
update public.collections set sort_order = 6 where slug = 'festive-candles';
update public.collections set sort_order = 7 where slug = 'wax-sachets';
update public.collections set sort_order = 8 where slug = 'ocean-theme';
update public.collections set sort_order = 9 where slug = 'mithai-candles';

-- 3. Put existing candles into the new collections (and add search words) -----
-- array(select distinct …) keeps it safe to run twice.

-- Winter Gifts, Christmas & Secret Santa tab: neutral gifts, red-and-gold
-- where possible.
update public.products set
  also_in  = array(select distinct x from unnest(coalesce(also_in, '{}') || '{winter-gifts}'::text[]) x),
  keywords = array(select distinct x from unnest(coalesce(keywords, '{}') || '{christmas gift,secret santa}'::text[]) x)
where slug in (
  'hibiscus-wax-sachet', 'sunflower-wax-sachet', 'floral-tealight-box', 'poker-tealight-box',
  'orange-wax-sachet', 'coffee-wax-sachet', 'ruffle-shell-stand-candle',
  'red-hibiscus-sparkle-mini-hamper', 'red-marigold-ring-mini-hamper', 'hibiscus-rose-mini-hamper',
  'teen-patti-cards-mini-hamper',                                   -- up to ₹299
  'mandala-duo-gift-box', 'hibiscus-urli-candle',                   -- up to ₹499
  'poker-urli-candle', 'brass-tin-candle', 'seashell-jar-candle'    -- up to ₹999
);

-- Winter Gifts, New Year tab: card-night pieces and desk gifts. Several are
-- in the Christmas tab too; a candle can sit under more than one.
update public.products set
  also_in  = array(select distinct x from unnest(coalesce(also_in, '{}') || '{winter-gifts}'::text[]) x),
  keywords = array(select distinct x from unnest(coalesce(keywords, '{}') || '{new year,new year gift}'::text[]) x)
where slug in (
  'teen-patti-cards-mini-hamper', 'poker-tealight-box', 'poker-urli-candle',
  'brass-tin-candle', 'seashell-jar-candle', 'mandala-duo-gift-box', 'coffee-wax-sachet',
  'orange-wax-sachet'
);

-- (Lohri & Sankranti tab: empty until the Lohri candles are added with the
-- keyword "lohri". The page says they are on their way.)

-- Wedding return gifts: small, light, ₹95–₹299 a piece.
update public.products set
  also_in  = array(select distinct x from unnest(coalesce(also_in, '{}') || '{wedding-return-gifts}'::text[]) x),
  keywords = array(select distinct x from unnest(coalesce(keywords, '{}') || '{wedding,return gift}'::text[]) x)
where slug in (
  'lotus-diya-candle', 'designer-lotus-candle', 'mogra-urli-candle', 'floral-tealight-box',
  'red-peacock-tealight-candle', 'red-lotus-small-urli-candle', 'green-pond-urli-candle',
  'floral-ring-urli-tealight-holder', 'hibiscus-urli-sparkle-candle', 'sunflower-urli-sparkle-candle',
  'emerald-lily-pond-urli-candle', 'sapphire-lotus-pond-urli-candle', 'rose-petal-wax-sachet',
  'blue-lotus-pond-boat-mini-hamper', 'blue-pond-pearl-lotus-mini-hamper',
  'mint-frangipani-pearl-mini-hamper', 'pale-blue-marigold-pearl-mini-hamper',
  'yellow-dahlia-garden-mini-hamper', 'red-bloom-lily-pond-mini-hamper', 'elephant-urli-candle'
);

-- Wedding décor: the big pieces, plus diyas and tealights for aisles.
update public.products set
  also_in  = array(select distinct x from unnest(coalesce(also_in, '{}') || '{wedding-decor}'::text[]) x),
  keywords = array(select distinct x from unnest(coalesce(keywords, '{}') || '{wedding,decor}'::text[]) x)
where slug in (
  'three-tier-pearl-urli-candle', 'three-tier-sky-blue-urli-candle', 'three-tier-rose-ruby-urli-candle',
  'three-tier-haldi-kumkum-urli-candle', 'three-tier-blush-pink-urli-candle',
  'three-tier-mint-marigold-urli-candle', 'three-tier-pink-ombre-urli-candle',
  'peacock-urli-candle', 'peacock-pond-urli-candle', 'lotus-rangoli-urli-set', 'peacock-rangoli-urli-set',
  'festive-lotus-urli-bowl-candle', 'marigold-diya-festive-urli-candle', 'mogra-urli-bowl-candle',
  'lotus-pond-urli-candle', 'yellow-pond-lotus-urli-candle', 'lotus-boat-tealight-box', 'lotus-diya-candle'
);

-- Birthday: gifts that suit anyone, any month.
update public.products set
  also_in  = array(select distinct x from unnest(coalesce(also_in, '{}') || '{birthday}'::text[]) x),
  keywords = array(select distinct x from unnest(coalesce(keywords, '{}') || '{birthday,birthday gift}'::text[]) x)
where slug in (
  'hibiscus-wax-sachet', 'sunflower-wax-sachet', 'rose-petal-wax-sachet', 'coffee-wax-sachet',
  'orange-wax-sachet', 'seashell-wax-sachet', 'blue-ocean-shell-wax-sachet',
  'hibiscus-rose-mini-hamper', 'yellow-dahlia-garden-mini-hamper', 'mint-frangipani-pearl-mini-hamper',
  'teen-patti-cards-mini-hamper', 'ruffle-shell-stand-candle', 'mandala-duo-gift-box',
  'brass-tin-candle', 'seashell-jar-candle'
);

-- 4. Diwali wording off the collection tiles ----------------------------------

update public.collections set
  tagline     = 'Urlis, lotus ponds and diyas',
  description = 'Brass urlis, lotus ponds and diya sets in 100% soy wax, for weddings, pooja and gifting.'
where slug = 'festive-candles';

-- The Mini Hampers tile led with the Diwali basket photo.
update public.collections set
  description = 'Candle hampers packed and ready to gift, from a single urli box to a full basket.',
  cover_image = '/products/yellow-dahlia-garden-mini-hamper/yellow-dahlia-garden-mini-hamper-1.webp'
where slug = 'mini-hampers';

-- Seven three-tier urlis say "a mantel all through Diwali".
update public.products set
  description = replace(description, 'a mantel all through Diwali', 'a mantel through the wedding season')
where description like '%a mantel all through Diwali%';

-- 5. Where each bulk enquiry came from (same idea as 033 for orders) ----------
-- `arrived_via`, not `source`: bookings.source already means website/manual.

alter table public.bookings
  add column if not exists arrived_via  text,   -- meta_ads | social | google | direct | other
  add column if not exists utm_source   text,
  add column if not exists utm_medium   text,
  add column if not exists utm_campaign text,
  add column if not exists fbclid       text,
  add column if not exists referrer     text,
  add column if not exists landing_path text;

commit;

-- CHECK — run after. Expect 9 collections in this order:
-- winter-gifts 16 · mini-hampers 16 · wedding-return-gifts 20 · wedding-decor 18 ·
-- birthday 15 · festive-candles 54 · wax-sachets 7 · ocean-theme 1 · mithai-candles 10
-- (counts include sold-out candles). The second check should say 7.
select c.sort_order, c.slug, c.name,
       (select count(*) from public.products p
         where p.collection_slug = c.slug or c.slug = any(p.also_in)) as candles
from public.collections c
order by c.sort_order;

select count(*) as bookings_source_columns_added
from information_schema.columns
where table_schema = 'public' and table_name = 'bookings'
  and column_name in ('arrived_via','utm_source','utm_medium','utm_campaign','fbclid','referrer','landing_path');

-- Winter tabs: expect christmas 16, new_year 8, lohri 0.
select
  count(*) filter (where 'secret santa' = any(keywords)) as christmas,
  count(*) filter (where 'new year' = any(keywords))     as new_year,
  count(*) filter (where 'lohri' = any(keywords))        as lohri
from public.products where 'winter-gifts' = any(also_in);
