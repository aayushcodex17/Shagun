import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BlessingForm } from "@/components/BlessingForm";
import { coupleNames } from "@/lib/config";
import { isDatabaseConfigured } from "@/lib/db";
import { listWall, type WallEntry } from "@/lib/gifts";

export const metadata: Metadata = {
  title: `Blessings · ${coupleNames()}`,
};

/**
 * Cache Components: the invitation chrome and the form are prerendered as the
 * static shell, and the wall itself streams in at request time inside the
 * Suspense boundary below. No `force-dynamic` needed — uncached reads are
 * dynamic by default.
 */
export default function BlessingsPage() {
  return (
    <main className="flex flex-1 flex-col px-4 py-12 sm:py-16">
      <div className="mx-auto w-full max-w-2xl">
        <Link
          href="/"
          className="mb-10 inline-block text-xs tracking-wide text-ink-faint transition hover:text-ink"
        >
          ← {coupleNames()}
        </Link>

        <header className="text-center">
          <p className="font-deva text-sm text-maroon">आशीर्वाद</p>
          <h1 className="font-display mt-3 text-4xl font-light">Blessings</h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-soft">
            Everything written to {coupleNames()}. Amounts are never shown here
            — only the couple sees those.
          </p>
          <div className="mx-auto mt-7 h-px w-20 border-t gold-rule" />
        </header>

        <Suspense fallback={<WallSkeleton />}>
          <Wall />
        </Suspense>

        <div className="mt-14">
          <BlessingForm />
        </div>

        <p className="mt-10 text-center text-sm text-ink-soft">
          Would you like to send shagun too?{" "}
          <Link href="/gift" className="text-maroon underline underline-offset-4">
            Pick a lifafa
          </Link>
          .
        </p>
      </div>
    </main>
  );
}

async function Wall() {
  if (!isDatabaseConfigured()) {
    return <WallNotice>The blessings wall isn&apos;t connected to its database yet, so there is nothing to show. Provision Neon Postgres and run the migration, and this fills itself in.</WallNotice>;
  }

  let entries: WallEntry[];
  try {
    entries = await listWall();
  } catch (error) {
    console.error("Failed to load the blessings wall", error);
    return <WallNotice>We couldn&apos;t load the blessings just now. Please try again in a moment.</WallNotice>;
  }

  if (entries.length === 0) {
    return (
      <p className="mt-12 text-center text-sm text-ink-soft">
        No blessings yet — be the first.
      </p>
    );
  }

  return (
    <ul className="mt-12 space-y-4">
      {entries.map((entry) => (
        <li
          key={entry.id}
          className="rounded-xl border border-gold-hairline bg-paper-raised/70 px-5 py-5"
        >
          <p className="font-display text-lg leading-relaxed text-ink italic">
            &ldquo;{entry.message}&rdquo;
          </p>
          <footer className="mt-3 flex flex-wrap items-center gap-2 text-xs text-ink-faint">
            <span className="font-medium text-ink-soft">{entry.name}</span>
            {entry.withGift && (
              <>
                <span aria-hidden="true">·</span>
                <span
                  className="rounded-full bg-marigold/20 px-2 py-0.5 text-[10px] tracking-wide text-gold-ink uppercase"
                  title="Sent shagun as well"
                >
                  with shagun
                </span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <time dateTime={entry.createdAt.toISOString()}>
              {entry.createdAt.toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
              })}
            </time>
          </footer>
        </li>
      ))}
    </ul>
  );
}

function WallNotice({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-12 rounded-xl border border-gold-hairline bg-paper-sunk/60 px-6 py-8 text-center text-sm leading-relaxed text-ink-soft">
      {children}
    </p>
  );
}

function WallSkeleton() {
  return (
    <ul className="mt-12 space-y-4" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <li
          key={i}
          className="animate-pulse rounded-xl border border-gold-hairline bg-paper-raised/40 px-5 py-5"
        >
          <div className="h-4 w-11/12 rounded bg-paper-sunk" />
          <div className="mt-2.5 h-4 w-2/3 rounded bg-paper-sunk" />
          <div className="mt-4 h-3 w-24 rounded bg-paper-sunk" />
        </li>
      ))}
    </ul>
  );
}
