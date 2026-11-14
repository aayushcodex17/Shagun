import Link from "next/link";
import { CornerFlourish, Divider } from "@/components/Ornament";
import { Countdown } from "@/components/landing/Countdown";
import {
  wedding,
  weddingDateParts,
  weddingWeekday,
} from "@/lib/config";

/**
 * A hairline frame that draws itself clockwise, one edge at a time. Each edge
 * starts where the previous one finished, so it reads as a single stroke.
 * With motion reduced the edges are just a border.
 */
function Frame({ from = 0 }: { from?: number }) {
  const edges = ["edge-t", "edge-r", "edge-b", "edge-l"] as const;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {edges.map((edge, i) => (
        <span
          key={edge}
          className={`edge ${edge}`}
          style={{ animationDelay: `${from + i * 300}ms` }}
        />
      ))}
    </div>
  );
}

/**
 * The invitation itself, and the first thing anyone sees.
 *
 * The entrance is pure CSS on a hand-written stagger (`.d1`–`.d7` in
 * landing.css) rather than JavaScript orchestration: it is above the fold, so
 * there is nothing to wait for, and this way it costs no client bundle and
 * cannot flash un-styled. With `prefers-reduced-motion: reduce` none of the
 * animation rules exist at all and the card is simply there, finished.
 */
export function HeroCard() {
  const { day, month, year } = weddingDateParts();

  return (
    <section className="relative flex min-h-[94svh] flex-col items-center justify-center py-16">
      <div className="enter d1 relative w-full rounded-[20px] border border-gold-hairline/70 bg-paper-raised/70 px-6 py-14 text-center shadow-[0_2px_4px_rgb(43_26_18/0.04),0_30px_70px_-34px_rgb(43_26_18/0.45)] backdrop-blur-md sm:px-14 sm:py-20">
        {/* Two drawn rules, one inside the other. */}
        <div className="absolute inset-0 text-gold/50">
          <Frame from={200} />
        </div>
        <div className="absolute inset-3 text-gold/30 sm:inset-4">
          <Frame from={420} />
        </div>

        <div aria-hidden="true" className="pointer-events-none text-gold/55">
          <CornerFlourish className="enter d4 absolute top-4 left-4 h-10 w-10 sm:h-14 sm:w-14" />
          <CornerFlourish className="enter d4 absolute top-4 right-4 h-10 w-10 -scale-x-100 sm:h-14 sm:w-14" />
          <CornerFlourish className="enter d4 absolute bottom-4 left-4 h-10 w-10 -scale-y-100 sm:h-14 sm:w-14" />
          <CornerFlourish className="enter d4 absolute right-4 bottom-4 h-10 w-10 -scale-100 sm:h-14 sm:w-14" />
        </div>

        <div className="relative">
          <p className="enter-ink d2 font-deva text-base text-maroon">
            शुभ विवाह
          </p>

          <Divider className="enter d3 mx-auto mt-5 h-4 w-44 text-gold" />

          <p className="enter-ink d3 mt-7 font-script text-2xl leading-tight text-ink-soft sm:text-3xl">
            With the blessings of our families
          </p>

          {/* The names carry the gold sweep. The `foil` class only paints a
              gradient under no-preference, so they keep ordinary ink when
              motion is off rather than risking transparent text. */}
          <h1 className="enter-ink d4 font-display mt-5 text-6xl leading-[0.98] font-light text-ink sm:text-8xl">
            <span className="foil">{wedding.groom}</span>
            <span className="mx-3 align-middle font-display text-4xl text-marigold-ink italic sm:mx-5 sm:text-5xl">
              &amp;
            </span>
            <span className="foil">{wedding.bride}</span>
          </h1>

          <div className="enter-ink d5 mt-10">
            <p className="text-[10px] tracking-[0.36em] text-ink-faint uppercase">
              {weddingWeekday()}
            </p>
            <div className="mt-3 flex items-center justify-center gap-4 sm:gap-6">
              <span className="h-px w-10 bg-gradient-to-r from-transparent to-gold-hairline sm:w-20" />
              <span className="font-display text-base tracking-[0.14em] text-ink-soft uppercase sm:text-lg">
                {month}
              </span>
              <span className="font-display text-5xl leading-none font-light text-ink tabular-nums sm:text-6xl">
                {day}
              </span>
              <span className="font-display text-base tracking-[0.14em] text-ink-soft tabular-nums sm:text-lg">
                {year}
              </span>
              <span className="h-px w-10 bg-gradient-to-l from-transparent to-gold-hairline sm:w-20" />
            </div>
            <p className="mt-3 text-[11px] tracking-[0.32em] text-ink-faint uppercase">
              {wedding.venue}
            </p>
            <div className="mt-4">
              <Countdown date={wedding.date} />
            </div>
          </div>

          <p className="enter-ink d6 font-display mx-auto mt-10 max-w-md text-xl leading-relaxed text-ink-soft italic sm:text-2xl">
            {wedding.invitation}
          </p>

          <div className="enter d7 mt-11 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/gift"
              className="group relative w-full overflow-hidden rounded-full bg-maroon-fill px-9 py-4 text-sm font-medium tracking-wide text-on-maroon shadow-lg transition hover:brightness-110 focus-visible:ring-2 focus-visible:ring-maroon focus-visible:ring-offset-2 focus-visible:ring-offset-paper focus-visible:outline-none sm:w-auto"
            >
              Send your shagun
            </Link>
            <Link
              href="/blessings"
              className="w-full rounded-full border border-gold-hairline bg-paper/40 px-9 py-4 text-sm font-medium tracking-wide text-ink-soft backdrop-blur transition hover:bg-paper-sunk hover:text-ink focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none sm:w-auto"
            >
              Read the blessings
            </Link>
          </div>

          <p className="enter d7 mt-8 font-script text-xl text-ink-faint">
            {wedding.hashtag}
          </p>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="scroll-hint mt-10 flex flex-col items-center gap-1.5 text-ink-faint"
      >
        <span className="text-[10px] tracking-[0.3em] uppercase">
          What we&apos;re saving for
        </span>
        <svg viewBox="0 0 16 10" className="h-2.5 w-4" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M1 1 L8 8 L15 1" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </section>
  );
}
