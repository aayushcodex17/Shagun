import Link from "next/link";
import { Fragment, Suspense } from "react";
import { DreamMeter } from "@/components/DreamMeter";
import { Envelope } from "@/components/Envelope";
import { CornerFlourish, Divider } from "@/components/Ornament";
import { Petals } from "@/components/Petals";
import { Stagger } from "@/components/motion/Stagger";
import {
  coupleNames,
  envelopes,
  wedding,
  weddingDateLong,
  weddingDateParts,
  weddingWeekday,
} from "@/lib/config";
import { isDatabaseConfigured } from "@/lib/db";
import { formatRupees } from "@/lib/upi";
import { listDreams, sumDreams, type DreamProgress } from "@/lib/wishlist";

export default function HomePage() {
  const { day, month, year } = weddingDateParts();

  return (
    <main className="relative flex flex-1 flex-col">
      <Petals />

      <div className="relative mx-auto w-full max-w-3xl px-4 py-12 sm:py-20">
        {/* ---- Invitation card ---- */}
        <section className="relative overflow-hidden rounded-2xl border border-gold-hairline bg-paper-raised/85 px-6 py-14 text-center shadow-[0_1px_2px_rgba(43,26,18,0.04),0_12px_36px_-18px_rgba(43,26,18,0.25)] backdrop-blur-sm sm:px-14 sm:py-20">
          {/* Inner rule and engraved corners, as on a printed card. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 rounded-xl border border-gold-hairline/55 sm:inset-4"
          />
          <div aria-hidden="true" className="pointer-events-none text-gold/45">
            <CornerFlourish className="absolute top-4 left-4 h-9 w-9 sm:h-11 sm:w-11" />
            <CornerFlourish className="absolute top-4 right-4 h-9 w-9 -scale-x-100 sm:h-11 sm:w-11" />
            <CornerFlourish className="absolute bottom-4 left-4 h-9 w-9 -scale-y-100 sm:h-11 sm:w-11" />
            <CornerFlourish className="absolute right-4 bottom-4 h-9 w-9 -scale-100 sm:h-11 sm:w-11" />
          </div>

          <div className="relative">
            <p className="font-deva text-base text-maroon">शुभ विवाह</p>

            <Divider className="mx-auto mt-5 h-4 w-40 text-gold" />

            <p className="mt-7 text-[11px] tracking-[0.32em] text-ink-faint uppercase">
              With the blessings of our families
            </p>

            <h1 className="font-display mt-4 text-5xl leading-[1.04] font-light text-ink sm:text-7xl">
              {wedding.groom}
              <span className="mx-3 align-middle text-3xl text-marigold italic sm:text-4xl">
                &amp;
              </span>
              {wedding.bride}
            </h1>

            {/* Date, set the way an invitation sets it: weekday, then the day
                flanked by month and year. */}
            <div className="mt-9">
              <p className="text-[10px] tracking-[0.34em] text-ink-faint uppercase">
                {weddingWeekday()}
              </p>
              <div className="mt-2.5 flex items-center justify-center gap-4 sm:gap-5">
                <span className="h-px w-10 bg-gold-hairline sm:w-14" />
                <span className="font-display text-base tracking-[0.12em] text-ink-soft uppercase">
                  {month}
                </span>
                <span className="font-display text-4xl leading-none font-light text-ink tabular-nums sm:text-5xl">
                  {day}
                </span>
                <span className="font-display text-base tracking-[0.12em] text-ink-soft tabular-nums">
                  {year}
                </span>
                <span className="h-px w-10 bg-gold-hairline sm:w-14" />
              </div>
              <p className="mt-2.5 text-[11px] tracking-[0.3em] text-ink-faint uppercase">
                {wedding.venue}
              </p>
            </div>

            <p className="font-display mx-auto mt-9 max-w-md text-xl leading-relaxed text-ink-soft italic">
              {wedding.invitation}
            </p>

            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/gift"
                className="w-full rounded-full bg-maroon-fill px-8 py-3.5 text-sm font-medium tracking-wide text-on-maroon shadow-md transition hover:brightness-110 focus-visible:ring-2 focus-visible:ring-maroon focus-visible:ring-offset-2 focus-visible:ring-offset-paper focus-visible:outline-none sm:w-auto"
              >
                Send your shagun
              </Link>
              <Link
                href="/blessings"
                className="w-full rounded-full border border-gold-hairline px-8 py-3.5 text-sm font-medium tracking-wide text-ink-soft transition hover:bg-paper-sunk focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none sm:w-auto"
              >
                Read the blessings
              </Link>
            </div>

            <p className="font-deva mt-7 text-xs text-ink-faint">
              {wedding.hashtag}
            </p>
          </div>
        </section>

        {/* ---- What they are saving for ---- */}
        <Suspense fallback={null}>
          <Dreams />
        </Suspense>

        {/* ---- Envelope preview ---- */}
        <section className="mt-20">
          <h2 className="font-display text-center text-3xl font-light text-ink">
            Choose a lifafa
          </h2>
          <Divider className="mx-auto mt-4 h-3.5 w-32 text-gold/70" />
          <p className="mx-auto mt-5 max-w-md text-center text-sm leading-relaxed text-ink-soft">
            Five envelopes, each carrying a motif that turns up somewhere in an
            Indian wedding. Pick whichever one suits your blessing.
          </p>

          <Stagger
            as="ul"
            itemAs="li"
            step={80}
            itemClassName="group"
            className="mt-10 grid grid-cols-2 gap-5 sm:grid-cols-3"
          >
            {envelopes.map((design) => (
              <Fragment key={design.id}>
                <Envelope
                  design={design}
                  className="transition-transform duration-300 group-hover:-translate-y-1 motion-reduce:transition-none"
                />
                <p className="mt-3 text-center text-xs font-medium tracking-wide text-ink">
                  {design.name}
                </p>
                <p className="font-deva text-center text-[11px] text-ink-faint">
                  {design.script}
                </p>
              </Fragment>
            ))}
          </Stagger>
        </section>

        {/* ---- How it works ---- */}
        <section className="mt-20 rounded-2xl border border-gold-hairline bg-paper-sunk/55 px-6 py-9 sm:px-10">
          <h2 className="font-display text-2xl font-light text-ink">
            How the shagun reaches us
          </h2>
          <ol className="mt-6 space-y-5 text-sm leading-relaxed text-ink-soft">
            {[
              "Pick an envelope, an amount, and write us a line.",
              "Your own UPI app opens — GPay, PhonePe, Paytm, whichever you use.",
              `The money goes straight to ${coupleNames()}. It never passes through this site, and nothing here can touch it.`,
              "Come back and paste the 12-digit reference your app shows, so we can tick you off our list and thank you properly.",
            ].map((step, i) => (
              <li key={i} className="flex gap-4">
                <span className="font-display mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-gold-hairline bg-paper text-sm text-maroon tabular-nums">
                  {i + 1}
                </span>
                <span className="pt-1">{step}</span>
              </li>
            ))}
          </ol>
        </section>

        <footer className="mt-16 text-center">
          <Divider className="mx-auto h-3 w-24 text-gold/50" />
          <p className="mt-4 text-xs text-ink-faint">
            Made with love for {coupleNames()} · {weddingDateLong()}
          </p>

          {/* The couple's own door. Kept in the footer rather than beside the
              guest buttons: it leads to a password, and a guest who taps it
              has been sent somewhere they can't go. */}
          <Link
            href="/admin/dreams"
            className="mt-7 inline-flex items-center gap-2 rounded-full border border-gold-hairline px-5 py-2.5 text-xs font-medium tracking-wide text-ink-soft transition hover:bg-paper-sunk hover:text-ink focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none"
          >
            <Rings className="h-3.5 w-3.5 text-gold" />
            Wedding couple
          </Link>
          <p className="mt-2 text-[11px] text-ink-faint">
            Sign in to edit your dream list
          </p>
        </footer>
      </div>
    </main>
  );
}

