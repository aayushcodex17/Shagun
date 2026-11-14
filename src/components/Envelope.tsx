import { Motif } from "@/components/Motif";
import type { EnvelopeDesign } from "@/lib/config";
import { formatRupees } from "@/lib/upi";

interface EnvelopeProps {
  design: EnvelopeDesign;
  /** Shown on the envelope face when set, in paise. */
  amountPaise?: number | null;
  /** Written in the "from" line, as on a real lifafa. */
  toLine?: string;
  /** Lifts the top flap open, for the confirmation screen. */
  open?: boolean;
  className?: string;
}

/**
 * A lifafa seen from the back: four flaps folded in to meet under a wax seal.
 * Drawn as SVG rather than divs so the folds, creases and seal can carry real
 * gradients and shadow — a flat rectangle never reads as an envelope.
 *
 * The coordinate space is 350x250, the proportions of a standard money
 * envelope.
 */
export function Envelope({
  design,
  amountPaise,
  toLine,
  open = false,
  className = "",
}: EnvelopeProps) {
  const uid = design.id;

  return (
    <svg
      viewBox="0 0 350 250"
      className={`w-full overflow-visible drop-shadow-lg ${className}`}
      role="img"
      aria-label={`${design.name} shagun envelope`}
      data-open={open ? "" : undefined}
    >
      <defs>
        <linearGradient id={`body-${uid}`} x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0%" stopColor={design.body[0]} />
          <stop offset="100%" stopColor={design.body[1]} />
        </linearGradient>

        <linearGradient id={`flap-${uid}`} x1="0" y1="0" x2="0.2" y2="1">
          <stop offset="0%" stopColor={design.flap[0]} />
          <stop offset="100%" stopColor={design.flap[1]} />
        </linearGradient>

        {/* Wax: lit from the upper left, with a darker rim. */}
        <radialGradient id={`seal-${uid}`} cx="0.36" cy="0.32" r="0.78">
          <stop offset="0%" stopColor={design.seal} stopOpacity="1" />
          <stop offset="62%" stopColor={design.seal} />
          <stop offset="100%" stopColor="#000" stopOpacity="0.42" />
        </radialGradient>

        {/* Depth at the edges, so the envelope doesn't read as flat colour. */}
        <radialGradient id={`vignette-${uid}`} cx="0.5" cy="0.45" r="0.78">
          <stop offset="55%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.28" />
        </radialGradient>

        <filter id={`grain-${uid}`} x="0" y="0" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves="4"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>

        <filter id={`fold-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow
            dx="0"
            dy="2.5"
            stdDeviation="3"
            floodColor="#000"
            floodOpacity="0.32"
          />
        </filter>

        <clipPath id={`round-${uid}`}>
          <rect x="0" y="0" width="350" height="250" rx="11" />
        </clipPath>

        {/* The flap lives in the envelope when shut and above it when open,
            so its clip is the union of both regions. */}
        <clipPath id={`flap-clip-${uid}`}>
          <rect x="0" y="0" width="350" height="250" rx="11" />
          <rect x="-30" y="-210" width="410" height="212" />
        </clipPath>

        {/* The card is clipped to the headroom alone, so it is invisible
            while it sits inside and appears only as it slides out. */}
        <clipPath id={`card-clip-${uid}`}>
          <rect x="-30" y="-210" width="410" height="211" />
        </clipPath>

        <linearGradient id={`card-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fffdf6" />
          <stop offset="100%" stopColor="#f6e9cf" />
        </linearGradient>
      </defs>

      <g clipPath={`url(#round-${uid})`}>
        {/* Body */}
        <rect width="350" height="250" fill={`url(#body-${uid})`} />

        {/* Side and bottom flaps, folded in to the centre. */}
        <path d="M0 0 L0 250 L175 125 Z" fill={design.fold} opacity="0.55" />
        <path d="M350 0 L350 250 L175 125 Z" fill={design.fold} opacity="0.4" />
        <path d="M0 250 L350 250 L175 125 Z" fill={design.fold} opacity="0.2" />

        {/* Hairline creases catching the light. */}
        <g stroke={design.crease} strokeWidth="0.8" opacity="0.3" fill="none">
          <path d="M0 0 L175 125" />
          <path d="M350 0 L175 125" />
          <path d="M0 250 L175 125" />
          <path d="M350 250 L175 125" />
        </g>

        {/* Motif, embossed into the lower right. */}
        <Motif
          id={design.id}
          stroke={design.motif}
          x={236}
          y={128}
          size={108}
          opacity={0.5}
          strokeWidth={1.2}
        />

        {/* Writing on the envelope. A real lifafa carries ornament, not
            labels — the design's name is captioned beneath it instead. */}
        {toLine && (
          <text
            x="22"
            y="203"
            className="font-sans"
            fontSize="10.5"
            letterSpacing="0.4"
            fill={design.inkSoft}
          >
            from {toLine}
          </text>
        )}

        {amountPaise != null && amountPaise > 0 && (
          <text
            x="22"
            y="231"
            className="font-display"
            fontSize="30"
            fontWeight="600"
            fill={design.ink}
          >
            {formatRupees(amountPaise)}
          </text>
        )}

      </g>

      {/* ---- The flap ----
          Swings open about its own top edge. `transform-box: fill-box` makes
          the origin the flap's own bounds rather than the whole SVG. */}
      <g clipPath={`url(#flap-clip-${uid})`}>
        <g className="env-flap" filter={`url(#fold-${uid})`}>
          <path d="M0 0 L350 0 L175 143 Z" fill={`url(#flap-${uid})`} />
          {/* The inside of the flap. Faded in halfway through the turn, which
              is the moment the flap passes upright and you would start seeing
              its underside — cheaper and far more predictable than relying on
              backface-visibility inside an SVG. */}
          <path
            className="env-lining"
            d="M0 0 L350 0 L175 143 Z"
            fill={design.lining}
          />
          <path
            d="M0 0 L350 0 L175 143 Z"
            fill="none"
            stroke={design.crease}
            strokeWidth="0.9"
            opacity="0.35"
          />
        </g>
      </g>

      {/* ---- The card inside ----
          Drawn after the flap so it reads as coming out over it, and clipped
          to the headroom so it is hidden until it rises. */}
      <g clipPath={`url(#card-clip-${uid})`}>
        <g className="env-card">
          <rect
            x="38"
            y="8"
            width="274"
            height="150"
            rx="7"
            fill={`url(#card-${uid})`}
            stroke="#d9c08a"
            strokeWidth="1"
          />
          <text
            x="175"
            y="62"
            textAnchor="middle"
            className="font-deva"
            fontSize="24"
            fill="#8a5f17"
          >
            {design.script}
          </text>
          <Motif
            id={design.id}
            stroke="#b4790f"
            x={147}
            y={74}
            size={56}
            opacity={0.5}
            strokeWidth={1.1}
          />
        </g>
      </g>

      <g clipPath={`url(#round-${uid})`}>

        {/* Wax seal, pressed at the point of the flap. */}
        <g className="env-seal">
          <ellipse cx="175" cy="137" rx="20" ry="19" fill="#000" opacity="0.22" />
          <ellipse cx="175" cy="135" rx="19.5" ry="18.5" fill={`url(#seal-${uid})`} />
          <ellipse
            cx="175"
            cy="135"
            rx="19.5"
            ry="18.5"
            fill="none"
            stroke="#000"
            strokeOpacity="0.2"
            strokeWidth="1"
          />
          <text
            x="175"
            y="141"
            textAnchor="middle"
            className="font-deva"
            fontSize="16"
            fill={design.sealInk}
          >
            शु
          </text>
        </g>

        {/* Paper grain and edge shading, over everything. */}
        <rect
          width="350"
          height="250"
          filter={`url(#grain-${uid})`}
          opacity="0.11"
          style={{ mixBlendMode: "multiply" }}
        />
        <rect width="350" height="250" fill={`url(#vignette-${uid})`} />
        <rect
          width="350"
          height="250"
          rx="11"
          fill="none"
          stroke="#000"
          strokeOpacity="0.16"
          strokeWidth="1"
        />
      </g>
    </svg>
  );
}
