import Link from "next/link";
import { Divider } from "@/components/Ornament";
import { ArchBand } from "@/components/landing/ArchBand";
import { Countdown } from "@/components/landing/Countdown";
import { JaliBand } from "@/components/landing/JaliBand";
import { wedding, weddingDateParts, weddingWeekday } from "@/lib/config";

/** Matches ArchBand's JAMB (168) against its 1000-unit width. */
const PILASTER = "16.8%";

function Pilaster({ side }: { side: "left" | "right" }) {
  return (
    <div
      aria-hidden="true"
      style={{ width: PILASTER }}
      className={`relative shrink-0 ${side === "left" ? "stone" : "stone-right"}`}
    >
      <div className="jali-tex absolute inset-0 opacity-70" />
      {/* The carved line where the jamb meets the opening. */}
      <div
        className={`absolute inset-y-0 w-px bg-[#a9875a] ${side === "left" ? "right-0" : "left-0"}`}
      />
      <div
        className={`absolute inset-y-0 w-px bg-[#fff6e4] opacity-70 ${side === "left" ? "right-px" : "left-px"}`}
      />
    </div>
  );
}

/**
 * The invitation, built as a jharokha: a cusped arch overhead, carved jambs
 * down each side, and a pierced balustrade closing it off at the bottom. The
 * opening is genuinely open — the mandala and the warm light behind the page
 * show straight through it.
 *
 * The entrance is pure CSS on a hand-written stagger (`.d1`–`.d7` in
 * landing.css) rather than JavaScript orchestration: it is above the fold, so
 * there is nothing to wait for, it costs no client bundle, and it cannot
 * flash unstyled. With `prefers-reduced-motion: reduce` none of the animation
 * rules exist at all and the invitation is simply there, finished.
 */
export function HeroCard() {
  const { day, month, year } = weddingDateParts();

  return (
    <section className="relative flex min-h-[94svh] flex-col items-center justify-center py-10">
      <div className="enter d1 w-full overflow-hidden rounded-[18px] shadow-[0_2px_4px_rgb(43_26_18/0.05),0_34px_80px_-38px_rgb(43_26_18/0.5)]">
        {/* ---- The arch, with the invocation inside its opening ---- */}
        <div className="relative">
          <ArchBand />

          <div className="absolute inset-x-[21%] bottom-[23%] text-center">
            <p className="enter-ink d2 font-deva text-sm text-maroon sm:text-base">
              ॥ शुभ विवाह ॥
            </p>
            <h2 className="enter-ink d3 font-display mt-2 text-3xl leading-none font-medium tracking-[0.04em] text-maroon sm:text-5xl">
              Wedding
            </h2>
            <p className="enter-ink d3 mt-1 text-[10px] tracking-[0.46em] text-ink-soft uppercase sm:text-xs">
              Invitation
            </p>
            <Divider className="enter d4 mx-auto mt-3 h-3.5 w-28 text-gold sm:w-36" />
            <p className="enter-ink d4 mt-2.5 font-script text-lg leading-tight text-ink-soft sm:text-2xl">
              With the blessings of our families
            </p>
          </div>
        </div>

        {/* ---- The well ---- */}
        <div className="relative flex bg-paper-raised/55 backdrop-blur-md">
          <Pilaster side="left" />

          <div className="min-w-0 flex-1 px-4 pt-7 pb-9 text-center sm:px-8 sm:pt-9 sm:pb-12">
            <h1 className="enter-ink d4 font-display text-[clamp(1.75rem,7.4vw,4.5rem)] leading-[1.02] font-light text-ink">
              <span className="foil">{wedding.groom}</span>
              <span className="font-display mx-3 align-middle text-3xl text-marigold-ink italic sm:mx-4 sm:text-4xl">
                &amp;
              </span>
              <span className="foil">{wedding.bride}</span>
            </h1>

            <div className="enter-ink d5 mt-8">
              <p className="text-[10px] tracking-[0.34em] text-ink-faint uppercase">
                {weddingWeekday()}
              </p>
              <div className="mt-2.5 flex items-center justify-center gap-3 sm:gap-5">
                <span className="h-px w-8 bg-gradient-to-r from-transparent to-gold-hairline sm:w-16" />
                <span className="font-display text-sm tracking-[0.14em] text-ink-soft uppercase sm:text-base">
                  {month}
                </span>
                <span className="font-display text-4xl leading-none font-light text-ink tabular-nums sm:text-5xl">
                  {day}
                </span>
                <span className="font-display text-sm tracking-[0.14em] text-ink-soft tabular-nums sm:text-base">
                  {year}
                </span>
                <span className="h-px w-8 bg-gradient-to-l from-transparent to-gold-hairline sm:w-16" />
              </div>
              <p className="mt-2.5 text-[11px] tracking-[0.3em] text-ink-faint uppercase">
                {wedding.venue}
              </p>
              <div className="mt-3">
                <Countdown date={wedding.date} />
              </div>
            </div>

            <p className="enter-ink d6 font-display mx-auto mt-7 max-w-md text-lg leading-relaxed text-ink-soft italic sm:text-xl">
              {wedding.invitation}
            </p>

            <div className="enter d7 mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/gift"
                className="w-full rounded-full bg-maroon-fill px-8 py-3.5 text-sm font-medium tracking-wide text-on-maroon shadow-lg transition hover:brightness-110 focus-visible:ring-2 focus-visible:ring-maroon focus-visible:ring-offset-2 focus-visible:ring-offset-paper focus-visible:outline-none sm:w-auto"
              >
                Send your shagun
              </Link>
              <Link
                href="/blessings"
                className="w-full rounded-full border border-gold-hairline bg-paper/50 px-8 py-3.5 text-sm font-medium tracking-wide text-ink-soft backdrop-blur transition hover:bg-paper-sunk hover:text-ink focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none sm:w-auto"
              >
                Read the blessings
              </Link>
            </div>

            <p className="enter d7 mt-6 font-script text-lg text-ink-faint">
              {wedding.hashtag}
            </p>
          </div>

          <Pilaster side="right" />
        </div>

        <JaliBand className="enter d5" />
      </div>

      <div
        aria-hidden="true"
        className="scroll-hint mt-8 flex flex-col items-center gap-1.5 text-ink-faint"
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
