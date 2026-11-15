/**
 * A diya: an earthen lamp with a live flame.
 *
 * Three layers that flicker independently — a wide glow, the flame body, and
 * a bright core — because a single element scaling in step reads as a pulsing
 * blob rather than a flame. Each lamp is given its own phase so a row of them
 * never beats in time.
 */
export function Diya({
  x,
  y,
  scale = 1,
  phase = 0,
}: {
  x: number;
  y: number;
  scale?: number;
  phase?: number;
}) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`} aria-hidden="true">
      {/* Pool of light on the stone. */}
      <ellipse
        className="diya-glow"
        style={{ animationDelay: `${phase}s` }}
        cx="0"
        cy="-6"
        rx="26"
        ry="18"
        fill="url(#diya-glow-grad)"
      />

      {/* The lamp. */}
      <path
        d="M -11 0 Q -11 7 0 7 Q 11 7 11 0 Z"
        fill="#9a5a22"
      />
      <path d="M -11 0 Q 0 3.4 11 0 Q 0 -2.6 -11 0 Z" fill="#c07534" />
      <ellipse cx="0" cy="-0.4" rx="7.4" ry="1.7" fill="#5e3312" opacity="0.6" />

      {/* Flame: body, then a hotter core inside it. */}
      <path
        className="diya-flame"
        style={{ animationDelay: `${phase}s` }}
        d="M 0 -2 C 4.2 -6 4.6 -11 0 -17 C -4.6 -11 -4.2 -6 0 -2 Z"
        fill="url(#diya-flame-grad)"
      />
      <path
        className="diya-core"
        style={{ animationDelay: `${phase + 0.17}s` }}
        d="M 0 -3 C 2 -5.6 2.2 -8.6 0 -12 C -2.2 -8.6 -2 -5.6 0 -3 Z"
        fill="#fff6d2"
        opacity="0.9"
      />
    </g>
  );
}

/** Gradients the lamps share. Rendered once per SVG that uses Diya. */
export function DiyaDefs() {
  return (
    <>
      <radialGradient id="diya-glow-grad">
        <stop offset="0%" stopColor="#ffb648" stopOpacity="0.5" />
        <stop offset="55%" stopColor="#ff9a2e" stopOpacity="0.16" />
        <stop offset="100%" stopColor="#ff9a2e" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="diya-flame-grad" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0%" stopColor="#f26b16" />
        <stop offset="55%" stopColor="#ffb13a" />
        <stop offset="100%" stopColor="#ffe9a8" />
      </linearGradient>
    </>
  );
}
