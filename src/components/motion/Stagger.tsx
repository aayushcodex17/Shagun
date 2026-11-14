import {
  Children,
  isValidElement,
  type ElementType,
  type ReactNode,
} from "react";
import { Reveal } from "@/components/motion/Reveal";

/**
 * The cascade stops growing here. Without a ceiling, the twentieth item in a
 * list would sit still for two seconds after the reader has already reached
 * it, which reads as a page that hasn't loaded rather than as grace.
 */
const MAX_STAGGER = 540;

interface StaggerProps {
  children: ReactNode;
  /** Gap between one child's reveal and the next, in ms. */
  step?: number;
  /** Added to every child's delay, to hold the whole group back. */
  delay?: number;
  /** Tag for the wrapper. */
  as?: ElementType;
  /** Tag wrapped around each child — "li" inside a `ul` or `ol`. */
  itemAs?: ElementType;
  className?: string;
  /** Applied to each child's wrapper, not to the group. */
  itemClassName?: string;
}

/**
 * Reveals a list one item at a time, each a `step` behind the last.
 *
 * Every child gets its own {@link Reveal}, so an item only ever animates when
 * it is itself in view — a long list doesn't play out its cascade off-screen
 * while the reader is still at the top of the page.
 *
 * No "use client" of its own: this is plain composition, so it stays a server
 * component when a server component uses it, and only the Reveal wrappers
 * cross to the client.
 */
export function Stagger({
  children,
  step = 90,
  delay = 0,
  as = "div",
  itemAs = "div",
  className = "",
  itemClassName = "",
}: StaggerProps) {
  const Tag = as as "div";
  const items = Children.toArray(children);

  return (
    <Tag className={className}>
      {items.map((child, index) => (
        <Reveal
          key={isValidElement(child) ? (child.key ?? index) : index}
          as={itemAs}
          delay={delay + Math.min(index * step, MAX_STAGGER)}
          className={itemClassName}
        >
          {child}
        </Reveal>
      ))}
    </Tag>
  );
}
