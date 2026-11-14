"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/**
 * A standing offer to send shagun, once the invitation itself has scrolled
 * away. The hero already carries the primary button, so this only appears
 * when that one is out of reach.
 *
 * It is fixed to the bottom, which risks covering the control a keyboard user
 * has just focused (WCAG 2.2 "focus not obscured"). Two things prevent that:
 * `scroll-padding-bottom` on the document, so anything scrolled into view
 * stops above the bar, and bottom padding on the page itself, so the footer
 * is never permanently covered.
 */
export function StickyGift() {
  const [shown, setShown] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = sentinel.current;
    if (!node) return;

    // A scroll listener rather than IntersectionObserver on purpose. The
    // sentinel is below the hero, so it is off screen both before and after
    // the point we care about; an observer only reports a *change* of
    // intersection, and a jump that skips the sentinel entirely — an anchor
    // link, restored scroll position, Home/End — never produces one. Reading
    // the position directly cannot miss.
    let frame = 0;
    const measure = () => {
      frame = 0;
      setShown(node.getBoundingClientRect().top < 0);
    };
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <>
      {/* Marks where the hero ends. */}
      <div ref={sentinel} aria-hidden="true" className="h-px w-full" />

      <div
        className={`pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center pb-[max(1rem,env(safe-area-inset-bottom))] transition-all duration-500 ease-out motion-reduce:transition-none ${
          shown
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-6 opacity-0"
        }`}
      >
        <Link
          href="/gift"
          tabIndex={shown ? undefined : -1}
          aria-hidden={!shown}
          className="pointer-events-auto rounded-full bg-maroon-fill px-7 py-3.5 text-sm font-medium tracking-wide text-on-maroon shadow-[0_8px_30px_-8px_rgb(43_26_18/0.5)] backdrop-blur transition hover:brightness-110 focus-visible:ring-2 focus-visible:ring-maroon focus-visible:ring-offset-2 focus-visible:ring-offset-paper focus-visible:outline-none"
        >
          Send your shagun
        </Link>
      </div>
    </>
  );
}
