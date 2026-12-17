-- 038 — Winter Gifts holds only the winter candles (2026-12-17).
--
-- 036 filled Winter Gifts with 16 everyday gifts (sachets, tealight boxes,
-- urlis) through `also_in`. Now that the 13 Christmas candles (037) are in,
-- the owner wants the page to show only those. The 16 stay in their own
-- collections; only the "winter-gifts" entry is taken off them.
--
-- The New Year tab would be empty after that, so four of the winter candles
-- that are not Santa-only are tagged "new year": the tree jar, the bubble set,
-- the snowman trio and the frosted tree pair. The collection cover becomes
-- the Christmas log centrepiece.
--
-- Safe to run twice. Run BEFORE the deploy that ships the matching home page.

begin;

update public.products
set also_in = array_remove(also_in, 'winter-gifts')
where 'winter-gifts' = any(also_in);

update public.products set
  keywords = array(select distinct x from unnest(coalesce(keywords, '{}') || '{new year,new year gift}'::text[]) x)
where slug in ('snowy-tree-jar-candle', 'christmas-bubble-candle-set', 'snowman-trio-candles', 'frosted-christmas-tree-pair');

update public.collections set
  cover_image = '/products/christmas-log-centrepiece/christmas-log-centrepiece-1.webp'
where slug = 'winter-gifts';

commit;

-- CHECK — expect total 13, christmas 13, new_year 4, lohri 0.
select
  count(*)                                               as total,
  count(*) filter (where 'secret santa' = any(keywords)) as christmas,
  count(*) filter (where 'new year' = any(keywords))     as new_year,
  count(*) filter (where 'lohri' = any(keywords))        as lohri
from public.products
where collection_slug = 'winter-gifts' or 'winter-gifts' = any(also_in);
