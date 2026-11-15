import { cuspedArch } from "@/components/landing/arch-path";
import { Diya, DiyaDefs } from "@/components/landing/Diya";
import { Camel, Shrub } from "@/components/landing/Camel";
import { Chrysanthemum, Jasmine, Marigold, Rose } from "@/components/landing/Flora";
import { Peacock } from "@/components/landing/Peacock";

const W = 1000;
const BALUSTRADE_H = 132;
/** The balustrade, plus a strip of ground beneath it for the camels. */
const H = 258;
const RAIL = 15;
const BAYS = 14;

/**
 * The jali balustrade that closes the invitation off at the bottom — the
 * pierced stone screen that runs along the front of every jharokha.
 *
 * Each bay is a small cusped arch cut out of the stone, with lattice showing
 * through, so the background reads behind it rather than the band sitting on
 * top as a solid strip.
 */
export function JaliBand({ className = "" }: { className?: string }) {
  const bayW = W / BAYS;
  const bays = Array.from({ length: BAYS }, (_, i) =>
    cuspedArch({
      width: bayW * 0.66,
      height: BALUSTRADE_H - RAIL * 2 - 14,
      springY: BALUSTRADE_H - RAIL,
      lobes: 4,
      bulge: 0.5,
      ogee: 0.22,
      offsetX: i * bayW + bayW * 0.17,
    }),
  )
    .map((d) => `${d} Z`)
    .join(" ");

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={`w-full overflow-visible ${className}`}
      aria-hidden="true"
      preserveAspectRatio="xMidYMin meet"
    >
      <defs>
        <linearGradient id="jali-stone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f2e1c2" />
          <stop offset="100%" stopColor="#cdb083" />
        </linearGradient>
        <DiyaDefs />
        <pattern id="jali-mesh" width="14" height="14" patternUnits="userSpaceOnUse">
          <path d="M7 0 L14 7 L7 14 L0 7 Z" fill="none" stroke="#b2905e" strokeWidth="0.9" opacity="0.5" />
        </pattern>
      </defs>

      {/* Lattice behind the bays, visible only through the cut-outs. */}
      <rect x="0" y={RAIL} width={W} height={BALUSTRADE_H - RAIL * 2} fill="url(#jali-mesh)" />

      {/* Stone band with the bays punched out. */}
      <path
        d={`M0 0 H${W} V${BALUSTRADE_H} H0 Z ${bays}`}
        fillRule="evenodd"
        fill="url(#jali-stone)"
      />

      <g stroke="#a9875a" strokeWidth="1.4" fill="none" opacity="0.75">
        <path d={bays} />
      </g>

      {/* Rails top and bottom. */}
      <rect x="0" y="0" width={W} height={RAIL} fill="#e4cea4" />
      <rect x="0" y="0" width={W} height="3" fill="#fff6e4" opacity="0.8" />
      <rect x="0" y={BALUSTRADE_H - RAIL} width={W} height={RAIL} fill="#dcc294" />
      <rect x="0" y={BALUSTRADE_H - 3} width={W} height="3" fill="#a9875a" opacity="0.6" />

      {/* Blooms scattered along the rail, between the lamps. */}
      <Rose x={W * 0.17} y={RAIL - 5} r={7} />
      <Jasmine x={W * 0.235} y={RAIL - 3} r={5} />
      <Chrysanthemum x={W * 0.38} y={RAIL - 5} r={6.5} />
      <Marigold x={W * 0.44} y={RAIL - 3} r={6} />
      <Jasmine x={W * 0.62} y={RAIL - 3} r={5} />
      <Rose x={W * 0.675} y={RAIL - 5} r={7} />
      <Marigold x={W * 0.83} y={RAIL - 4} r={6.5} />
      <Jasmine x={W * 0.885} y={RAIL - 3} r={5} />

      {/* Peacocks standing at each end of the rail, as on a real jharokha. */}
      <Peacock x={76} baseY={RAIL} scale={1.45} />
      <Peacock x={W - 76} baseY={RAIL} scale={1.45} flip />

      {/* ---- The ground below ----
          Drawn after the rails: the camels stand in front of the balustrade
          and overlap it, rather than being cut off at its edge. */}
      <Shrub x={300} baseY={H - 4} w={74} h={34} seed={0.4} />
      <Shrub x={500} baseY={H - 2} w={96} h={42} seed={1.9} />
      <Shrub x={700} baseY={H - 4} w={74} h={34} seed={3.1} />
      <Shrub x={404} baseY={H - 1} w={56} h={26} seed={2.4} />
      <Shrub x={598} baseY={H - 1} w={56} h={26} seed={5.2} />

      {/* A decorated pair facing each other across the foot of the card. */}
      <Camel x={126} baseY={H + 6} scale={1.32} />
      <Camel x={W - 126} baseY={H + 6} scale={1.32} flip />

      {/* Lamps along the rail, each on its own phase. */}
      {[0.08, 0.26, 0.5, 0.74, 0.92].map((t, i) => (
        <Diya key={t} x={W * t} y={RAIL - 1} scale={1.18} phase={i * 0.63} />
      ))}

    </svg>
  );
}
