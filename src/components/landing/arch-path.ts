/**
 * Geometry for a cusped (multifoil) Mughal arch — the scalloped opening that
 * frames almost every Rajasthani invitation.
 *
 * The outline is a half-ellipse sampled into `lobes` segments, with each
 * segment drawn as an arc that bulges *inward*. Those inward bulges are the
 * cusps. An even lobe count puts a cusp junction dead centre, which is what
 * gives the arch its point, and the apex is then pulled up into the ogee tip.
 */
export interface ArchOptions {
  width: number;
  /** Height of the arch itself, from the spring line up to the apex. */
  height: number;
  /** Y of the spring line — where the arch meets its jambs. */
  springY: number;
  lobes?: number;
  /** How far each cusp bites inward, as a share of the segment's chord. */
  bulge?: number;
  /** How far the tip is drawn up past the ellipse, as a share of height. */
  ogee?: number;
  /** Shifts the finished arch horizontally. */
  offsetX?: number;
}

/**
 * The cusp junctions along the arch, left spring to right spring. Anything
 * hung from the arch — a garland, a lamp — uses these, so it lands exactly on
 * the curve rather than being eyeballed against it.
 */
export function cuspedArchPoints({
  width,
  height,
  springY,
  lobes = 12,
  ogee = 0.1,
  offsetX = 0,
}: ArchOptions): Array<[number, number]> {
  const cx = width / 2 + offsetX;
  const points: Array<[number, number]> = [];
  for (let i = 0; i <= lobes; i += 1) {
    const angle = Math.PI * (1 - i / lobes);
    points.push([
      cx + (width / 2) * Math.cos(angle),
      springY - height * Math.sin(angle),
    ]);
  }
  points[lobes / 2] = [cx, springY - height * (1 + ogee)];
  return points;
}

export function cuspedArch({
  width,
  height,
  springY,
  lobes = 12,
  bulge = 0.62,
  ogee = 0.1,
  offsetX = 0,
}: {
  width: number;
  /** Height of the arch itself, from the spring line up to the apex. */
  height: number;
  /** Y of the spring line — where the arch meets its jambs. */
  springY: number;
  lobes?: number;
  /** How far each cusp bites inward, as a share of the segment's chord. */
  bulge?: number;
  /** How far the tip is drawn up past the ellipse, as a share of height. */
  ogee?: number;
  /** Shifts the finished arch horizontally. */
  offsetX?: number;
}): string {
  const cx = width / 2 + offsetX;
  const rx = width / 2;
  const ry = height;

  const points: Array<[number, number]> = [];
  for (let i = 0; i <= lobes; i += 1) {
    const t = i / lobes;
    const angle = Math.PI * (1 - t); // left spring → apex → right spring
    points.push([cx + rx * Math.cos(angle), springY - ry * Math.sin(angle)]);
  }

  // Draw the tip up into a point rather than leaving the ellipse's flat top.
  const apex = lobes / 2;
  points[apex] = [cx, springY - ry * (1 + ogee)];

  const n = (v: number) => Math.round(v * 100) / 100;
  let d = `M ${n(points[0][0])} ${n(points[0][1])}`;

  for (let i = 1; i < points.length; i += 1) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];

    // The two segments meeting at the tip are drawn straight, so the apex
    // comes to an actual point. Arcs there round it into a dome, which is a
    // Mughal *dome*, not a Mughal arch.
    if (i === apex || i === apex + 1) {
      d += ` L ${n(x1)} ${n(y1)}`;
      continue;
    }

    const chord = Math.hypot(x1 - x0, y1 - y0);
    // Radius larger than half the chord, so the arc is a shallow bite.
    const r = n((chord / 2) * (1 / Math.max(0.2, bulge)));
    // sweep-flag 1 curves the segment toward the arch's centre.
    d += ` A ${r} ${r} 0 0 1 ${n(x1)} ${n(y1)}`;
  }

  return d;
}

/** The arch opening closed into a shape: jambs down to the base, then across. */
export function cuspedArchClosed(options: Parameters<typeof cuspedArch>[0] & { baseY: number }) {
  const { width, baseY } = options;
  const arch = cuspedArch(options);
  return `${arch} L ${width} ${baseY} L 0 ${baseY} Z`;
}
