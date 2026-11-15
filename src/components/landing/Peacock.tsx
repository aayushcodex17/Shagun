const n = (v: number) => Math.round(v * 10) / 10;

/**
 * A peacock perched on the balustrade, in silhouette.
 *
 * Drawn facing right and mirrored for the other side, so the pair face each
 * other across the invitation the way they do on a carved jharokha. Krishna's
 * bird, and on nearly every Rajasthani wedding card there is.
 */
export function Peacock({
  x,
  baseY,
  scale = 1,
  flip = false,
  body: bodyFill = "#0b64a8",
  tail: tailFill = "#0f8f73",
  eye = "#e8a713",
}: {
  x: number;
  /** The rail it stands on. */
  baseY: number;
  scale?: number;
  flip?: boolean;
  body?: string;
  tail?: string;
  eye?: string;
}) {
  const body = [
    // Body: a plump oval leaning forward.
    "M 0 0 C -9 0 -15 -7 -14 -15 C -13 -23 -6 -28 1 -27 C 8 -26 12 -20 11 -13 C 10 -6 6 0 0 0 Z",
    // Neck sweeping up and forward into the head.
    "M 5 -24 C 10 -31 12 -39 11 -46 C 10 -52 13 -56 17 -56 C 21 -56 23 -52 22 -47 C 21 -38 17 -29 10 -22 Z",
    // Head and beak.
    "M 17 -62 a 5 5 0 1 0 0.1 0 Z",
    "M 22 -62 L 29 -60 L 22 -58 Z",
  ];

  // Crest: three fine stalks, each tipped with a bead.
  const crest: string[] = [];
  for (const [dx, dy] of [
    [-3, -9],
    [0, -11],
    [3, -9],
  ]) {
    crest.push(`M 17 -66 L ${n(17 + dx)} ${n(-66 + dy)}`);
  }

  // Tail: long feathers trailing down behind, each ending in an eye.
  const tail: string[] = [];
  const eyes: string[] = [];
  for (let i = 0; i < 5; i += 1) {
    const spread = i * 7;
    const drop = 26 + i * 13;
    tail.push(
      `M -10 -16 C ${n(-24 - spread)} ${n(-14 + i * 2)} ${n(-30 - spread)} ${n(drop * 0.4)} ${n(-22 - spread * 0.7)} ${n(drop)}`,
    );
    eyes.push(
      `M ${n(-22 - spread * 0.7)} ${n(drop)} m -3 0 a 3 2.4 0 1 0 6 0 a 3 2.4 0 1 0 -6 0 Z`,
    );
  }

  return (
    <g
      transform={`translate(${x}, ${baseY}) scale(${flip ? -scale : scale}, ${scale})`}
      aria-hidden="true"
    >
      <g opacity="0.72">
        <path d={tail.join(" ")} fill="none" stroke={tailFill} strokeWidth="1.7" />
        <path d={eyes.join(" ")} fill={eye} />
        <path d={eyes.join(" ")} fill="none" stroke={tailFill} strokeWidth="0.8" />
      </g>
      <path d={body.join(" ")} fill={bodyFill} />
      <path d={crest.join(" ")} fill="none" stroke={eye} strokeWidth="1.3" />
      {[
        [14, -75],
        [17, -77],
        [20, -75],
      ].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="1.8" fill={eye} />
      ))}
      {/* Legs. */}
      <path d="M -4 0 V 7 M 4 0 V 7" stroke="#8a5a1e" strokeWidth="1.5" opacity="0.8" />
    </g>
  );
}
