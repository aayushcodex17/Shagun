"use client";

import { AnimatedNumber } from "@/components/motion/AnimatedNumber";
import { formatRupees } from "@/lib/upi";

/**
 * Thin client wrappers around AnimatedNumber.
 *
 * They exist because `format` is a function, and functions can't be passed
 * from a server component to a client one. Importing the formatter on this
 * side of the boundary lets server components animate a figure by value
 * alone.
 */

/** roundTo={100} keeps every frame a whole rupee — formatRupees shows paise. */
export function AnimatedRupees({
  paise,
  className,
}: {
  paise: number;
  className?: string;
}) {
  return (
    <AnimatedNumber
      value={paise}
      roundTo={100}
      format={formatRupees}
      className={className}
    />
  );
}

const asPercent = (n: number) => `${n}%`;

export function AnimatedPercent({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  return (
    <AnimatedNumber value={value} format={asPercent} className={className} />
  );
}
