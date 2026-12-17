/**
 * The winter ground for the dark banners, in place of the lotus rosette
 * (which reads as Diwali). Three quiet things, all in the same gold hairline
 * as the rest of the banner so nothing competes with the candle photos:
 *
 * - a line of pine trees standing in the snow along the bottom edge, thick at
 *   the sides and thin in the middle, so the buttons and photos stay clear;
 *   the tallest wears a star and has a small wrapped gift at its foot;
 * - (optionally) three baubles hanging from the top edge in the gap between
 *   the words and the photos, swinging a few degrees;
 * - a handful of four-point stars that twinkle.
 *
 * Every motion stops under reduced motion (see globals.css).
 */

const GOLD = "#e5c07b";

/** A pine as one closed outline: tiers stepping out on each side, a trunk. */
function pine(x: number, base: number, h: number): string {
  const tiers = 3;
  const top = base - h;
  const trunk = h * 0.1;
  const body = h - trunk;
  const pts: [number, number][] = [];
  // Right side, top to bottom.
  for (let k = 0; k < tiers; k++) {
    const tierBase = top + (body * (k + 1)) / tiers;
    const half = (h * 0.34 * (k + 1)) / tiers + h * 0.06;
    pts.push([x + half, tierBase]);
    if (k < tiers - 1) pts.push([x + half * 0.42, tierBase]);
  }
  const trunkW = Math.max(2.5, h * 0.05);
  pts.push([x + trunkW, base - trunk], [x + trunkW, base], [x - trunkW, base], [x - trunkW, base - trunk]);
  // Left side, bottom to top (mirror of the right).
  for (let k = tiers - 1; k >= 0; k--) {
    const tierBase = top + (body * (k + 1)) / tiers;
    const half = (h * 0.34 * (k + 1)) / tiers + h * 0.06;
    if (k < tiers - 1) pts.push([x - half * 0.42, tierBase]);
    pts.push([x - half, tierBase]);
  }
  return `M${x},${top} ` + pts.map(([px, py]) => `L${px.toFixed(1)},${py.toFixed(1)}`).join(" ") + " Z";
}

// x, height — dense at the edges, sparse in the middle.
const TREES: [number, number][] = [
  [30, 92], [88, 138], [150, 78], [214, 176], [282, 104], [340, 64],
  [520, 46], [610, 58],
  [900, 52], [1010, 44],
  [1120, 70], [1178, 122], [1246, 88], [1310, 158], [1378, 100], [1430, 70],
];
const STAR_TREE = 3; // the tall one on the left

function star(cx: number, cy: number, r: number): string {
  const i = r * 0.28;
  return `M${cx},${cy - r} L${cx + i},${cy - i} L${cx + r},${cy} L${cx + i},${cy + i} L${cx},${cy + r} L${cx - i},${cy + i} L${cx - r},${cy} L${cx - i},${cy - i} Z`;
}

const SKY_STARS: { left: string; top: string; size: number; delay: string }[] = [
  { left: "6%", top: "14%", size: 9, delay: "0s" },
  { left: "31%", top: "8%", size: 7, delay: "1.6s" },
  { left: "44%", top: "30%", size: 6, delay: "3.1s" },
  { left: "71%", top: "6%", size: 8, delay: "0.8s" },
  { left: "93%", top: "22%", size: 10, delay: "2.4s" },
  { left: "86%", top: "52%", size: 6, delay: "4s" },
];

export function WinterScene({ baubles = false }: { baubles?: boolean }) {
  const [sx, sh] = TREES[STAR_TREE];
  const ground = 200;
  return (
    <>
      {/* Trees in the snow, anchored to the bottom edge. */}
      <svg
        aria-hidden
        viewBox="0 0 1440 200"
        preserveAspectRatio="xMidYMax slice"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[26%] w-full sm:h-[32%]"
      >
        <g fill="none" stroke={GOLD} strokeWidth={1.1} strokeLinejoin="round" opacity={0.34}>
          {TREES.map(([x, h]) => (
            <path key={x} d={pine(x, ground - 14, h)} />
          ))}
          {/* A small wrapped gift at the foot of the tall tree. */}
          <g transform={`translate(${sx + 34}, ${ground - 40})`}>
            <rect x={0} y={0} width={26} height={22} rx={1.5} />
            <path d="M13,0 V22 M0,9 H26" />
            <path d="M13,0 C8,-9 2,-5 13,0 C24,-5 18,-9 13,0" />
          </g>
        </g>
        <path d={star(sx, ground - 14 - sh - 11, 9)} fill={GOLD} opacity={0.75} className="twinkle" />
      </svg>

      {/* Baubles on threads from the top edge, between the words and photos. */}
      {baubles && (
        <div aria-hidden className="pointer-events-none absolute top-0 left-[50%] hidden h-full lg:block">
          {[
            { x: 0, len: 70, r: 11, delay: "0s" },
            { x: 38, len: 112, r: 15, delay: "-2.2s" },
            { x: 74, len: 46, r: 9, delay: "-4.1s" },
          ].map((b) => (
            <svg
              key={b.x}
              width={b.r * 2 + 4}
              height={b.len + b.r * 2 + 8}
              className="bauble-swing absolute top-0"
              style={{ left: b.x, animationDelay: b.delay }}
            >
              <g stroke={GOLD} fill="none" strokeWidth={1}>
                <line x1={b.r + 2} y1={0} x2={b.r + 2} y2={b.len} opacity={0.4} />
                <rect x={b.r - 2} y={b.len} width={8} height={5} rx={1} opacity={0.6} />
                <circle cx={b.r + 2} cy={b.len + 5 + b.r} r={b.r} opacity={0.55} />
                <path
                  d={`M${2 + b.r * 0.15},${b.len + 5 + b.r} Q${b.r + 2},${b.len + 5 + b.r * 1.45} ${b.r * 1.85 + 2},${b.len + 5 + b.r}`}
                  opacity={0.4}
                />
              </g>
            </svg>
          ))}
        </div>
      )}

      {/* A few stars in the sky; on a phone only the ones at the right edge,
          clear of the words. */}
      {SKY_STARS.map((s) => (
        <svg
          key={s.left + s.top}
          aria-hidden
          width={s.size * 2}
          height={s.size * 2}
          viewBox={`0 0 ${s.size * 2} ${s.size * 2}`}
          className={`twinkle pointer-events-none absolute ${parseFloat(s.left) < 80 ? "hidden sm:block" : ""}`}
          style={{ left: s.left, top: s.top, animationDelay: s.delay }}
        >
          <path d={star(s.size, s.size, s.size)} fill={GOLD} opacity={0.6} />
        </svg>
      ))}
    </>
  );
}
