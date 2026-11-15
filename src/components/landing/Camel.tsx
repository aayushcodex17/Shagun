const HIDE = "#cfa06a";
const HIDE_DARK = "#a97a45";
const TASSELS = ["#d62828", "#1565c0", "#f2a60c", "#2e7d32", "#c2185b"];

/**
 * A decorated camel's head and neck, rising from the foot of the card.
 *
 * Drawn facing right and mirrored for the other side, so the pair face each
 * other across the base. The animal itself is two flat tones; everything that
 * carries colour is harness — which is also true of the real thing at a
 * Rajasthani wedding, where the camel is the plainest part of its own outfit.
 */
export function Camel({
  x,
  baseY,
  scale = 1,
  flip = false,
}: {
  x: number;
  baseY: number;
  scale?: number;
  flip?: boolean;
}) {
  return (
    <g
      transform={`translate(${x}, ${baseY}) scale(${flip ? -scale : scale}, ${scale})`}
      aria-hidden="true"
    >
      {/* Saddle blanket, layered so the neck sits in front of it. */}
      <path d="M -32 0 L -28 -40 L 22 -40 L 26 0 Z" fill="#1565c0" />
      <path d="M -30 -10 L 24 -10 M -31 -24 L 23 -24" stroke="#f2a60c" strokeWidth="3.2" />
      <path d="M -29 -33 L 23 -33" stroke="#c2185b" strokeWidth="4.4" />
      {Array.from({ length: 6 }, (_, i) => (
        <path
          key={i}
          d={`M ${-26 + i * 9.6} -10 l 4.8 10 l 4.8 -10 Z`}
          fill={TASSELS[i % TASSELS.length]}
        />
      ))}

      {/* Neck: long, leaning forward, thicker at the shoulder. */}
      <path
        d="M -13 0 C -17 -30 -10 -62 2 -80 L 20 -74 C 9 -56 4 -28 7 0 Z"
        fill={HIDE}
      />
      <path
        d="M -13 0 C -17 -30 -10 -62 2 -80 L 7 -78 C -4 -60 -9 -30 -7 0 Z"
        fill={HIDE_DARK}
        opacity="0.3"
      />

      {/* Head: domed brow, then a long muzzle tapering away from it. */}
      <path
        d="M 2 -80 C 4 -94 14 -102 26 -101 C 36 -100 42 -94 44 -88
           C 52 -86 58 -82 57 -77 C 56 -72 49 -70 42 -72
           C 36 -74 30 -76 24 -78 C 16 -80 8 -79 4 -76 Z"
        fill={HIDE}
      />
      {/* Underside of the jaw, in shadow. */}
      <path d="M 24 -78 C 32 -76 40 -74 46 -73 C 50 -72 52 -75 50 -77" fill={HIDE_DARK} opacity="0.45" />
      {/* Nostril and lip. */}
      <path d="M 52 -79 c 3 0 4 2 2 3" stroke="#6d4420" strokeWidth="1.3" fill="none" />
      <path d="M 50 -72 C 54 -71 57 -73 57 -76" stroke={HIDE_DARK} strokeWidth="1.2" fill="none" />
      {/* Ear and eye. */}
      <path d="M 18 -100 L 17 -110 L 27 -103 Z" fill={HIDE_DARK} />
      <circle cx="30" cy="-92" r="2.3" fill="#3b2412" />
      <circle cx="30.7" cy="-92.8" r="0.8" fill="#fff" opacity="0.8" />

      {/* Harness: a browband, a noseband, and a strap down the cheek. */}
      <path d="M 14 -99 C 24 -103 34 -100 40 -92" stroke="#c2185b" strokeWidth="3" fill="none" />
      <path d="M 40 -86 C 46 -85 50 -82 52 -79" stroke="#1565c0" strokeWidth="2.6" fill="none" />
      <path d="M 12 -92 C 20 -90 28 -86 34 -80" stroke="#f2a60c" strokeWidth="2.4" fill="none" />
      {[
        [14, -88, 0],
        [22, -82, 1],
        [31, -79, 2],
        [40, -79, 3],
      ].map(([tx, ty, c], i) => (
        <g key={i}>
          <path d={`M ${tx} ${ty} l 0 8`} stroke={TASSELS[c]} strokeWidth="1.5" />
          <circle cx={tx} cy={ty + 10} r="3.4" fill={TASSELS[c]} />
        </g>
      ))}
      {/* Beads across the browband. */}
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} cx={15 + i * 6.2} cy={-99 + i * 1.6} r="1.9" fill={TASSELS[(i + 2) % 5]} />
      ))}
    </g>
  );
}

/** A clipped shrub with small white flowers, for the foot of the card. */
export function Shrub({
  x,
  baseY,
  w = 44,
  h = 30,
  seed = 0,
}: {
  x: number;
  baseY: number;
  w?: number;
  h?: number;
  seed?: number;
}) {
  const lobes = Array.from({ length: 5 }, (_, i) => {
    const t = (i / 4 - 0.5) * w;
    // Varied radii, so the outline is a hedge rather than a row of circles.
    const r = h * (0.5 + 0.36 * Math.sin(i * 2.3 + seed) + 0.1 * Math.cos(i * 4.1 + seed));
    return `M ${t} 0 a ${r} ${r} 0 1 1 0.1 0 Z`;
  }).join(" ");
  return (
    <g transform={`translate(${x}, ${baseY})`} aria-hidden="true">
      <path d={lobes} fill="#3d5b32" />
      <path d={lobes} fill="#4e7340" transform="translate(-1.6,-2.8)" />
      <path d={lobes} fill="#5f8a4b" transform="translate(-3.4,-5.6)" opacity="0.55" />
      {Array.from({ length: 7 }, (_, i) => {
        const a = seed + i * 2.3;
        return (
          <circle
            key={i}
            cx={Math.round(Math.sin(a) * w * 0.42 * 10) / 10}
            cy={Math.round((-h * 0.5 + Math.cos(a) * h * 0.34) * 10) / 10}
            r="2"
            fill="#f6f2e2"
            opacity="0.8"
          />
        );
      })}
    </g>
  );
}
