import { cuspedArch, cuspedArchPoints } from "@/components/landing/arch-path";
import { Garland } from "@/components/landing/Garland";
import { Couple } from "@/components/landing/Couple";
import { BlossomCluster, FloralSpray, Lotus } from "@/components/landing/Flora";
import { Peacock } from "@/components/landing/Peacock";
import { Skyline, SKYLINE_H } from "@/components/landing/Skyline";

const W = 1000;
const H = 700;
const SPRING = H;
/** Tip lands at H - ARCH_H * (1 + ogee); keep that comfortably above 0. */
const ARCH_H = 545;
/** Scales the 600-unit skyline to the width of the opening. */
const SKY_SCALE = (1000 - 168 * 2) / 600;
/** Top of the skyline's terrace wall, in band units — the floor they stand on. */
const TERRACE_Y = 700 - SKYLINE_H * SKY_SCALE + 128 * SKY_SCALE;
const JAMB = 168;

/**
 * The carved arch that crowns the invitation.
 *
 * It is a band rather than a full frame so it can scale with the page width
 * without distorting: a cusped arch stretched vertically stops reading as
 * one. The jambs continue below it as CSS pilasters, and the opening is
 * punched out with `fill-rule: evenodd`, so whatever is behind — the mandala,
 * the skyline — shows through it.
 */
