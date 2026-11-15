const n = (v: number) => Math.round(v * 10) / 10;

export const FLORA = {
  rose: ["#e0356b", "#b81f52"],
  blush: ["#f4789f", "#d94f7c"],
  marigold: ["#f59018", "#cf5f09"],
  leaf: ["#3f8c43", "#276230"],
  leafLight: ["#5bab53", "#36803b"],
} as const;

/** A mango leaf — the one strung on every toran. */
export function Leaf({
  x,
  y,
  angle = 0,
  size = 16,
  tone = FLORA.leaf,
}: {
  x: number;
  y: number;
  angle?: number;
  size?: number;
  tone?: readonly [string, string];
}) {
  const w = size * 0.42;
  return (
    <g transform={`translate(${n(x)}, ${n(y)}) rotate(${n(angle)})`}>
      <path
        d={`M 0 0 C ${n(w)} ${n(size * 0.3)} ${n(w)} ${n(size * 0.74)} 0 ${n(size)} C ${n(-w)} ${n(size * 0.74)} ${n(-w)} ${n(size * 0.3)} 0 0 Z`}
        fill={tone[0]}
      />
      <path d={`M 0 1 L 0 ${n(size - 1)}`} stroke={tone[1]} strokeWidth="0.7" opacity="0.65" />
    </g>
  );
}

/** A rose, built from three rings of petals closing on a tight centre. */
export function Rose({
  x,
  y,
  r = 9,
  tone = FLORA.rose,
}: {
  x: number;
  y: number;
  r?: number;
  tone?: readonly [string, string];
}) {
  const rings = [
    { count: 7, at: 0.74, size: 0.46, fill: tone[0], spin: 0 },
    { count: 5, at: 0.42, size: 0.38, fill: tone[1], spin: 0.5 },
  ];
  return (
    <g transform={`translate(${n(x)}, ${n(y)})`}>
      {rings.map((ring, ri) => (
        <g key={ri}>
          {Array.from({ length: ring.count }, (_, i) => {
            const a = (i / ring.count) * Math.PI * 2 + ring.spin;
            const px = Math.cos(a) * r * ring.at;
            const py = Math.sin(a) * r * ring.at;
            const rr = r * ring.size;
            return (
              <ellipse
                key={i}
                cx={n(px)}
                cy={n(py)}
                rx={n(rr)}
                ry={n(rr * 0.86)}
                fill={ring.fill}
              />
            );
          })}
        </g>
      ))}
      <circle cx="0" cy="0" r={n(r * 0.26)} fill={tone[1]} />
      <circle cx={n(-r * 0.08)} cy={n(-r * 0.08)} r={n(r * 0.13)} fill="#ffd9e4" opacity="0.8" />
    </g>
  );
}

/** A marigold, matching the ones on the hanging strings. */
export function Marigold({ x, y, r = 8 }: { x: number; y: number; r?: number }) {
  const petals = 9;
  const parts: string[] = [];
  for (let i = 0; i < petals; i += 1) {
    const a = (i / petals) * Math.PI * 2;
    const px = Math.cos(a) * r * 0.58;
    const py = Math.sin(a) * r * 0.58;
    parts.push(
      `M ${n(px - r * 0.46)} ${n(py)} a ${n(r * 0.46)} ${n(r * 0.4)} 0 1 0 ${n(r * 0.92)} 0 a ${n(r * 0.46)} ${n(r * 0.4)} 0 1 0 ${n(-r * 0.92)} 0 Z`,
    );
  }
  return (
    <g transform={`translate(${n(x)}, ${n(y)})`}>
      <path d={parts.join(" ")} fill={FLORA.marigold[0]} />
      <circle cx="0" cy="0" r={n(r * 0.28)} fill={FLORA.marigold[1]} />
    </g>
  );
}

/**
 * A spray of flowers and foliage, for the flat stone beside the arch.
 *
 * Laid out on a fan of stems rather than scattered: leaves first and widest,
 * then blooms clustered toward the heart, which is how a real tied spray
 * reads and keeps it from looking like confetti.
 */
export function FloralSpray({
  x,
  y,
  scale = 1,
  flip = false,
}: {
  x: number;
  y: number;
  scale?: number;
  flip?: boolean;
}) {
  // Nine stems rather than five, at uneven lengths — an even fan reads as a
  // diagram, and the gaps between equal spokes are what made it look sparse.
  const stems: Array<[number, number]> = [
    [-78, 34],
    [-62, 46],
    [-48, 30],
    [-34, 48],
    [-20, 36],
    [-6, 50],
    [10, 34],
    [26, 46],
    [44, 32],
    [58, 42],
  ];

  const rad = (deg: number) => (deg * Math.PI) / 180;

  return (
    <g
      transform={`translate(${x}, ${y}) scale(${flip ? -scale : scale}, ${scale})`}
      aria-hidden="true"
    >
      {/* Foliage, fanned out behind everything. Two leaves per stem, one at
          the tip and one set back along it, so the mass has depth instead of
          a single outline of leaf-tips. */}
      {stems.map(([a, len], i) => {
        const tx = Math.cos(rad(a)) * len;
        const ty = Math.sin(rad(a)) * len;
        const mx = Math.cos(rad(a)) * len * 0.56;
        const my = Math.sin(rad(a)) * len * 0.56;
        return (
          <g key={a}>
            <path
              d={`M 0 0 Q ${n(mx)} ${n(my)} ${n(tx)} ${n(ty)}`}
              stroke={FLORA.leaf[1]}
              strokeWidth="1.2"
              fill="none"
              opacity="0.8"
            />
            <Leaf
              x={tx}
              y={ty}
              angle={a - 90}
              size={i % 2 ? 19 : 15}
              tone={i % 2 ? FLORA.leaf : FLORA.leafLight}
            />
            <Leaf
              x={mx}
              y={my}
              angle={a - 90 + (i % 2 ? 16 : -16)}
              size={i % 3 ? 13 : 11}
              tone={i % 3 ? FLORA.leafLight : FLORA.leaf}
            />
          </g>
        );
      })}

      {/* Blooms: three large at the heart, then medium and small worked out
          through the foliage so the cluster has no bald patches. */}
      <Rose x={1} y={-7} r={11} />
      <Rose x={19} y={10} r={8.5} tone={FLORA.blush} />
      <Marigold x={-17} y={7} r={8.5} />

      <Marigold x={13} y={-24} r={6.5} />
      <Rose x={-8} y={21} r={6.5} tone={FLORA.blush} />
      <Rose x={-28} y={-11} r={6} />
      <Marigold x={31} y={-7} r={6} />

      <Rose x={5} y={30} r={4.6} tone={FLORA.blush} />
      <Marigold x={-33} y={20} r={4.8} />
      <Rose x={30} y={25} r={4.4} />
      <Marigold x={-4} y={-33} r={4.6} />
      <Rose x={41} y={6} r={4.2} tone={FLORA.blush} />
    </g>
  );
}
