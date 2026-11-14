import Link from "next/link";
import { Fragment, Suspense } from "react";
import { DreamMeter } from "@/components/DreamMeter";
import { Envelope } from "@/components/Envelope";
import { EnvelopeTilt } from "@/components/EnvelopeTilt";
import { Divider } from "@/components/Ornament";
import { Petals } from "@/components/Petals";
import { Atmosphere } from "@/components/landing/Atmosphere";
import { HeroCard } from "@/components/landing/HeroCard";
import { StickyGift } from "@/components/landing/StickyGift";
import { Stagger } from "@/components/motion/Stagger";
import { Reveal } from "@/components/motion/Reveal";
import {
  coupleNames,
  envelopes,
  weddingDateLong,
} from "@/lib/config";
import { isDatabaseConfigured } from "@/lib/db";
import { formatRupees } from "@/lib/upi";
import { listDreams, sumDreams, type DreamProgress } from "@/lib/wishlist";

export default function HomePage() {
  return (
    <main className="relative flex flex-1 flex-col">
      <Atmosphere />
      <Petals />

      <div className="relative mx-auto w-full max-w-3xl px-4">
        <HeroCard />
        <StickyGift />

        <Suspense fallback={null}>
          <Dreams />
        </Suspense>

        {/* ---- Envelope preview ---- */}
        <section className="mt-28">
          <SectionHeading
            title="Choose a lifafa"
            blurb="Five envelopes, each carrying a motif that turns up somewhere in an Indian wedding. Pick whichever one suits your blessing."
          />

          <Stagger
            as="ul"
            itemAs="li"
            step={80}
            itemClassName="group relative transition-[z-index] hover:z-20"
            className="mt-24 grid grid-cols-2 gap-5 gap-y-10 sm:grid-cols-3 sm:gap-7 sm:gap-y-14"
          >
            {envelopes.map((design) => (
              <Fragment key={design.id}>
                <EnvelopeTilt>
                  <Envelope design={design} className="lift" />
                </EnvelopeTilt>
                <p className="mt-3.5 text-center text-xs font-medium tracking-wide text-ink">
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
        <Reveal as="section" className="mt-28">
          <div className="rounded-2xl border border-gold-hairline bg-paper-sunk/45 px-6 py-10 backdrop-blur-sm sm:px-10">
            <h2 className="font-display text-2xl font-light text-ink">
              How the shagun reaches us
            </h2>
            <ol className="mt-7 space-y-6 text-sm leading-relaxed text-ink-soft">
              {[
                "Pick an envelope, an amount, and write us a line.",
                "Your own UPI app opens — GPay, PhonePe, Paytm, whichever you use.",
                `The money goes straight to ${coupleNames()}. It never passes through this site, and nothing here can touch it.`,
                "Come back and paste the 12-digit reference your app shows, so we can tick you off our list and thank you properly.",
              ].map((step, i) => (
                <li key={i} className="flex gap-4">
                  <span className="font-display mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold-hairline bg-paper text-sm text-maroon tabular-nums">
                    {i + 1}
                  </span>
                  <span className="pt-1.5">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>

        <footer className="mt-24 pb-28 text-center">
          <Divider className="mx-auto h-3 w-24 text-gold/50" />
          <p className="mt-5 text-xs text-ink-faint">
            Made with love for {coupleNames()} · {weddingDateLong()}
          </p>

          {/* The couple's own door. Kept in the footer rather than beside the
              guest buttons: it leads to a password, and a guest who taps it
              has been sent somewhere they can't go. */}
          <Link
            href="/admin/dreams"
            className="mt-7 inline-flex items-center gap-2 rounded-full border border-gold-hairline bg-paper/50 px-5 py-2.5 text-xs font-medium tracking-wide text-ink-soft backdrop-blur transition hover:bg-paper-sunk hover:text-ink focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none"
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

function SectionHeading({ title, blurb }: { title: string; blurb: string }) {
  return (
    <Reveal>
      <h2 className="font-display text-center text-4xl font-light text-ink sm:text-5xl">
        {title}
      </h2>
      <Divider className="mx-auto mt-5 h-3.5 w-36 text-gold/80" />
      <p className="mx-auto mt-6 max-w-md text-center text-sm leading-relaxed text-ink-soft">
        {blurb}
      </p>
    </Reveal>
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
    <section className="mt-16">
      <SectionHeading
        title="What we're saving for"
        blurb="Rather than a list of things, a few things we're putting money aside for. Your shagun can go toward whichever you like."
      />

      <Stagger
        as="ul"
        itemAs="li"
        step={110}
        itemClassName="rounded-2xl border border-gold-hairline bg-paper-raised/65 px-5 py-6 shadow-[0_1px_2px_rgb(43_26_18/0.03),0_18px_40px_-28px_rgb(43_26_18/0.4)] backdrop-blur-sm sm:px-8 sm:py-7"
        className="mt-12 space-y-6"
      >
        {dreams.map((dream) => (
          <DreamMeter key={dream.item.id} dream={dream} />
        ))}
      </Stagger>

      {totals.targetPaise > 0 && (
        <Reveal>
          <p className="mt-8 text-center text-xs text-ink-faint">
            <span className="font-medium text-ink-soft tabular-nums">
              {formatRupees(totals.confirmedPaise)}
            </span>{" "}
            raised of {formatRupees(totals.targetPaise)} altogether — thank you.
          </p>
        </Reveal>
      )}
    </section>
  );
}
