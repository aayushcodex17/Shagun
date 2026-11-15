const n = (v: number) => Math.round(v * 10) / 10;

export const FLORA = {
  rose: ["#e0356b", "#b81f52"],
  blush: ["#f4789f", "#d94f7c"],
  marigold: ["#f59018", "#cf5f09"],
  leaf: ["#3f8c43", "#276230"],
  leafLight: ["#5bab53", "#36803b"],
  jasmine: ["#fffdf5", "#b98f4e"],
  lotus: ["#f06292", "#c2185b"],
  hibiscus: ["#e02424", "#9b1111"],
  chrys: ["#fdd663", "#e0a21a"],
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
  variant = 0,
}: {
  x: number;
  y: number;
  scale?: number;
  flip?: boolean;
  /** Picks which mix of blooms this spray carries, 0–3. */
  variant?: 0 | 1 | 2 | 3;
}) {
  const stems = [-62, -34, -8, 18, 44];
  return (
    <g
      transform={`translate(${x}, ${y}) scale(${flip ? -scale : scale}, ${scale})`}
      aria-hidden="true"
    >
      {/* Foliage, fanned out behind everything. */}
      {stems.map((a, i) => (
        <g key={a}>
          <path
            d={`M 0 0 Q ${n(Math.cos((a * Math.PI) / 180) * 22)} ${n(Math.sin((a * Math.PI) / 180) * 22)} ${n(Math.cos((a * Math.PI) / 180) * 40)} ${n(Math.sin((a * Math.PI) / 180) * 40)}`}
            stroke={FLORA.leaf[1]}
            strokeWidth="1.2"
            fill="none"
            opacity="0.8"
          />
          <Leaf
            x={Math.cos((a * Math.PI) / 180) * 40}
            y={Math.sin((a * Math.PI) / 180) * 40}
            angle={a - 90}
            size={i % 2 ? 19 : 15}
            tone={i % 2 ? FLORA.leaf : FLORA.leafLight}
          />
        </g>
      ))}

      {/* Blooms, clustered at the heart of the spray. Each spray draws a
          different mix, so four of them around one card do not read as the
          same stamp repeated. */}
      {variant === 0 && (
        <>
          <Lotus x={2} y={-8} r={13} />
          <Rose x={21} y={13} r={7.5} tone={FLORA.blush} />
          <Marigold x={-17} y={10} r={7.5} />
          <Jasmine x={14} y={-25} r={6} />
          <Jasmine x={-6} y={24} r={5} />
        </>
      )}
      {variant === 1 && (
        <>
          <Rose x={0} y={-7} r={10.5} />
          <Hibiscus x={21} y={11} r={9} angle={18} />
          <Chrysanthemum x={-17} y={9} r={8} />
          <Jasmine x={12} y={-25} r={5.5} />
          <Marigold x={-5} y={24} r={6} />
        </>
      )}
      {variant === 2 && (
        <>
          <Hibiscus x={1} y={-8} r={11} angle={-10} />
          <Lotus x={20} y={14} r={9} />
          <Jasmine x={-17} y={8} r={6} />
          <Chrysanthemum x={13} y={-24} r={6.5} />
          <Rose x={-6} y={23} r={6} tone={FLORA.blush} />
        </>
      )}
      {variant === 3 && (
        <>
          <Chrysanthemum x={1} y={-8} r={10} />
          <Rose x={20} y={12} r={8} />
          <Marigold x={-16} y={11} r={8} />
          <Hibiscus x={13} y={-24} r={7} angle={25} />
          <Jasmine x={-6} y={23} r={5.5} />
        </>
      )}
    </g>
  );
}

/**
 * Jasmine — mogra. Five narrow petals around a pale eye, strung by the
 * thousand into the gajra a bride wears in her hair. White, so it is the one
 * flower here that reads against the warm stone rather than into it.
 */
export function Jasmine({ x, y, r = 5.5 }: { x: number; y: number; r?: number }) {
  const petals: string[] = [];
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    const px = Math.cos(a) * r * 0.62;
    const py = Math.sin(a) * r * 0.62;
    petals.push(
      `M 0 0 Q ${n(px * 0.7 - Math.sin(a) * r * 0.3)} ${n(py * 0.7 + Math.cos(a) * r * 0.3)} ${n(px * 1.5)} ${n(py * 1.5)} Q ${n(px * 0.7 + Math.sin(a) * r * 0.3)} ${n(py * 0.7 - Math.cos(a) * r * 0.3)} 0 0 Z`,
    );
  }
  return (
    <g transform={`translate(${n(x)}, ${n(y)})`}>
      {/* A soft shadow under the bloom: white on cream has almost no
          contrast of its own, and the outline alone reads as a wire frame. */}
      <path d={petals.join(" ")} fill="#8a6a2e" opacity="0.22" transform="translate(0.8, 1.1)" />
      <path
        d={petals.join(" ")}
        fill={FLORA.jasmine[0]}
        stroke={FLORA.jasmine[1]}
        strokeWidth="0.75"
        strokeLinejoin="round"
      />
      <circle cx="0" cy="0" r={n(r * 0.24)} fill="#f2c94c" />
    </g>
  );
}

