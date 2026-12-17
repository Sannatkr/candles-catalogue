-- 039 — Five more Christmas candles in Winter Gifts (2026-12-17).
--
-- From the owner's second AirDrop (7 photos; the tree tray and the pine
-- cloche have two photos each). Same rules as 037: placeholder prices, no
-- MRP, sizes and burn time 0 for the admin, guessed weights, bulk rungs from
-- 10 pieces. The pine cloche and the holly tealights also go under New Year.
-- Safe to run twice. Run BEFORE the deploy that ships the photos.

insert into public.products
  (slug, name, collection_slug, tagline, description, images, keywords,
   fragrance, wax_type, wick_type, burn_time_hours, height_cm, diameter_cm, length_cm,
   weight_grams, pack_weight_grams, base_price, mrp, min_qty, max_qty, free_ship_qty,
   bulk_pricing, tier_prices, packaging, in_stock, featured, sort_order)
values
  ('gold-star-stocking-candle', 'Gold Star Stocking Candle', 'winter-gifts',
   'A star tray with a little stocking',
   'White wax poured into a star-shaped tray with a gold rim, scattered with gold stars and topped with a small teal-and-red Christmas stocking. Two wicks, and a tray that stays pretty after the candle is done. Hand-poured in 100% soy wax.',
   '{/products/gold-star-stocking-candle/gold-star-stocking-candle-1.webp}',
   '{star,stocking,tray candle,gold,christmas,christmas gift,secret santa,gift,soy candle}',
   '', '100% natural soy wax', 'Cotton, lead-free', 0, 0, 0, 0,
   260, 400, 349, 0, 1, 50, 0,
   true, '{"10": 321, "25": 304, "50": 279, "100": 255, "200": 234}',
   'Star tray', true, false, 14),

  ('christmas-tree-tray-candle', 'Christmas Tree Tray Candle', 'winter-gifts',
   'A tree-shaped tray, boxed with twine',
   'White wax in a tree-shaped tray with a green rim, sprinkled with gold and red confetti and lit by two wicks. Comes in a white window box tied with red-and-green twine and a little bell, ready to gift. Hand-poured in 100% soy wax.',
   '{/products/christmas-tree-tray-candle/christmas-tree-tray-candle-1.webp,/products/christmas-tree-tray-candle/christmas-tree-tray-candle-2.webp}',
   '{christmas tree,tree,tray candle,gift box,christmas,christmas gift,secret santa,gift,soy candle}',
   '', '100% natural soy wax', 'Cotton, lead-free', 0, 0, 0, 0,
   300, 450, 399, 0, 1, 50, 0,
   true, '{"10": 367, "25": 347, "50": 319, "100": 291, "200": 267}',
   'White window box with twine', true, false, 15),

  ('pine-tree-cloche-candle', 'Pine Tree Cloche Candle', 'winter-gifts',
   'A green tree under a glass dome',
   'A layered green pine tree standing on white wax in a clear glass, covered with a glass cloche tied with red-and-white twine and a bell. A small snow-globe for a desk or a bedside table. Hand-poured in 100% soy wax.',
   '{/products/pine-tree-cloche-candle/pine-tree-cloche-candle-1.webp,/products/pine-tree-cloche-candle/pine-tree-cloche-candle-2.webp}',
   '{christmas tree,tree,cloche,glass,snow globe,christmas,christmas gift,secret santa,gift,soy candle,new year,new year gift}',
   '', '100% natural soy wax', 'Cotton, lead-free', 0, 0, 0, 0,
   350, 550, 499, 0, 1, 50, 0,
   true, '{"10": 459, "25": 434, "50": 399, "100": 364, "200": 334}',
   'Glass with glass cloche', true, false, 16),

  ('red-star-santa-hat-candle', 'Red Star Santa Hat Candle', 'winter-gifts',
   'A star tray with a Santa hat',
   'White wax in a star-shaped tray with a red rim, finished with tiny pearls and a red Santa hat on top. Bright on a dinner table or a window sill, and easy to gift. Hand-poured in 100% soy wax.',
   '{/products/red-star-santa-hat-candle/red-star-santa-hat-candle-1.webp}',
   '{star,santa hat,tray candle,red,christmas,christmas gift,secret santa,gift,soy candle}',
   '', '100% natural soy wax', 'Cotton, lead-free', 0, 0, 0, 0,
   260, 400, 349, 0, 1, 50, 0,
   true, '{"10": 321, "25": 304, "50": 279, "100": 255, "200": 234}',
   'Star tray', true, false, 17),

  ('holly-tealight-box', 'Holly Tealight Box', 'winter-gifts',
   'Eight tealights with holly on top',
   'Eight white tealights, each topped with a sprig of green holly and red berries, packed in a white gift box. Line a table, fill a window, or split them across a team. Hand-poured in 100% soy wax.',
   '{/products/holly-tealight-box/holly-tealight-box-1.webp}',
   '{tealight,holly,box of 8,set of 8,christmas,christmas gift,secret santa,gift,soy candle,new year,new year gift}',
   '', '100% natural soy wax', 'Cotton, lead-free', 0, 0, 0, 0,
   200, 320, 249, 0, 1, 50, 0,
   true, '{"10": 229, "25": 217, "50": 199, "100": 182, "200": 167}',
   'Box of 8', true, false, 18)
on conflict (slug) do nothing;

-- CHECK — expect total 18, christmas 18, new_year 6, lohri 0.
select
  count(*)                                               as total,
  count(*) filter (where 'secret santa' = any(keywords)) as christmas,
  count(*) filter (where 'new year' = any(keywords))     as new_year,
  count(*) filter (where 'lohri' = any(keywords))        as lohri
from public.products
where collection_slug = 'winter-gifts' or 'winter-gifts' = any(also_in);
