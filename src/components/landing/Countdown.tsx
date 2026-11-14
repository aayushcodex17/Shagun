"use client";

import { useEffect, useState } from "react";

/**
 * Days until the wedding.
 *
 * Deliberately days-only and refreshed hourly rather than a ticking clock:
 * a per-second counter is decorative motion that then needs pause controls
 * and a reduced-motion still state. Nothing here moves, so none of that
 * applies, and the exact date is already set in text directly above it — the
 * countdown is a flourish, never the only way to learn when the wedding is.
 *
 * The value is computed after mount. Server and client clocks differ, and
 * rendering a date-derived number during SSR is exactly the hydration
 * mismatch this codebase has already been bitten by once.
 */
export function Countdown({ date }: { date: string }) {
  const [days, setDays] = useState<number | null>(null);

  useEffect(() => {
    const target = new Date(`${date}T00:00:00`).getTime();
    const compute = () => {
      const diff = target - Date.now();
      setDays(Math.max(0, Math.ceil(diff / 86_400_000)));
    };
    compute();
    const id = setInterval(compute, 60 * 60 * 1000);
    return () => clearInterval(id);
  }, [date]);

  return (
    // Fixed height, so filling the value in after mount shifts nothing.
    <p className="flex h-5 items-center justify-center text-[11px] tracking-[0.26em] text-ink-faint uppercase">
      {days === null ? (
        <span className="sr-only">Counting down to the wedding</span>
      ) : days === 0 ? (
        <span className="text-maroon">Today</span>
      ) : (
        <>
          <span className="font-display mr-2 text-base tracking-normal text-ink-soft tabular-nums">
            {days}
          </span>
          {/* A real space, not just the margin: without it the line is
              announced as "92days to go". */}
          {days === 1 ? " day to go" : " days to go"}
        </>
      )}
    </p>
  );
}
