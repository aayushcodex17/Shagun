import { Motif } from "@/components/Motif";
import type { EnvelopeDesign } from "@/lib/config";
import { formatRupees } from "@/lib/upi";

interface EnvelopeProps {
  design: EnvelopeDesign;
  /** Shown on the envelope face when set, in paise. */
  amountPaise?: number | null;
  /** Written in the "to" line, as on a real lifafa. */
  toLine?: string;
  /** Larger presentation for the confirmation screen. */
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizes = {
  sm: "aspect-[7/5] text-xs",
  md: "aspect-[7/5] text-sm",
  lg: "aspect-[7/5] text-base",
} as const;

export function Envelope({
  design,
  amountPaise,
  toLine,
  size = "md",
  className = "",
}: EnvelopeProps) {
  return (
    <div
      className={`relative w-full overflow-hidden rounded-xl bg-gradient-to-br shadow-lg ring-1 ring-black/10 ${design.face} ${sizes[size]} ${className}`}
    >
      {/* The flap, folded down across the top third. */}
      <div
        className="absolute inset-x-0 top-0 h-1/2 opacity-30"
        style={{
          background:
            "linear-gradient(170deg, rgba(255,255,255,0.55) 0%, transparent 72%)",
          clipPath: "polygon(0 0, 100% 0, 50% 100%)",
        }}
      />
      <div
        className="absolute inset-x-0 top-0 h-1/2"
        style={{
          clipPath: "polygon(0 0, 100% 0, 50% 100%)",
          borderBottom: `1px solid ${design.seal}44`,
        }}
      />

      {/* Motif, bled off the lower-right corner. */}
      <Motif
        id={design.id}
        stroke={design.seal}
        className="absolute -right-5 -bottom-6 h-28 w-28 opacity-45"
      />

      {/* Wax seal where the flap meets the body. */}
      <div
        className="absolute top-1/2 left-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full shadow-sm"
        style={{ backgroundColor: design.seal }}
      >
        <span
          className="font-deva text-[13px] leading-none"
          style={{ color: design.face.includes("amber-50") ? "#fff" : "#00000099" }}
        >
          शु
        </span>
      </div>

      <div className={`absolute inset-0 flex flex-col justify-between p-3 ${design.ink}`}>
        <div className="flex items-start justify-between gap-2">
          <span className="font-deva text-[11px] opacity-80">{design.script}</span>
          <span className="text-[10px] font-medium tracking-[0.18em] uppercase opacity-70">
            Shagun
          </span>
        </div>

        <div className="space-y-0.5">
          {toLine && (
            <p className="truncate text-[10px] tracking-wide opacity-75">
              from {toLine}
            </p>
          )}
          {amountPaise != null && amountPaise > 0 && (
            <p className="font-display text-xl leading-none font-semibold tabular-nums">
              {formatRupees(amountPaise)}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
