-- 037 — The first Christmas candles: 13 designs in Winter Gifts (2026-12-17).
--
-- Prices are starting points set by the website team; change them in the
-- admin. Sizes and burn time are left at 0 on purpose: the owner fills them in
-- the admin. Weights are guesses for the courier until measured. No MRP, so no
-- strike-through price is shown. Bulk rates step down from 10 pieces, like the
-- other gifts. Photos ship with the website deploy (public/products/…).
--
-- All 13 have the keywords "christmas" and "secret santa", so they appear under
-- the Christmas & Secret Santa tab of Winter Gifts. Safe to run twice: a
-- candle that already exists is left as it is.
--
-- Run this BEFORE the deploy. Until the deploy lands (about 2 minutes) the
-- site's cached pages do not show these candles yet, so nobody sees a missing photo.

insert into public.products
  (slug, name, collection_slug, tagline, description, images, keywords,
   fragrance, wax_type, wick_type, burn_time_hours, height_cm, diameter_cm, length_cm,
   weight_grams, pack_weight_grams, base_price, mrp, min_qty, max_qty, free_ship_qty,
   bulk_pricing, tier_prices, packaging, in_stock, featured, sort_order)
values
  ('snowy-tree-jar-candle', 'Snowy Tree Jar Candle', 'winter-gifts',
   'A white tree in a glass jar',
   'A frosted white Christmas tree poured inside a clear glass jar, finished with a green satin bow and a little gold bell on the lid. A small winter scene that sits on a desk or a shelf all season. Hand-poured in 100% soy wax.',
   '{/products/snowy-tree-jar-candle/snowy-tree-jar-candle-1.webp}',
   '{jar,tree,christmas tree,glass jar,christmas,christmas gift,secret santa,gift,soy candle}',
   '', '100% natural soy wax', 'Cotton, lead-free', 0, 0, 0, 0,
   350, 550, 449, 0, 1, 50, 0,
   true, '{"10": 413, "25": 391, "50": 359, "100": 328, "200": 301}',
   'Glass jar with bow', true, true, 1),

  ('snow-reindeer-candle-pair', 'Snow Reindeer Candle Pair', 'winter-gifts',
   'Two white reindeer with red noses',
   'A pair of white reindeer candles with red noses, red collars and tiny gold bells. Sweet on a mantel or a dinner table, and an easy Secret Santa gift. Hand-poured in 100% soy wax.',
   '{/products/snow-reindeer-candle-pair/snow-reindeer-candle-pair-1.webp}',
   '{reindeer,rudolph,pair,set of 2,christmas,christmas gift,secret santa,gift,soy candle}',
   '', '100% natural soy wax', 'Cotton, lead-free', 0, 0, 0, 0,
   220, 350, 349, 0, 1, 50, 0,
   true, '{"10": 321, "25": 304, "50": 279, "100": 255, "200": 234}',
   'Set of 2', true, true, 2),

  ('santa-trio-candles', 'Santa Trio Candles', 'winter-gifts',
   'Three Santas in white, pink and red',
   'Three tall Santa candles with long beards and hooded robes, in white, blush pink and deep red. Set them in a row for a quiet Christmas corner. Hand-poured in 100% soy wax.',
   '{/products/santa-trio-candles/santa-trio-candles-1.webp}',
   '{santa,father christmas,trio,set of 3,christmas,christmas gift,secret santa,gift,soy candle}',
   '', '100% natural soy wax', 'Cotton, lead-free', 0, 0, 0, 0,
   300, 450, 399, 0, 1, 50, 0,
   true, '{"10": 367, "25": 347, "50": 319, "100": 291, "200": 267}',
   'Set of 3', true, true, 3),

  ('christmas-bubble-candle-set', 'Christmas Bubble Candle Set', 'winter-gifts',
   'Bubble candles in red, white and green',
   'Bubble candles in Christmas colours: a tall red-and-white stack, a white cube and small two-tone bubbles in green and red. Group them on a tray or give them one by one. Hand-poured in 100% soy wax.',
   '{/products/christmas-bubble-candle-set/christmas-bubble-candle-set-1.webp}',
   '{bubble candle,cube,stack,aesthetic,christmas,christmas gift,secret santa,gift,soy candle}',
   '', '100% natural soy wax', 'Cotton, lead-free', 0, 0, 0, 0,
   400, 600, 449, 0, 1, 50, 0,
   true, '{"10": 413, "25": 391, "50": 359, "100": 328, "200": 301}',
   'Assorted set', true, false, 4),

  ('christmas-gnome-trio', 'Christmas Gnome Trio', 'winter-gifts',
   'Three bearded gnomes in white, red and green',
   'Three bearded Christmas gnomes in tall pointed hats, one each in white, red and green. A playful set for a shelf, a window sill or an office desk. Hand-poured in 100% soy wax.',
   '{/products/christmas-gnome-trio/christmas-gnome-trio-1.webp}',
   '{gnome,santa,trio,set of 3,christmas,christmas gift,secret santa,gift,soy candle}',
   '', '100% natural soy wax', 'Cotton, lead-free', 0, 0, 0, 0,
   300, 450, 399, 0, 1, 50, 0,
   true, '{"10": 367, "25": 347, "50": 319, "100": 291, "200": 267}',
   'Set of 3', true, false, 5),

  ('stocking-gift-cup-candle-duo', 'Stocking & Gift Cup Candle Duo', 'winter-gifts',
   'Two cup candles in a red gift box',
   'Two ceramic cup candles, one topped with a red stocking and one with a wrapped gift, packed in a red Christmas window box. The cups stay useful after the wax is gone. Hand-poured in 100% soy wax.',
   '{/products/stocking-gift-cup-candle-duo/stocking-gift-cup-candle-duo-1.webp,/products/stocking-gift-cup-candle-duo/stocking-gift-cup-candle-duo-2.webp}',
   '{cup candle,ceramic,stocking,gift box,duo,set of 2,christmas,christmas gift,secret santa,gift,soy candle}',
   '', '100% natural soy wax', 'Cotton, lead-free', 0, 0, 0, 0,
   450, 700, 549, 0, 1, 50, 0,
   true, '{"10": 505, "25": 478, "50": 439, "100": 401, "200": 368}',
   'Red window gift box', true, false, 6),

  ('reindeer-pair-gift-box', 'Reindeer Pair Gift Box', 'winter-gifts',
   'A teal and a red reindeer, boxed',
   'Two flat reindeer candles, one teal and one red, each with a ribbon and a gold bell, in a white window box. Ready to hand over as a Secret Santa gift. Hand-poured in 100% soy wax.',
   '{/products/reindeer-pair-gift-box/reindeer-pair-gift-box-1.webp}',
   '{reindeer,pair,gift box,set of 2,christmas,christmas gift,secret santa,gift,soy candle}',
   '', '100% natural soy wax', 'Cotton, lead-free', 0, 0, 0, 0,
   160, 280, 299, 0, 1, 50, 0,
   true, '{"10": 275, "25": 260, "50": 239, "100": 218, "200": 200}',
   'White window gift box', true, false, 7),

  ('red-santa-candle', 'Red Santa Candle', 'winter-gifts',
   'Santa with his sack, in deep red',
   'A detailed Santa candle in deep red, carrying a wreath and a sack of gifts. A bold single piece for a mantel, a console or a festive table. Hand-poured in 100% soy wax.',
   '{/products/red-santa-candle/red-santa-candle-1.webp}',
   '{santa,father christmas,red,christmas,christmas gift,secret santa,gift,soy candle}',
   '', '100% natural soy wax', 'Cotton, lead-free', 0, 0, 0, 0,
   300, 450, 349, 0, 1, 50, 0,
   true, '{"10": 321, "25": 304, "50": 279, "100": 255, "200": 234}',
   'Single piece', true, false, 8),

  ('snowman-trio-candles', 'Snowman Trio Candles', 'winter-gifts',
   'Three snowmen in knitted red caps',
   'Three snowman candles in white, pink and mint green, each in a red knitted cap. Cheerful in a row, and easy to split into three small gifts. Hand-poured in 100% soy wax.',
   '{/products/snowman-trio-candles/snowman-trio-candles-1.webp}',
   '{snowman,trio,set of 3,winter,christmas,christmas gift,secret santa,gift,soy candle}',
   '', '100% natural soy wax', 'Cotton, lead-free', 0, 0, 0, 0,
   300, 450, 399, 0, 1, 50, 0,
   true, '{"10": 367, "25": 347, "50": 319, "100": 291, "200": 267}',
   'Set of 3', true, false, 9),

  ('frosted-christmas-tree-pair', 'Frosted Christmas Tree Pair', 'winter-gifts',
   'Two green trees with snowy tips',
   'Two layered Christmas tree candles in green, one tipped with white like fresh snow. A tall-and-small pair for a table centre or a bookshelf. Hand-poured in 100% soy wax.',
   '{/products/frosted-christmas-tree-pair/frosted-christmas-tree-pair-1.webp}',
   '{christmas tree,tree,pair,set of 2,christmas,christmas gift,secret santa,gift,soy candle}',
   '', '100% natural soy wax', 'Cotton, lead-free', 0, 0, 0, 0,
   260, 400, 349, 0, 1, 50, 0,
   true, '{"10": 321, "25": 304, "50": 279, "100": 255, "200": 234}',
   'Set of 2', true, false, 10),

  ('teal-christmas-tree-candle', 'Teal Christmas Tree Candle', 'winter-gifts',
   'A single layered tree in deep teal',
   'A layered Christmas tree candle in deep teal. A small, simple gift that works for a whole team. Hand-poured in 100% soy wax.',
   '{/products/teal-christmas-tree-candle/teal-christmas-tree-candle-1.webp}',
   '{christmas tree,tree,teal,christmas,christmas gift,secret santa,gift,soy candle}',
   '', '100% natural soy wax', 'Cotton, lead-free', 0, 0, 0, 0,
   150, 250, 199, 0, 1, 50, 0,
   true, '{"10": 183, "25": 173, "50": 159, "100": 145, "200": 133}',
   'Single piece', true, false, 11),

  ('santa-cup-candle', 'Santa Cup Candle', 'winter-gifts',
   'A smiling Santa on a ceramic cup',
   'A soy candle poured into a white ceramic cup printed with a smiling Santa and gold snowflakes. Light it through December and keep the cup after. Hand-poured in 100% soy wax.',
   '{/products/santa-cup-candle/santa-cup-candle-1.webp}',
   '{cup candle,ceramic,santa,christmas,christmas gift,secret santa,gift,soy candle}',
   '', '100% natural soy wax', 'Cotton, lead-free', 0, 0, 0, 0,
   250, 400, 299, 0, 1, 50, 0,
   true, '{"10": 275, "25": 260, "50": 239, "100": 218, "200": 200}',
   'Ceramic cup', true, false, 12),

  ('christmas-log-centrepiece', 'Christmas Log Centrepiece', 'winter-gifts',
   'A wooden tray with a tree, a snowman and Santa',
   'A table centrepiece in a natural wooden bark tray: a green tree, a white snowman and a red Santa standing in a bed of wax, surrounded by tiny gift-box candles. Made for the Christmas dinner table. Hand-poured in 100% soy wax.',
   '{/products/christmas-log-centrepiece/christmas-log-centrepiece-1.webp,/products/christmas-log-centrepiece/christmas-log-centrepiece-2.webp}',
   '{centrepiece,centerpiece,log,wooden tray,table decor,santa,snowman,christmas tree,christmas,christmas gift,secret santa,gift,soy candle}',
   '', '100% natural soy wax', 'Cotton, lead-free', 0, 0, 0, 0,
   900, 1300, 999, 0, 1, 50, 0,
   true, '{"10": 919, "25": 869, "50": 799, "100": 729, "200": 669}',
   'Wooden bark tray', true, false, 13)
on conflict (slug) do nothing;

-- CHECK — expect 13 rows, every one in_stock true, prices ₹199 to ₹999.
select sort_order, slug, name, base_price, in_stock
from public.products
where collection_slug = 'winter-gifts'
order by sort_order;

-- And the Winter Gifts tabs: expect christmas 29, new_year 8, lohri 0.
select
  count(*) filter (where 'secret santa' = any(keywords)) as christmas,
  count(*) filter (where 'new year' = any(keywords))     as new_year,
  count(*) filter (where 'lohri' = any(keywords))        as lohri
from public.products
where collection_slug = 'winter-gifts' or 'winter-gifts' = any(also_in);
