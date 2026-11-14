"use client";

import {
  useEffect,
  useRef,
  useState,
  type ElementType,
  type ReactNode,
} from "react";

/**
 * True when the reader has asked their system to keep motion down.
 *
 * Shared by every primitive in this folder, and they all answer it the same
 * way: by showing the finished state at once. Motion off never means content
 * missing.
 */
export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** A sliver of the element is enough to count as read. */
const SEEN_THRESHOLD = 0.01;

interface RevealProps {
  children: ReactNode;
  /** Held back this many ms after the element comes into view. */
  delay?: number;
  /** Tag to render — pass "li", "section" and so on to keep markup valid. */
  as?: ElementType;
  className?: string;
}

/**
 * Fades its children up into place the first time they are scrolled into
 * view, then stops watching. The whole effect is one opacity and translateY
 * transition — see `.reveal` in motion.css — so a reveal can never shift the
 * page around it.
 *
 * The hidden state lives in CSS, behind `@media (scripting: enabled)`: under
 * reduced motion, with JavaScript off, in print, or in a browser that doesn't
 * know the `scripting` feature, the content is simply there. The markup is
 * identical on the server and on the first client render, so there is nothing
 * for hydration to disagree about.
 */
export function Reveal({
  children,
  delay = 0,
  as = "div",
  className = "",
}: RevealProps) {
  // The tag is a runtime choice. The cast keeps the ref concretely typed
  // without turning this into a generic polymorphic component — nothing here
  // touches the element beyond observing it.
  const Tag = as as "div";
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (shown) return;
    const node = ref.current;
    if (!node) return;

    // Nothing to watch with, or no motion wanted: show it and be done. On the
    // next frame rather than inline — a setState in an effect body cascades a
    // second render for every reveal on the page, and the CSS has already
    // painted this one visible anyway.
    if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
      const id = requestAnimationFrame(() => setShown(true));
      return () => cancelAnimationFrame(id);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          // Once per element, for good.
          observer.unobserve(entry.target);
          setShown(true);
        }
      },
      // The plain viewport, with no negative rootMargin. Triggering a little
      // further in would read better, but then anything sitting in the last
      // sliver of a page that cannot scroll any further would never reveal.
      { threshold: SEEN_THRESHOLD },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [shown]);

  const classes = ["reveal", shown ? "reveal-in" : "", className]
    .filter(Boolean)
    .join(" ");

  return (
    <Tag
      ref={ref}
      className={classes}
      style={delay > 0 ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </Tag>
  );
}
