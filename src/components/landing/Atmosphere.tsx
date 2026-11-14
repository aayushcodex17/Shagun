const n = (value: number) => Math.round(value * 100) / 100;

/** One ring of petals around the centre of the mandala. */
function Ring({
  radius,
  count,
  petal,
  offset = 0,
}: {
  radius: number;
  count: number;
  petal: number;
  offset?: number;
}) {
  return (
    <g>
      {Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2 + offset;
        const cx = n(300 + Math.cos(a) * radius);
        const cy = n(300 + Math.sin(a) * radius);
        const deg = n((a * 180) / Math.PI);
        return (
          <ellipse
            key={i}
            cx={cx}
            cy={cy}
            rx={n(petal * 1.7)}
            ry={petal}
            transform={`rotate(${deg} ${cx} ${cy})`}
          />
        );
      })}
    </g>
  );
}

/**
 * Everything behind the paper: pools of warm light that breathe, a very large
 * mandala turning once every four minutes, and a film of grain over the lot.
 *
 * Fixed and pointer-events-none, so it never interferes with the page, and
 * purely decorative, so it is hidden from assistive technology. All of its
 * motion lives behind `prefers-reduced-motion: no-preference` in landing.css;
 * with motion off this is a still background.
 */
export function Atmosphere() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* Pools of warm light. */}
      <div
        className="atmos-glow absolute -top-[22%] -left-[14%] h-[70vmax] w-[70vmax] rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, color-mix(in srgb, var(--marigold) 24%, transparent) 0%, transparent 62%)",
        }}
      />
      <div
        className="atmos-glow-slow absolute -right-[18%] -bottom-[26%] h-[78vmax] w-[78vmax] rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, color-mix(in srgb, var(--maroon) 20%, transparent) 0%, transparent 62%)",
        }}
      />
      <div
        className="atmos-glow absolute top-[32%] -right-[8%] h-[42vmax] w-[42vmax] rounded-full blur-3xl"
        style={{
          animationDelay: "-14s",
          background:
            "radial-gradient(circle, color-mix(in srgb, var(--mehndi) 16%, transparent) 0%, transparent 60%)",
        }}
      />

      {/* The turning mandala. */}
      <svg
        viewBox="0 0 600 600"
        className="atmos-mandala absolute top-1/2 left-1/2 h-[135vmax] w-[135vmax] -translate-x-1/2 -translate-y-1/2 text-gold opacity-[0.07] dark:opacity-[0.13]"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.9"
      >
        <circle cx="300" cy="300" r="286" strokeDasharray="2 9" />
        <circle cx="300" cy="300" r="262" />
        <Ring radius={246} count={48} petal={9} />
        <circle cx="300" cy="300" r="222" strokeDasharray="1 7" />
        <Ring radius={196} count={36} petal={13} offset={0.09} />
        <circle cx="300" cy="300" r="164" />
        <Ring radius={140} count={24} petal={17} offset={0.13} />
        <circle cx="300" cy="300" r="108" strokeDasharray="3 6" />
        <Ring radius={84} count={16} petal={19} offset={0.2} />
        <circle cx="300" cy="300" r="44" />
        <Ring radius={30} count={8} petal={13} offset={0.4} />
        <circle cx="300" cy="300" r="11" />
        {Array.from({ length: 72 }, (_, i) => {
          const a = (i / 72) * Math.PI * 2;
          return (
            <line
              key={i}
              x1={n(300 + Math.cos(a) * 262)}
              y1={n(300 + Math.sin(a) * 262)}
              x2={n(300 + Math.cos(a) * 286)}
              y2={n(300 + Math.sin(a) * 286)}
            />
          );
        })}
      </svg>

      {/* Grain, so the large flat washes read as paper rather than gradient. */}
      <svg className="absolute inset-0 h-full w-full opacity-[0.22] mix-blend-multiply dark:opacity-[0.12] dark:mix-blend-screen">
        <filter id="atmos-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves="4"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#atmos-grain)" />
      </svg>

      {/* Edge shading, to settle the corners. */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 38%, transparent 42%, color-mix(in srgb, var(--ink) 14%, transparent) 100%)",
        }}
      />
    </div>
  );
}
