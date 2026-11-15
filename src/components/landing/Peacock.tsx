const n = (v: number) => Math.round(v * 10) / 10;

const NECK = "#0b64a8";
const NECK_DEEP = "#084a80";
const BACK = "#0f8f73";
const WING = "#a8701f";
const WING_DEEP = "#7d4e12";
const STEM = "#1a9c7e";
const GOLD = "#e0a71b";
const COPPER = "#b5651d";
const NAVY = "#0d2f6b";

/**
 * The eye of a tail feather — the ocellus. Four rings closing on a dark
 * heart, which is the whole reason the bird is worth drawing; a flat oval
 * here reads as a bead on a stick.
 */
function Ocellus({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return (
    <g>
      <ellipse cx={cx} cy={cy} rx={n(r * 1.18)} ry={n(r)} fill={GOLD} />
      <ellipse cx={cx} cy={cy} rx={n(r * 0.86)} ry={n(r * 0.72)} fill={COPPER} />
      <ellipse cx={cx} cy={cy} rx={n(r * 0.62)} ry={n(r * 0.52)} fill={BACK} />
      <ellipse cx={cx} cy={n(cy + r * 0.06)} rx={n(r * 0.38)} ry={n(r * 0.34)} fill={NAVY} />
      <ellipse
        cx={n(cx - r * 0.12)}
        cy={n(cy - r * 0.12)}
        rx={n(r * 0.1)}
        ry={n(r * 0.09)}
        fill="#cfe8ff"
        opacity="0.8"
      />
    </g>
  );
}

/**
 * A peacock in profile, facing right and mirrored for the other side.
 *
 * Nine tail feathers, each a stem with barbs combed off it and an eye at the
 * tip; a wing of overlapping scallops; the white face patch that makes the
 * head read as a peacock rather than a duck; and a crest of teardrop-tipped
 * stalks.
 */
export function Peacock({
  x,
  baseY,
  scale = 1,
  flip = false,
}: {
  x: number;
  /** The rail it stands on. */
  baseY: number;
  scale?: number;
  flip?: boolean;
}) {
  const feathers = Array.from({ length: 9 }, (_, i) => {
    const t = i / 8;
    // Fan backward and down, longest in the middle of the spread.
    const spread = 9 + t * 44;
    const drop = 26 + Math.sin(t * Math.PI) * 40 + t * 54;
    const tipX = -14 - spread;
    const tipY = drop;
    const c1x = -16 - spread * 0.5;
    const c1y = -10 + drop * 0.1;
    const c2x = -18 - spread * 0.92;
    const c2y = drop * 0.56;
    return { tipX: n(tipX), tipY: n(tipY), c1x: n(c1x), c1y: n(c1y), c2x: n(c2x), c2y: n(c2y), r: n(4.6 - t * 1.1) };
  });

  return (
    <g
      transform={`translate(${x}, ${baseY}) scale(${flip ? -scale : scale}, ${scale})`}
      aria-hidden="true"
    >
      {/* ---- Tail ---- */}
      <g>
        {feathers.map((f, i) => (
          <g key={i}>
            <path
              d={`M -11 -14 C ${f.c1x} ${f.c1y} ${f.c2x} ${f.c2y} ${f.tipX} ${f.tipY}`}
              fill="none"
              stroke={STEM}
              strokeWidth="1.5"
              opacity="0.85"
            />
            {/* Barbs combed off the stem, shortening toward the eye. */}
            {Array.from({ length: 6 }, (_, j) => {
              const u = 0.3 + (j / 5) * 0.62;
              const px = -11 + (f.tipX + 11) * u;
              const py = -14 + (f.tipY + 14) * u;
              const len = 5.2 * (1 - u * 0.55);
              return (
                <path
                  key={j}
                  d={`M ${n(px)} ${n(py)} l ${n(-len)} ${n(-len * 0.5)} M ${n(px)} ${n(py)} l ${n(len * 0.6)} ${n(len * 0.8)}`}
                  stroke={STEM}
                  strokeWidth="0.8"
                  opacity="0.55"
                />
              );
            })}
            <Ocellus cx={f.tipX} cy={f.tipY} r={f.r} />
          </g>
        ))}
      </g>

      {/* ---- Body ---- */}
      <path d="M -13 -12 C -17 -26 -10 -38 2 -40 C 13 -42 19 -33 18 -22 C 17 -11 8 -4 -1 -5 C -8 -6 -11 -8 -13 -12 Z" fill={BACK} />
      {/* Breast, in the deeper blue of the neck. */}
      <path d="M 4 -39 C 14 -40 19 -32 18 -22 C 17 -14 12 -8 6 -6 C 10 -16 10 -29 4 -39 Z" fill={NECK} />

      {/* Wing: overlapping scallops, bronze over green. */}
      <path d="M -11 -16 C -13 -28 -6 -36 3 -36 C 9 -36 12 -30 10 -22 C 8 -14 0 -9 -6 -10 Z" fill={WING} />
      {Array.from({ length: 4 }, (_, i) => (
        <path
          key={i}
          d={`M ${-9 + i * 1.6} ${-16 - i * 5} C ${-4 + i * 2} ${-20 - i * 5} ${3 + i} ${-18 - i * 4.4} ${6 + i * 0.8} ${-13 - i * 4}`}
          fill="none"
          stroke={WING_DEEP}
          strokeWidth="1.1"
          opacity="0.75"
        />
      ))}

      {/* ---- Neck and head ---- */}
      <path d="M 10 -36 C 16 -44 18 -54 17 -62 C 16 -69 20 -73 24 -72 C 28 -71 29 -66 27 -60 C 25 -50 20 -40 14 -33 Z" fill={NECK} />
      <path d="M 12 -35 C 17 -43 19 -53 18 -61 L 20 -62 C 21 -53 19 -43 14 -34 Z" fill={NECK_DEEP} opacity="0.6" />
      <circle cx="24" cy="-76" r="6.4" fill={NECK} />
      {/* The white patch above and below the eye. */}
      <ellipse cx="27" cy="-78.4" rx="3" ry="1.5" fill="#f4fbff" opacity="0.95" />
      <ellipse cx="26.4" cy="-73.6" rx="2.4" ry="1.2" fill="#f4fbff" opacity="0.8" />
      <circle cx="27" cy="-76.4" r="1.5" fill="#10243d" />
      <circle cx="27.4" cy="-76.8" r="0.5" fill="#fff" />
      {/* Beak, with a darker tip. */}
      <path d="M 30 -76 L 37 -74.4 L 30 -72.6 Z" fill="#e8c878" />
      <path d="M 35 -74.8 L 37 -74.4 L 35 -73.6 Z" fill="#8a6a2e" />

      {/* Crest: stalks ending in teardrops. */}
      {[-6, -2, 2, 6, 10].map((dx, i) => (
        <g key={dx}>
          <path
            d={`M ${24 + dx * 0.4} -82 Q ${24 + dx * 0.8} ${-88 - Math.abs(dx) * 0.2} ${24 + dx} ${-92 - (4 - Math.abs(i - 2)) * 1.6}`}
            fill="none"
            stroke={STEM}
            strokeWidth="1"
          />
          <ellipse
            cx={n(24 + dx)}
            cy={n(-92 - (4 - Math.abs(i - 2)) * 1.6)}
            rx="1.9"
            ry="2.6"
            fill={BACK}
          />
        </g>
      ))}

      {/* Legs, with toes. */}
      <path d="M -2 -5 L -3 4 M 6 -6 L 7 4" stroke="#8a5a1e" strokeWidth="1.6" />
      <path d="M -3 4 l -3 1.6 M -3 4 l 3 1.6 M 7 4 l -3 1.6 M 7 4 l 3 1.6" stroke="#8a5a1e" strokeWidth="1.2" />
    </g>
  );
}
