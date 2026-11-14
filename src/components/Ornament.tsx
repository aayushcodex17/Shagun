/**
 * Printed-invitation furniture: the curl that sits in each corner of a card,
 * and the ruled divider with a lozenge at its centre. Both are decorative and
 * hidden from assistive tech.
 */

export function CornerFlourish({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 56 56"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinecap="round"
      aria-hidden="true"
    >
      {/* Two nested quarter-arcs, the way a corner block is engraved. */}
      <path d="M4 26 C4 13, 13 4, 26 4" />
      <path d="M4 36 C4 18, 18 4, 36 4" opacity="0.5" />
      {/* A small bud turning in off the inner arc. */}
      <path d="M12 20 C16 14, 20 12, 26 11 C22 15, 19 18, 12 20 Z" opacity="0.85" />
      <circle cx="7.5" cy="7.5" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Divider({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 16"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      aria-hidden="true"
      preserveAspectRatio="none"
    >
      <path d="M0 8 H78" opacity="0.55" />
      <path d="M122 8 H200" opacity="0.55" />
      {/* Centre lozenge with a dot inside. */}
      <path d="M100 2 L108 8 L100 14 L92 8 Z" />
      <circle cx="100" cy="8" r="1.6" fill="currentColor" stroke="none" />
      <path d="M84 8 h4 M112 8 h4" opacity="0.8" />
    </svg>
  );
}
