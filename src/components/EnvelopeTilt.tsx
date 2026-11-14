"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";

/**
 * Tips a lifafa toward the cursor as it moves across it.
 *
 * The angles are written straight onto the node as custom properties rather
 * than held in React state: this fires on every pointer move, and a setState
 * per frame would re-render the whole grid for a purely visual effect.
 *
 * Mouse only. A touch "pointermove" means the finger is already on the
 * envelope and about to tap it, and tilting under the thumb just looks like a
 * misfire.
 */
export function EnvelopeTilt({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const inner = useRef<HTMLDivElement>(null);

  function tilt(event: PointerEvent<HTMLDivElement>) {
    const node = inner.current;
    if (!node || event.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    // Shallow on purpose: this is a paper envelope on a table, not a card
    // flipping in space.
    node.style.setProperty("--tilt-y", `${(x * 14).toFixed(2)}deg`);
    node.style.setProperty("--tilt-x", `${(-y * 11).toFixed(2)}deg`);
  }

  function level() {
    const node = inner.current;
    if (!node) return;
    node.style.setProperty("--tilt-y", "0deg");
    node.style.setProperty("--tilt-x", "0deg");
  }

  return (
    <div
      className={`env-tilt ${className}`}
      onPointerMove={tilt}
      onPointerLeave={level}
      onBlur={level}
    >
      <div ref={inner} className="env-tilt-inner">
        {children}
      </div>
    </div>
  );
}
