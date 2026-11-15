/**
 * The couple, standing in the jharokha in front of the palace.
 *
 * Drawn flat and in few tones, to sit in the same register as the peacocks
 * and the skyline rather than pretending to be illustration. Each figure has
 * its own sway, a little out of step with the other, and the trailing ends of
 * the dupatta and the stole drift on their own — a pair of statues breathing
 * in time would read worse than no motion at all.
 */

const SKIN = "#8a5a33";
const GOLD = "#d4a12a";
const GOLD_DEEP = "#a8761a";

function Groom() {
  return (
    <g className="couple-figure couple-sway-a">
      {/* Churidar. */}
      <path d="M -11 0 L -9 -40 L 9 -40 L 11 0 L 3 0 L 1 -30 L -1 -30 L -3 0 Z" fill="#efe3c8" />
      {/* Sherwani: long, close, flaring a little at the hem. */}
      <path
        d="M -16 -34 C -19 -54 -17 -74 -12 -84 L 12 -84 C 17 -74 19 -54 16 -34 Z"
        fill="#f6ecd4"
      />
      <path d="M 0 -84 L 0 -34" stroke={GOLD_DEEP} strokeWidth="1.2" opacity="0.7" />
      <path d="M -16 -36 L 16 -36" stroke={GOLD} strokeWidth="2" opacity="0.8" />
      {/* Stole over the left shoulder, trailing. */}
      <path
        className="drape-a"
        d="M -11 -82 C -20 -70 -23 -48 -21 -22 L -14 -24 C -16 -48 -14 -68 -7 -79 Z"
        fill="#9c1420"
      />
      {/* Neck and face. */}
      <path d="M -4 -84 L 4 -84 L 4 -90 L -4 -90 Z" fill={SKIN} />
      <circle cx="0" cy="-98" r="9" fill={SKIN} />
      {/* Safa, with a kalgi pinned at the front. */}
      <path
        d="M -11 -103 C -11 -114 11 -114 11 -103 C 11 -108 -11 -108 -11 -103 Z"
        fill="#e8820c"
      />
      <path d="M -11 -103 C -6 -110 6 -110 11 -103 C 6 -99 -6 -99 -11 -103 Z" fill="#f0a02c" />
      <path d="M 11 -106 C 17 -104 19 -98 17 -93" stroke="#e8820c" strokeWidth="3" fill="none" />
      <path d="M -2 -112 L 0 -124 L 2 -112 Z" fill={GOLD} />
      <circle cx="0" cy="-112" r="2.4" fill={GOLD_DEEP} />
    </g>
  );
}

function Bride() {
  return (
    <g className="couple-figure couple-sway-b">
      {/* Lehenga. */}
      <path d="M -24 0 C -20 -30 -14 -50 -9 -58 L 9 -58 C 14 -50 20 -30 24 0 Z" fill="#c2185b" />
      <path d="M -24 0 C -20 -30 -14 -50 -9 -58 L -4 -58 C -9 -48 -15 -28 -18 0 Z" fill="#d6347a" opacity="0.7" />
      <path d="M -24 -3 L 24 -3" stroke={GOLD} strokeWidth="2.4" />
      <path d="M -21 -14 L 21 -14" stroke={GOLD} strokeWidth="1" opacity="0.6" />
      {/* Choli. */}
      <path d="M -9 -58 C -11 -70 -9 -80 -6 -84 L 6 -84 C 9 -80 11 -70 9 -58 Z" fill="#a3124c" />
      {/* Neck and face. */}
      <path d="M -3.5 -84 L 3.5 -84 L 3.5 -89 L -3.5 -89 Z" fill={SKIN} />
      <circle cx="0" cy="-97" r="8.6" fill={SKIN} />
      {/* Dupatta drawn over the head and falling down the far side. */}
      <path
        d="M -10 -97 C -10 -110 10 -110 10 -97 C 10 -104 -10 -104 -10 -97 Z"
        fill="#e0356b"
      />
      <path
        className="drape-b"
        d="M 9 -100 C 20 -92 25 -62 23 -26 L 15 -30 C 17 -60 14 -86 6 -95 Z"
        fill="#e0356b"
        opacity="0.92"
      />
      <path
        className="drape-b"
        d="M 9 -100 C 20 -92 25 -62 23 -26 L 20 -28 C 21 -60 17 -86 8 -96 Z"
        fill={GOLD}
        opacity="0.85"
      />
      {/* Maang tikka and a plait over the shoulder. */}
      <path d="M 0 -106 L 0 -101" stroke={GOLD} strokeWidth="1.1" />
      <circle cx="0" cy="-100" r="1.8" fill={GOLD} />
      <path d="M -9 -94 C -16 -84 -17 -70 -14 -60" stroke="#2b1a12" strokeWidth="3.4" fill="none" opacity="0.85" />
    </g>
  );
}

export function Couple({
  x,
  baseY,
  scale = 1,
}: {
  x: number;
  /** The floor they stand on. */
  baseY: number;
  scale?: number;
}) {
  return (
    <g transform={`translate(${x}, ${baseY}) scale(${scale})`} aria-hidden="true">
      {/* Shadows tie them to the terrace. */}
      <ellipse cx="-20" cy="1" rx="17" ry="3.4" fill="#5e3312" opacity="0.2" />
      <ellipse cx="21" cy="1" rx="19" ry="3.4" fill="#5e3312" opacity="0.2" />
      <g transform="translate(-20, 0)">
        <Groom />
      </g>
      <g transform="translate(21, 0)">
        <Bride />
      </g>
    </g>
  );
}