/** Two interlocking bands, for the couple's own entrance. */
function Rings({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 16"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <circle cx="9" cy="8" r="6" />
      <circle cx="15" cy="8" r="6" />
    </svg>
  );
}

/**
 * The couple's dream list. Renders nothing at all when there are no dreams,
 * or when the database isn't reachable — an invitation should never show an
 * empty shelf or an error.
 */
async function Dreams() {
  if (!isDatabaseConfigured()) return null;

  // The fetch is guarded, not the render: JSX built inside a try/catch gives a
  // false sense of safety, because React renders it after the block exits.
  let dreams: DreamProgress[];
  try {
    dreams = await listDreams();
  } catch (error) {
    console.error("Couldn't load the dream list", error);
    return null;
  }

  if (dreams.length === 0) return null;

  const totals = sumDreams(dreams);

  return (
    <section className="mt-20">
      <h2 className="font-display text-center text-3xl font-light text-ink">
        What we&apos;re saving for
      </h2>
      <Divider className="mx-auto mt-4 h-3.5 w-32 text-gold/70" />
      <p className="mx-auto mt-5 max-w-md text-center text-sm leading-relaxed text-ink-soft">
        Rather than a list of things, a few things we&apos;re putting money
        aside for. Your shagun can go toward whichever you like.
      </p>

      <Stagger
        as="ul"
        itemAs="li"
        step={110}
        itemClassName="rounded-2xl border border-gold-hairline bg-paper-raised/70 px-5 py-6 sm:px-7"
        className="mt-10 space-y-7"
      >
        {dreams.map((dream) => (
          <DreamMeter key={dream.item.id} dream={dream} />
        ))}
      </Stagger>

      {totals.targetPaise > 0 && (
        <p className="mt-6 text-center text-xs text-ink-faint">
          <span className="font-medium text-ink-soft tabular-nums">
            {formatRupees(totals.confirmedPaise)}
          </span>{" "}
          raised of {formatRupees(totals.targetPaise)} altogether — thank you.
        </p>
      )}
  </section>
  );
}
