import Link from "next/link";
import { Envelope } from "@/components/Envelope";
import { Petals } from "@/components/Petals";
import { coupleNames, envelopes, wedding, weddingDateLong } from "@/lib/config";

export default function HomePage() {
  const dateParts = weddingDateLong().split(" ");

  return (
    <main className="relative flex flex-1 flex-col">
      <Petals />

      <div className="relative mx-auto w-full max-w-3xl px-4 py-14 sm:py-20">
        {/* ---- Invitation card ---- */}
        <section className="rounded-2xl border border-gold-hairline bg-paper-raised/80 px-6 py-12 text-center shadow-sm backdrop-blur-sm sm:px-12 sm:py-16">
          <p className="font-deva text-sm text-maroon">शुभ विवाह</p>

          <div className="mx-auto mt-5 mb-7 h-px w-24 border-t gold-rule" />

          <p className="text-[11px] tracking-[0.3em] text-ink-faint uppercase">
            With the blessings of our families
          </p>

          <h1 className="font-display mt-5 text-5xl leading-[1.05] font-light text-ink sm:text-7xl">
            {wedding.groom}
            <span className="mx-3 align-middle text-3xl text-marigold italic sm:text-4xl">
              &amp;
            </span>
            {wedding.bride}
          </h1>

          <div className="mx-auto mt-8 flex max-w-xs items-center justify-center gap-4 text-ink-soft">
            <span className="h-px flex-1 bg-gold-hairline" />
            <span className="font-display text-lg whitespace-nowrap">
              {dateParts[0]} {dateParts[1]}
            </span>
            <span className="h-px flex-1 bg-gold-hairline" />
          </div>
          <p className="mt-1 text-sm text-ink-faint">
            {dateParts[2]} · {wedding.venue}
          </p>

          <p className="font-display mx-auto mt-8 max-w-md text-xl leading-relaxed text-ink-soft italic">
            {wedding.invitation}
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/gift"
              className="w-full rounded-full bg-maroon px-8 py-3.5 text-sm font-medium tracking-wide text-white shadow-md transition hover:brightness-110 focus-visible:ring-2 focus-visible:ring-maroon focus-visible:ring-offset-2 focus-visible:ring-offset-paper focus-visible:outline-none sm:w-auto"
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

          <p className="mt-6 font-deva text-xs text-ink-faint">
            {wedding.hashtag}
          </p>
        </section>

        {/* ---- Envelope preview ---- */}
        <section className="mt-16">
          <h2 className="font-display text-center text-2xl font-light text-ink">
            Choose a lifafa
          </h2>
          <p className="mx-auto mt-2 max-w-md text-center text-sm leading-relaxed text-ink-soft">
            Five envelopes, each carrying a motif that turns up somewhere in an
            Indian wedding. Pick whichever one suits your blessing.
          </p>

          <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
            {envelopes.map((design) => (
              <li key={design.id}>
                <Envelope design={design} size="sm" />
                <p className="mt-2 text-center text-xs font-medium text-ink">
                  {design.name}
                </p>
              </li>
            ))}
          </ul>
        </section>

        {/* ---- How it works ---- */}
        <section className="mt-16 rounded-2xl border border-gold-hairline bg-paper-sunk/60 px-6 py-8 sm:px-10">
          <h2 className="font-display text-xl font-light text-ink">
            How the shagun reaches us
          </h2>
          <ol className="mt-5 space-y-4 text-sm leading-relaxed text-ink-soft">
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

        <footer className="mt-14 text-center text-xs text-ink-faint">
          <p>
            Made with love for {coupleNames()} · {weddingDateLong()}
          </p>
        </footer>
      </div>
    </main>
  );
}
