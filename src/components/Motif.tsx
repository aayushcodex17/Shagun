import type { EnvelopeId } from "@/lib/config";

/**
 * Trig results are rounded before they reach the DOM. Full-precision floats
 * stringify differently between the server render and the client hydration
 * (30.555136271329097 vs 30.55513627132909), which React reports as a
 * hydration mismatch. Three decimals is far finer than a pixel at these sizes.
 */
const n = (value: number) => Math.round(value * 1000) / 1000;

interface MotifProps {
  id: EnvelopeId;
  stroke: string;
  className?: string;
  /** Set when nesting inside another SVG, which needs explicit placement. */
  x?: number;
  y?: number;
  size?: number;
  opacity?: number;
  strokeWidth?: number;
}

/**
 * Line-art motifs for the envelope faces. Deliberately drawn as strokes rather
 * than fills so a single `stroke` colour works on both the pale Mandala face
 * and the near-black Kumkum one.
 */
export function Motif({
  id,
  stroke,
  className,
  x,
  y,
  size,
  opacity,
  strokeWidth = 1.4,
}: MotifProps) {
  const common = {
    stroke,
    strokeWidth,
    fill: "none",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    vectorEffect: "non-scaling-stroke" as const,
  };

  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      x={x}
      y={y}
      width={size}
      height={size}
      opacity={opacity}
      aria-hidden="true"
      role="presentation"
    >
      {id === "marigold" && (
        <g {...common}>
          {/* Concentric ruffled petals, the way a genda head packs together. */}
          {[34, 25, 16].map((r, ring) => (
            <g key={r}>
              {Array.from({ length: 12 }, (_, i) => {
                const a = (i / 12) * Math.PI * 2 + ring * 0.26;
                const cx = n(60 + Math.cos(a) * r);
                const cy = n(60 + Math.sin(a) * r);
                return (
                  <ellipse
                    key={i}
                    cx={cx}
                    cy={cy}
                    rx={8.5}
                    ry={5.5}
                    transform={`rotate(${n((a * 180) / Math.PI)} ${cx} ${cy})`}
                  />
                );
              })}
            </g>
          ))}
          <circle cx="60" cy="60" r="6" />
        </g>
      )}

      {id === "kumkum" && (
        <g {...common}>
          {/* A thali: outer rim, and a lotus rosette inside. */}
          <circle cx="60" cy="60" r="40" />
          <circle cx="60" cy="60" r="33" strokeDasharray="2 5" />
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return (
              <path
                key={i}
                d={`M60 60 Q ${n(60 + Math.cos(a - 0.3) * 26)} ${n(60 + Math.sin(a - 0.3) * 26)}, ${n(60 + Math.cos(a) * 30)} ${n(60 + Math.sin(a) * 30)} Q ${n(60 + Math.cos(a + 0.3) * 26)} ${n(60 + Math.sin(a + 0.3) * 26)}, 60 60`}
              />
            );
          })}
          <circle cx="60" cy="60" r="7" />
        </g>
      )}

      {id === "mor" && (
        <g {...common}>
          {/* Peacock feather: spine, barbs, and the eye. */}
          <path d="M60 104 C 60 80, 58 66, 60 48" />
          {Array.from({ length: 9 }, (_, i) => {
            const y = 96 - i * 6;
            const spread = 6 + i * 2.6;
            return (
              <g key={i}>
                <path
                  d={`M60 ${y} Q ${n(60 - spread * 0.7)} ${y - 4}, ${n(60 - spread)} ${y - 9}`}
                />
                <path
                  d={`M60 ${y} Q ${n(60 + spread * 0.7)} ${y - 4}, ${n(60 + spread)} ${y - 9}`}
                />
              </g>
            );
          })}
          <ellipse cx="60" cy="36" rx="17" ry="21" />
          <ellipse cx="60" cy="38" rx="10" ry="12" />
          <ellipse cx="60" cy="40" rx="4.5" ry="5.5" />
        </g>
      )}

      {id === "ambi" && (
        <g {...common}>
          {/* Paisley, with a smaller one nested inside and a seeded fill. */}
          <path d="M72 16 C 100 34, 100 78, 70 98 C 44 112, 22 96, 26 74 C 30 54, 54 52, 58 68 C 61 80, 50 86, 44 80" />
          <path d="M70 32 C 88 46, 86 74, 66 86 C 50 94, 38 84, 42 72 C 45 62, 56 62, 58 70" />
          {Array.from({ length: 7 }, (_, i) => (
            <circle key={i} cx={60 + (i % 3) * 7 - 7} cy={44 + i * 6} r="1.6" />
          ))}
        </g>
      )}

      {id === "mandala" && (
        <g {...common}>
          {/* Threshold rangoli: rings of lotus petals around a still centre. */}
          <circle cx="60" cy="60" r="43" strokeDasharray="1 6" />
          {[36, 27].map((r, ring) => (
            <g key={r}>
              {Array.from({ length: 16 }, (_, i) => {
                const a = (i / 16) * Math.PI * 2 + ring * 0.2;
                return (
                  <path
                    key={i}
                    d={`M${n(60 + Math.cos(a) * (r - 9))} ${n(60 + Math.sin(a) * (r - 9))} L${n(60 + Math.cos(a) * r)} ${n(60 + Math.sin(a) * r)}`}
                  />
                );
              })}
              <circle cx="60" cy="60" r={r - 9} />
            </g>
          ))}
          <circle cx="60" cy="60" r="8" />
          <circle cx="60" cy="60" r="3" />
        </g>
      )}
    </svg>
  );
}
