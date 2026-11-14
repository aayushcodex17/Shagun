"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/components/motion/Reveal";

/** Slow out of the gate, long settle. Cubic, so the end is unhurried. */
function easeOut(t: number): number {
  return 1 - (1 - t) ** 3;
}

/** Counts start at nothing — right for money raised and for a percentage. */
const COUNT_FROM = 0;

/** Same as Reveal: a sliver on screen is enough. */
const SEEN_THRESHOLD = 0.01;

interface AnimatedNumberProps {
  value: number;
  /**
   * Wraps every frame, so the caller owns the currency, the percent sign and
   * the grouping. Receives whole multiples of `roundTo`, never raw eased
   * floats. Defaults to the plain number.
   */
  format?: (n: number) => string;
  durationMs?: number;
  /**
   * Quantises each frame to a multiple of this, so a count can't flicker
   * through values its formatter would set untidily — pass 100 for amounts in
   * paise and every frame is a whole rupee. The last frame is the exact value
   * either way.
   */
  roundTo?: number;
  className?: string;
}

/**
 * Counts up to its value the first time it is scrolled into view, and counts
 * across to a new one whenever the value changes afterwards.
 *
 * The number is rendered in full on the server, and the count only ever
 * reaches down from it: under reduced motion, without an IntersectionObserver,
 * or for a number already on screen when the page loads, the finished value
 * just stands. Dropping a number the reader has already seen back to zero
 * reads as a glitch, not as an animation.
 *
 * Tabular figures throughout, so the digits can't change the width of their
 * own line while they run.
 */
export function AnimatedNumber({
  value,
  format = (n) => String(n),
  durationMs = 700,
  roundTo = 1,
  className = "",
}: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const frame = useRef<number | null>(null);
  /** What the span shows, and where it is headed. Refs, so the observer
      callback can never close over a stale render. */
  const shown = useRef(value);
  const target = useRef(value);
  /** True while a lowered number is being held, waiting to be scrolled to. */
  const waiting = useRef(false);
  const [display, setDisplay] = useState(value);

  const put = useCallback((n: number) => {
    shown.current = n;
    setDisplay(n);
  }, []);

  const countTo = useCallback(
    (to: number) => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      frame.current = null;

      const from = shown.current;
      if (
        from === to ||
        prefersReducedMotion() ||
        typeof requestAnimationFrame === "undefined"
      ) {
        put(to);
        return;
      }

      let startedAt: number | null = null;
      const tick = (now: number) => {
        startedAt ??= now;
        const t = Math.min((now - startedAt) / durationMs, 1);
        if (t >= 1) {
          frame.current = null;
          // Land on the number itself rather than on an eased approximation
          // of it, so nothing is ever a paisa short of the target.
          put(to);
          return;
        }
        const at = from + (to - from) * easeOut(t);
        put(Math.round(at / roundTo) * roundTo);
        frame.current = requestAnimationFrame(tick);
      };

      frame.current = requestAnimationFrame(tick);
    },
    [durationMs, put, roundTo],
  );

  // Decide, once, whether this number has a count-up coming at all.
  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
      return;
    }

    const box = node.getBoundingClientRect();
    const onScreen = box.top < window.innerHeight && box.bottom > 0;

    // Already read: the number stands as rendered. If this re-ran while a
    // lowered number was being held, count it up now rather than leave the
    // reader looking at nothing.
    if (onScreen) {
      if (!waiting.current) return;
      waiting.current = false;
      const id = requestAnimationFrame(() => countTo(target.current));
      return () => cancelAnimationFrame(id);
    }

    waiting.current = true;
    put(COUNT_FROM);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.unobserve(entry.target);
          waiting.current = false;
          // The latest value, not the one from when we started waiting.
          countTo(target.current);
        }
      },
      { threshold: SEEN_THRESHOLD },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [countTo, put]);

  // A new value after mount: count across from whatever is on screen.
  useEffect(() => {
    target.current = value;
    // Still held at zero — the observer will count up to this instead.
    if (waiting.current) return;
    if (shown.current === value) return;
    countTo(value);
  }, [value, countTo]);

  useEffect(
    () => () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    },
    [],
  );

  // The finished value is rendered once, invisibly, in the same grid cell as
  // the live one. The cell takes the width of the wider of the two, so a
  // count up from nothing doesn't shove the rest of its line about on every
  // frame — with tabular figures, the width then never moves at all.
  return (
    <span
      ref={ref}
      className={`inline-grid tabular-nums ${className}`.trimEnd()}
    >
      <span
        aria-hidden="true"
        className="invisible"
        style={{ gridArea: "1 / 1" }}
      >
        {format(value)}
      </span>
      <span style={{ gridArea: "1 / 1" }}>{format(display)}</span>
    </span>
  );
}
