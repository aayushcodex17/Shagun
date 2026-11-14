import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  archiveDreamAction,
  createDreamAction,
  moveDreamAction,
  updateDreamAction,
} from "@/app/admin/dreams/actions";
import { AdminLogin } from "@/components/AdminLogin";
import { DreamForm } from "@/components/DreamForm";
import { DreamMeter } from "@/components/DreamMeter";
import { isAdminAuthed, isAdminConfigured } from "@/lib/admin-auth";
import { coupleNames } from "@/lib/config";
import { isDatabaseConfigured } from "@/lib/db";
import { formatRupees } from "@/lib/upi";
import { listDreams, sumDreams, type DreamProgress } from "@/lib/wishlist";

export const metadata: Metadata = {
  title: "Dream list",
  robots: { index: false, follow: false },
};

export default function DreamsPage({ searchParams }: PageProps<"/admin/dreams">) {
  return (
    <Suspense fallback={<Shell>Opening the dream list…</Shell>}>
      <DreamsView searchParams={searchParams} />
    </Suspense>
  );
}

async function DreamsView({
  searchParams,
}: {
  searchParams: PageProps<"/admin/dreams">["searchParams"];
}) {
  if (!isAdminConfigured()) {
    return (
      <Shell>
        This page is sealed until{" "}
        <code className="rounded bg-paper-sunk px-1.5 py-0.5 text-xs">
          ADMIN_PASSWORD
        </code>{" "}
        is set.
      </Shell>
    );
  }

  // Signing in here returns here, rather than dumping the couple on the
  // register and making them navigate back.
  if (!(await isAdminAuthed())) {
    const params = await searchParams;
    return (
      <Shell>
        <AdminLogin
          next="/admin/dreams"
          heading="Your dream list"
          blurb={`For ${coupleNames()} — the page where you choose what your guests can give toward.`}
          error={Boolean(params?.error)}
        />
      </Shell>
    );
  }

  if (!isDatabaseConfigured()) {
    return <Shell>Provision Neon Postgres and run the migration first.</Shell>;
  }

  let dreams: DreamProgress[];
  try {
    dreams = await listDreams({ includeArchived: true });
  } catch (error) {
    console.error("Failed to load dreams", error);
    return (
      <Shell>
        The database is configured but didn&apos;t answer. Check the migration
        has been applied.
      </Shell>
    );
  }

  const live = dreams.filter((d) => !d.item.archived);
  const archived = dreams.filter((d) => d.item.archived);
  const totals = sumDreams(live);

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-light">Your dream list</h1>
          <p className="mt-1 text-sm text-ink-soft">
            What your guests can put their shagun toward.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <Link href="/admin" className="text-ink-faint hover:text-ink">
            Gift register
          </Link>
          <Link href="/" className="text-ink-faint hover:text-ink">
            View site
          </Link>
        </div>
      </div>

      {live.length > 0 && (
        <div className="mt-7 rounded-xl border border-gold-hairline bg-paper-sunk/60 px-5 py-4">
          <p className="text-sm text-ink-soft">
            <span className="font-display text-2xl text-ink tabular-nums">
              {formatRupees(totals.confirmedPaise)}
            </span>{" "}
            confirmed of {formatRupees(totals.targetPaise)} across{" "}
            {live.length} {live.length === 1 ? "dream" : "dreams"} —{" "}
            <span className="font-medium text-ink">{totals.percent}%</span>.
          </p>
          {totals.promisedPaise > 0 && (
            <p className="mt-1 text-xs text-ink-faint">
              A further {formatRupees(totals.promisedPaise)} has been reported
              but not yet matched to your statement.
            </p>
          )}
        </div>
      )}

      {/* ---- Existing dreams ---- */}
      {live.length === 0 ? (
        <p className="mt-10 rounded-xl border border-dashed border-gold-hairline px-6 py-8 text-center text-sm text-ink-soft">
          No dreams yet. Add the first one below and it appears on your
          invitation straight away.
        </p>
      ) : (
        <ul className="mt-8 space-y-4">
          {live.map((dream, index) => (
            <li
              key={dream.item.id}
              className="rounded-xl border border-gold-hairline bg-paper-raised/70 px-5 py-5"
            >
              <DreamMeter dream={dream} detailed />

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-gold-hairline/60 pt-3">
                <form action={moveDreamAction}>
                  <input type="hidden" name="id" value={dream.item.id} />
                  <input type="hidden" name="direction" value="up" />
                  <button
                    type="submit"
                    disabled={index === 0}
                    aria-label={`Move ${dream.item.title} up`}
                    className="rounded-md px-2.5 py-1.5 text-xs text-ink-soft transition hover:bg-paper-sunk disabled:opacity-30"
                  >
                    ↑
                  </button>
                </form>
                <form action={moveDreamAction}>
                  <input type="hidden" name="id" value={dream.item.id} />
                  <input type="hidden" name="direction" value="down" />
                  <button
                    type="submit"
                    disabled={index === live.length - 1}
                    aria-label={`Move ${dream.item.title} down`}
                    className="rounded-md px-2.5 py-1.5 text-xs text-ink-soft transition hover:bg-paper-sunk disabled:opacity-30"
                  >
                    ↓
                  </button>
                </form>

                <details className="group">
                  <summary className="cursor-pointer list-none rounded-md px-2.5 py-1.5 text-xs text-ink-soft transition hover:bg-paper-sunk">
                    Edit
                  </summary>
                  <div className="mt-4 rounded-lg bg-paper-sunk/60 p-4">
                    <DreamForm
                      action={updateDreamAction}
                      dream={dream.item}
                      submitLabel="Save changes"
                    />
                  </div>
                </details>

                <form action={archiveDreamAction} className="ml-auto">
                  <input type="hidden" name="id" value={dream.item.id} />
                  <input type="hidden" name="archived" value="1" />
                  <button
                    type="submit"
                    className="rounded-md px-2.5 py-1.5 text-xs text-ink-faint transition hover:bg-maroon/10 hover:text-maroon"
                  >
                    Archive
                  </button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* ---- Add ---- */}
      <section className="mt-10 rounded-xl border border-gold-hairline bg-paper-raised/80 px-5 py-6 sm:px-7">
        <h2 className="font-display text-xl font-light">Add a dream</h2>
        <p className="mt-1 mb-5 text-xs text-ink-soft">
          Anything with a price: a trip, a table, a deposit on a flat.
        </p>
        <DreamForm action={createDreamAction} submitLabel="Add to the list" />
      </section>

      {/* ---- Archived ---- */}
      {archived.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xs font-medium tracking-wide text-ink-faint uppercase">
            Archived
          </h2>
          <ul className="mt-3 space-y-2">
            {archived.map((dream) => (
              <li
                key={dream.item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gold-hairline/60 bg-paper-sunk/40 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm text-ink-soft">
                    {dream.item.title}
                  </p>
                  <p className="text-xs text-ink-faint tabular-nums">
                    {formatRupees(dream.confirmedPaise)} raised of{" "}
                    {formatRupees(dream.item.targetPaise)} — gifts keep their
                    link
                  </p>
                </div>
                <form action={archiveDreamAction}>
                  <input type="hidden" name="id" value={dream.item.id} />
                  <input type="hidden" name="archived" value="0" />
                  <button
                    type="submit"
                    className="rounded-md border border-gold-hairline px-3 py-1.5 text-xs text-ink-soft transition hover:bg-paper-sunk"
                  >
                    Restore
                  </button>
                </form>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-20">
      <div className="rounded-xl border border-gold-hairline bg-paper-raised/80 px-6 py-8 text-sm leading-relaxed text-ink-soft">
        {children}
      </div>
    </main>
  );
}