/** Lotus — kamal. Three ranks of pointed petals opening from a gold heart. */
export function Lotus({ x, y, r = 13 }: { x: number; y: number; r?: number }) {
  const rank = (count: number, len: number, wide: number, spin: number, fill: string) => {
    const out: string[] = [];
    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * Math.PI * 2 + spin;
      const tx = Math.cos(a) * r * len;
      const ty = Math.sin(a) * r * len;
      const nx = -Math.sin(a) * r * wide;
      const ny = Math.cos(a) * r * wide;
      out.push(`M 0 0 Q ${n(nx)} ${n(ny)} ${n(tx)} ${n(ty)} Q ${n(-nx)} ${n(-ny)} 0 0 Z`);
    }
    return <path d={out.join(" ")} fill={fill} />;
  };
  return (
    <g transform={`translate(${n(x)}, ${n(y)})`}>
      {rank(8, 1, 0.34, 0, FLORA.lotus[1])}
      {rank(8, 0.72, 0.3, Math.PI / 8, FLORA.lotus[0])}
      {rank(6, 0.4, 0.26, 0, "#f8bbd0")}
      <circle cx="0" cy="0" r={n(r * 0.17)} fill={FLORA.chrys[1]} />
    </g>
  );
}

/** Hibiscus — gudhal. Five broad petals and a stamen that juts past them. */
export function Hibiscus({ x, y, r = 10, angle = 0 }: { x: number; y: number; r?: number; angle?: number }) {
  const petals: string[] = [];
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    const px = Math.cos(a) * r * 0.66;
    const py = Math.sin(a) * r * 0.66;
    petals.push(
      `M ${n(px)} ${n(py)} m ${n(-r * 0.52)} 0 a ${n(r * 0.52)} ${n(r * 0.47)} 0 1 0 ${n(r * 1.04)} 0 a ${n(r * 0.52)} ${n(r * 0.47)} 0 1 0 ${n(-r * 1.04)} 0 Z`,
    );
  }
  return (
    <g transform={`translate(${n(x)}, ${n(y)}) rotate(${n(angle)})`}>
      <path d={petals.join(" ")} fill={FLORA.hibiscus[0]} />
      <circle cx="0" cy="0" r={n(r * 0.3)} fill={FLORA.hibiscus[1]} />
      <path d={`M 0 0 L ${n(r * 0.1)} ${n(-r * 1.05)}`} stroke={FLORA.chrys[1]} strokeWidth="1.1" />
      <circle cx={n(r * 0.1)} cy={n(-r * 1.05)} r={n(r * 0.16)} fill={FLORA.chrys[0]} />
    </g>
  );
}

/** Chrysanthemum — a dense wheel of ray petals. */
export function Chrysanthemum({ x, y, r = 9 }: { x: number; y: number; r?: number }) {
  const rays: string[] = [];
  for (let ring = 0; ring < 2; ring += 1) {
    const count = ring ? 11 : 14;
    const len = ring ? 0.62 : 1;
    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * Math.PI * 2 + ring * 0.21;
      rays.push(
        `M 0 0 L ${n(Math.cos(a) * r * len)} ${n(Math.sin(a) * r * len)}`,
      );
    }
  }
  return (
    <g transform={`translate(${n(x)}, ${n(y)})`}>
      <path d={rays.join(" ")} stroke={FLORA.chrys[0]} strokeWidth={n(r * 0.26)} strokeLinecap="round" />
      <circle cx="0" cy="0" r={n(r * 0.27)} fill={FLORA.chrys[1]} />
    </g>
  );
}

/**
 * A mass of blossom spilling over the stone, as bougainvillea does when it is
 * trained over an arch.
 *
 * Positions come from a cheap deterministic hash rather than Math.random: the
 * same cluster has to render identically on the server and on the client, and
 * this codebase has already been bitten once by a hydration mismatch.
 */
export function BlossomCluster({
  x,
  y,
  rx = 46,
  ry = 30,
  count = 18,
  seed = 1,
  scale = 1,
}: {
  x: number;
  y: number;
  rx?: number;
  ry?: number;
  count?: number;
  seed?: number;
  scale?: number;
}) {
  const rand = (i: number, salt: number) => {
    const v = Math.sin((i + 1) * 12.9898 + seed * 78.233 + salt * 37.719) * 43758.5453;
    return v - Math.floor(v);
  };

  const petals = ["#e0356b", "#f06292", "#f8bbd0", "#d81b60"];

  const items = Array.from({ length: count }, (_, i) => {
    const a = rand(i, 1) * Math.PI * 2;
    const d = Math.sqrt(rand(i, 2));
    return {
      cx: n(Math.cos(a) * rx * d),
      cy: n(Math.sin(a) * ry * d),
      r: n(2.8 + rand(i, 3) * 3.6),
      tone: petals[Math.floor(rand(i, 4) * petals.length)],
      leaf: rand(i, 5) > 0.62,
      rot: n(rand(i, 6) * 360),
    };
  });

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`} aria-hidden="true">
      {/* Foliage first, so the flowers sit on top of it. */}
      {items
        .filter((it) => it.leaf)
        .map((it, i) => (
          <Leaf
            key={`l${i}`}
            x={it.cx}
            y={it.cy}
            angle={it.rot}
            size={it.r * 2.6}
            tone={i % 2 ? FLORA.leaf : FLORA.leafLight}
          />
        ))}
      {items.map((it, i) => (
        <g key={`f${i}`} transform={`translate(${it.cx}, ${it.cy}) rotate(${it.rot})`}>
          {/* Four bracts around a pale eye — bougainvillea, not a daisy. */}
          {[0, 90, 180, 270].map((b) => (
            <ellipse
              key={b}
              cx={0}
              cy={-it.r * 0.6}
              rx={it.r * 0.52}
              ry={it.r * 0.68}
              fill={it.tone}
              transform={`rotate(${b})`}
            />
          ))}
          <circle cx="0" cy="0" r={it.r * 0.22} fill="#fff3c4" />
        </g>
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
