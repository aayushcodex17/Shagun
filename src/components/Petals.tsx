/**
 * Marigold petals drifting down the page. Pure decoration — hidden from
 * assistive tech, and switched off entirely under prefers-reduced-motion by
 * the `.petal` rule in globals.css.
 */
export function Petals({ count = 14 }: { count?: number }) {
  // Fixed pseudo-random values rather than Math.random(), so the server and
  // client render identical markup and React doesn't warn about a mismatch.
  const petals = Array.from({ length: count }, (_, i) => {
    const seed = (i * 9301 + 49297) % 233280;
    const rand = seed / 233280;
    return {
      left: (rand * 100).toFixed(2),
      delay: (rand * 14).toFixed(2),
      duration: (11 + rand * 10).toFixed(2),
      scale: (0.55 + rand * 0.7).toFixed(2),
      hue: i % 3,
    };
  });

  const colours = ["#f0a128", "#e4721a", "#d94f1e"];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden"
    >
      {petals.map((p, i) => (
        <svg
          key={i}
          className="petal absolute -top-10"
          style={{
            left: `${p.left}%`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            transform: `scale(${p.scale})`,
          }}
          width="14"
          height="10"
          viewBox="0 0 14 10"
        >
          <ellipse cx="7" cy="5" rx="7" ry="4" fill={colours[p.hue]} opacity="0.5" />
        </svg>
      ))}
    </div>
  );
}
