const n = (v: number) => Math.round(v * 10) / 10;

/** An onion dome on a drum, with a finial — the roofline of every haveli. */
function dome(cx: number, baseY: number, w: number, h: number): string {
  const r = w / 2;
  const neck = baseY - h * 0.1;
  const tip = baseY - h;
  return [
    `M ${n(cx - r)} ${n(baseY)}`,
    // Swell out, then draw in to the point.
    `C ${n(cx - r * 1.12)} ${n(baseY - h * 0.42)} ${n(cx - r * 0.72)} ${n(neck - h * 0.5)} ${n(cx)} ${n(tip)}`,
    `C ${n(cx + r * 0.72)} ${n(neck - h * 0.5)} ${n(cx + r * 1.12)} ${n(baseY - h * 0.42)} ${n(cx + r)} ${n(baseY)}`,
    "Z",
  ].join(" ");
}

/** A chhatri: a domed kiosk standing on slender pillars. */
function chhatri(cx: number, baseY: number, w: number, h: number): string {
  const r = w / 2;
  const deckY = baseY - h * 0.42;
  const parts = [
    dome(cx, deckY, w * 0.78, h * 0.5),
    // Deck slab.
    `M ${n(cx - r)} ${n(deckY)} H ${n(cx + r)} V ${n(deckY + h * 0.07)} H ${n(cx - r)} Z`,
  ];
  // Pillars.
  for (const t of [-0.78, -0.26, 0.26, 0.78]) {
    const x = cx + r * t;
    parts.push(
      `M ${n(x - w * 0.035)} ${n(deckY + h * 0.07)} H ${n(x + w * 0.035)} V ${n(baseY)} H ${n(x - w * 0.035)} Z`,
    );
  }
  return parts.join(" ");
}

/**
 * A Rajasthani palace on the horizon, drawn as one flat silhouette.
 *
 * It sits inside the arch at low opacity, so the invitation reads as a
 * jharokha looking out over a city rather than a window onto nothing. Purely
 * decorative, and deliberately soft enough that the text in front of it stays
 * the thing you read.
 */
export const SKYLINE_W = 600;
export const SKYLINE_H = 150;

export function Skyline({
  transform,
  className,
}: {
  transform?: string;
  className?: string;
}) {
  const BASE = SKYLINE_H;
  const parts: string[] = [];

  // Terrace wall running the full width.
  parts.push(`M 0 ${BASE - 22} H 600 V ${BASE} H 0 Z`);

  // Central pavilion.
  parts.push(dome(300, BASE - 22, 92, 74));
  parts.push(`M 252 ${BASE - 22} H 348 V ${BASE - 56} H 252 Z`);
  parts.push(`M 297 ${BASE - 96} h 6 v -18 h -6 Z`); // finial

  // Flanking chhatris, stepping down and away.
  parts.push(chhatri(182, BASE - 22, 68, 66));
  parts.push(chhatri(418, BASE - 22, 68, 66));
  parts.push(chhatri(86, BASE - 22, 52, 50));
  parts.push(chhatri(514, BASE - 22, 52, 50));

  // Arched windows along the terrace.
  for (let i = 0; i < 11; i += 1) {
    const x = 32 + i * 54;
    parts.push(
      `M ${x} ${BASE - 4} V ${BASE - 14} a 7 7 0 0 1 14 0 V ${BASE - 4} Z`,
    );
  }

  return (
    <g transform={transform} className={className} aria-hidden="true">
      <defs>
        <linearGradient id="skyline-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#b2905e" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#b2905e" stopOpacity="0.16" />
        </linearGradient>
      </defs>
      <path d={parts.join(" ")} fill="url(#skyline-fade)" />
    </g>
  );
}
