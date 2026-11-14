import { AnimatedPercent, AnimatedRupees } from "@/components/AnimatedAmount";
import type { DreamProgress } from "@/lib/wishlist";
import { formatRupees } from "@/lib/upi";

interface DreamMeterProps {
  dream: DreamProgress;
  /** The register shows the promised split; guests see a simpler bar. */
  detailed?: boolean;
  className?: string;
}

/**
 * A dream and how far along it is.
 *
 * Two segments, deliberately: the solid fill is money the couple has matched
 * to their bank statement, the paler one is reported but unverified. The
 * headline percentage only ever counts the solid part — a guest's claim is
 * not a receipt, and the bar should not pretend otherwise.
 */
export function DreamMeter({
  dream,
  detailed = false,
  className = "",
}: DreamMeterProps) {
  const { item, confirmedPaise, promisedPaise, percent, percentWithPromised } =
    dream;

  return (
    <div className={className}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="font-display text-xl leading-tight font-medium text-ink">
          {item.title}
        </h3>
        <p className="text-xs text-ink-faint tabular-nums">
          <AnimatedRupees
            paise={confirmedPaise}
            className="font-medium text-ink-soft"
          />{" "}
          of {formatRupees(item.targetPaise)}
        </p>
      </div>

      {item.description && (
        <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
          {item.description}
        </p>
      )}

      <div
        className="relative mt-3 h-2.5 w-full overflow-hidden rounded-full bg-paper-sunk ring-1 ring-gold-hairline/70 ring-inset"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${item.title}: ${percent}% funded`}
      >
        {/* Promised sits behind, so the confirmed fill reads on top of it. */}
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-marigold/30"
          style={{ width: `${percentWithPromised}%` }}
        />
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-mehndi to-mehndi/80 transition-[width] duration-700 ease-out motion-reduce:transition-none"
          style={{ width: `${percent}%` }}
        />
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs">
        <p className="text-ink-faint">
          {dream.funded ? (
            <span className="inline-flex items-center gap-1.5 font-medium text-mehndi">
              <svg
                viewBox="0 0 14 14"
                className="h-3.5 w-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M2 7.5 L5.5 11 L12 3.5" />
              </svg>
              Fully funded
            </span>
          ) : (
            <>
              <AnimatedPercent
                value={percent}
                className="font-medium text-ink-soft"
              />{" "}
              there
              {dream.contributors > 0 && (
                <>
                  {" · "}
                  {dream.contributors}{" "}
                  {dream.contributors === 1 ? "guest" : "guests"}
                </>
              )}
            </>
          )}
        </p>

        {promisedPaise > 0 && (
          <p className="text-ink-faint">
            {detailed ? (
              <>
                <span className="tabular-nums">
                  {formatRupees(promisedPaise)}
                </span>{" "}
                awaiting your check
              </>
            ) : (
              <>
                <span className="tabular-nums">
                  {formatRupees(promisedPaise)}
                </span>{" "}
                on the way
              </>
            )}
          </p>
        )}
      </div>
    </div>
  );
}
