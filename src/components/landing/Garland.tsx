import { FLORA, Jasmine, Leaf } from "@/components/landing/Flora";

const n = (v: number) => Math.round(v * 10) / 10;

/**
 * One marigold. The petals ride further out than they are wide, so the rim
 * stays visibly scalloped — overlap them any more and a genda reads as a
 * plain orange disc at this size.
 */
function bloom(cx: number, cy: number, r: number, seed: number): string {
  const petals = 9;
  const parts: string[] = [];
  for (let i = 0; i < petals; i += 1) {
    const a = (i / petals) * Math.PI * 2 + seed;
    const px = cx + Math.cos(a) * r * 0.58;
    const py = cy + Math.sin(a) * r * 0.58;
    const rx = r * 0.46;
    const ry = r * 0.4;
    parts.push(
      `M ${n(px - rx)} ${n(py)} a ${n(rx)} ${n(ry)} 0 1 0 ${n(rx * 2)} 0 a ${n(rx)} ${n(ry)} 0 1 0 ${n(-rx * 2)} 0 Z`,
    );
  }
  return parts.join(" ");
}

/**
 * A string of marigolds hung from a point on the arch — the genda phool
 * strung across every doorway at an Indian wedding.
 *
 * Blooms shrink and crowd toward the bottom of the string, which is how a
 * real one hangs: the heaviest flowers are tied at the top.
 */
export function Garland({
  x,
  y,
  length,
  seed = 0,
  warm = "#e8820c",
  deep = "#c2560a",
  sway = 6,
  kind = "marigold",
}: {
  x: number;
  y: number;
  length: number;
  seed?: number;
  warm?: string;
  deep?: string;
  /** Seconds for one swing and back. */
  sway?: number;
  /** Marigold strings are the default; jasmine is the white gajra. */
  kind?: "marigold" | "jasmine";
}) {
  // Strung close enough that neighbours touch — a marigold string is packed
  // solid, not a row of beads on a thread.
  const jasmine = kind === "jasmine";
  // A gajra is strung finer than a marigold string.
  const count = Math.max(4, Math.round(length / (jasmine ? 9.5 : 11)));
  const blooms: string[] = [];
  const shadows: string[] = [];
  const hearts: string[] = [];
  const positions: Array<[number, number, number]> = [];

  for (let i = 0; i < count; i += 1) {
    const t = i / (count - 1);
    const cy = y + length * t;
    // Tapers toward the bottom, the way a real string is tied.
    const r = (jasmine ? 7.6 : 8.4) - t * (jasmine ? 1.9 : 2.6);
    // A slight sway, so the string is not a ruler.
    const cx = x + Math.sin(t * 3.1 + seed) * 3;
    positions.push([cx, cy, r]);
    blooms.push(bloom(cx, cy, r, seed + i * 0.7));
    shadows.push(bloom(cx + 0.7, cy + 1, r, seed + i * 0.7));
    hearts.push(`M ${n(cx)} ${n(cy)} m ${n(-r * 0.26)} 0 a ${n(r * 0.26)} ${n(r * 0.26)} 0 1 0 ${n(r * 0.52)} 0 a ${n(r * 0.26)} ${n(r * 0.26)} 0 1 0 ${n(-r * 0.52)} 0 Z`);
  }

  return (
    <g
      aria-hidden="true"
      className="garland-sway"
      style={{
        // Pivots at the knot, not at the middle of the string.
        transformOrigin: `${n(x)}px ${n(y)}px`,
        animationDuration: `${sway}s`,
        animationDelay: `${-seed}s`,
      }}
    >
      {/* Mango leaves at the knot, the way a string is actually tied. */}
      <Leaf x={x - 7} y={y - 2} angle={-38} size={15} tone={FLORA.leaf} />
      <Leaf x={x + 7} y={y - 2} angle={38} size={15} tone={FLORA.leafLight} />

      {/* The thread. */}
      <path
        d={`M ${n(x)} ${n(y)} Q ${n(x + 3)} ${n(y + length * 0.5)} ${n(x)} ${n(y + length)}`}
        fill="none"
        stroke="#7a5a1e"
        strokeWidth="0.8"
        opacity="0.5"
      />
      {jasmine ? (
        // Drawn as real five-petal blooms rather than a packed mass: white
        // needs its outline to read, where orange carries on silhouette.
        positions.map(([cx, cy, r], i) => <Jasmine key={i} x={cx} y={cy} r={r} />)
      ) : (
        <>
          <path d={shadows.join(" ")} fill={deep} opacity="0.25" />
          <path d={blooms.join(" ")} fill={warm} opacity="0.95" />
          <path d={blooms.join(" ")} fill="none" stroke={deep} strokeWidth="0.5" opacity="0.45" />
          {/* A darker heart gives each bloom a centre to read at small sizes. */}
          <path d={hearts.join(" ")} fill={deep} opacity="0.55" />
        </>
      )}
    </g>
  );
}