export function ArchBand({ className = "" }: { className?: string }) {
  const shape = { springY: SPRING, lobes: 12, bulge: 0.58, ogee: 0.17 } as const;
  const inner = cuspedArch({
    ...shape,
    width: W - JAMB * 2,
    height: ARCH_H,
    offsetX: JAMB,
  });
  // Hang points for the garlands: the cusp junctions on each shoulder. The
  // four nearest the apex are skipped so nothing hangs over the title.
  const hangs = cuspedArchPoints({
    ...shape,
    width: W - JAMB * 2,
    height: ARCH_H,
    offsetX: JAMB,
  });

  // A beaded course running just outside the opening.
  const grow = 34;
  const outer = cuspedArch({
    ...shape,
    width: W - JAMB * 2 + grow * 2,
    height: ARCH_H + grow,
    offsetX: JAMB - grow,
  });

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={`w-full overflow-visible ${className}`}
      aria-hidden="true"
      preserveAspectRatio="xMidYMax meet"
    >
      <defs>
        <linearGradient id="stone" x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0%" stopColor="#fff0d2" />
          <stop offset="45%" stopColor="#f3cf96" />
          <stop offset="100%" stopColor="#dca868" />
        </linearGradient>
        <linearGradient id="stone-edge" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fffaf0" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#b2905e" stopOpacity="0.5" />
        </linearGradient>
        <radialGradient id="lamplight">
          <stop offset="0%" stopColor="#ffb648" stopOpacity="0.4" />
          <stop offset="60%" stopColor="#ff9a2e" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#ff9a2e" stopOpacity="0" />
        </radialGradient>
        <filter id="soffit" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
        <pattern id="jali-sm" width="26" height="26" patternUnits="userSpaceOnUse">
          <path
            d="M13 1 L25 13 L13 25 L1 13 Z"
            fill="none"
            stroke="#a8641f"
            strokeWidth="1.1"
            opacity="0.42"
          />
          <circle cx="13" cy="13" r="2.6" fill="#c2410c" opacity="0.26" />
        </pattern>
      </defs>

      {/* A palace on the horizon, seen through the opening. Clipped to the
          arch itself, so nothing spills over the jambs. */}
      <clipPath id="arch-opening">
        <path d={`${inner} L ${W - JAMB} ${SPRING} L ${JAMB} ${SPRING} Z`} />
      </clipPath>
      <g clipPath="url(#arch-opening)">
        <ellipse
          className="arch-lamplight"
          cx={W / 2}
          cy={SPRING - 40}
          rx={(W - JAMB * 2) * 0.62}
          ry="150"
          fill="url(#lamplight)"
        />
        <Skyline
          transform={`translate(${JAMB}, ${SPRING - SKYLINE_H * SKY_SCALE}) scale(${SKY_SCALE})`}
        />
        {/* The skyline used to drift on scroll for depth. That stopped
            working the moment anyone stood on it: the terrace slid out from
            under the couple's feet. Ground that is walked on holds still. */}
        {/* Standing on the terrace, in front of the palace. Inside the same
            clip, so they are part of the view through the arch. */}
        <Couple x={W / 2} baseY={TERRACE_Y} scale={0.88} />
      </g>

      {/* The band, with the arch opening punched out of it. */}
      <path
        d={`M0 0 H${W} V${H} H0 Z ${inner} L ${W - JAMB} ${SPRING} L ${JAMB} ${SPRING} Z`}
        fillRule="evenodd"
        fill="url(#stone)"
      />
      {/* Jali fretwork across the spandrels, clipped to the same band. */}
      <path
        d={`M0 0 H${W} V${H} H0 Z ${inner} L ${W - JAMB} ${SPRING} L ${JAMB} ${SPRING} Z`}
        fillRule="evenodd"
        fill="url(#jali-sm)"
      />

      {/* The thickness of the wall: a soft shadow cast inward from the
          opening's edge, so the arch reads as cut through stone rather than
          printed on it. */}
      <g clipPath="url(#arch-opening)">
        <path
          d={inner}
          fill="none"
          stroke="#6b4a1c"
          strokeWidth="26"
          opacity="0.3"
          filter="url(#soffit)"
        />
      </g>

      {/* Carved outline of the opening. */}
      <path d={inner} fill="none" stroke="#a9875a" strokeWidth="3" />
      <path d={inner} fill="none" stroke="#fff6e4" strokeWidth="1.2" opacity="0.8" />

      {/* A beaded course following the arch, a little outside it. */}
      <path
        d={outer}
        fill="none"
        stroke="#b2905e"
        strokeWidth="1.6"
        strokeDasharray="2 9"
        opacity="0.75"
      />

      {/* Sprays where the arch meets its jambs, and again in the upper
          corners — the two places a carved panel is always dressed. */}
      <FloralSpray x={JAMB + 2} y={SPRING - 40} scale={1.5} variant={0} />
      <FloralSpray x={W - JAMB - 2} y={SPRING - 40} scale={1.5} flip variant={2} />
      <FloralSpray x={88} y={112} scale={1.2} variant={1} />
      <FloralSpray x={W - 88} y={112} scale={1.2} flip variant={3} />

      {/* A pair in the spandrels, facing each other across the arch — the
          flat stone either side of the shoulders is exactly where a carved
          jharokha carries them. */}
      <Peacock x={200} baseY={356} scale={1.12} />
      <Peacock x={W - 200} baseY={356} scale={1.12} flip />

      {/* Marigold strings, tied to the arch where its lobes meet. */}
      {[2, 3, 4, 8, 9, 10].map((i) => {
        const [x, y] = hangs[i];
        // Longest on the shoulders, shortest as they climb toward the tip.
        const drop = [0, 0, 118, 92, 70, 0, 0, 0, 70, 92, 118][i] ?? 80;
        // The middle string on each side is jasmine, so white breaks up the
        // run of orange instead of six identical strands.
        const kind = i === 3 || i === 9 ? "jasmine" : "marigold";
        return (
          <Garland key={i} x={x} y={y} length={drop} seed={i * 1.7} kind={kind} />
        );
      })}

      {/* Blossom trained over the arch, spilling down its shoulders. Hung
          from the same cusp points as the garlands, so it follows the curve
          rather than floating near it. */}
      {[1, 2, 3, 9, 10, 11].map((i) => {
        const [bx, by] = hangs[i];
        const outer = i === 1 || i === 11;
        return (
          <BlossomCluster
            key={`b${i}`}
            x={bx}
            y={by - 6}
            rx={outer ? 54 : 44}
            ry={outer ? 40 : 30}
            count={outer ? 22 : 16}
            seed={i * 3.3}
          />
        );
      })}

      {/* A lotus set at the keystone, where the two halves of the arch meet. */}
      <Lotus x={W / 2} y={SPRING - ARCH_H * 1.17 - 24} r={19} />

      {/* Top and bottom rails of the band. */}
      <rect x="0" y="0" width={W} height="14" fill="url(#stone-edge)" />
      <rect x="0" y={H - 6} width={W} height="6" fill="#c2a475" opacity="0.5" />
    </svg>
  );
}

