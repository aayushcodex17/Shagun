import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  loginAction,
  logoutAction,
  markPendingAction,
  markRejectedAction,
  markVerifiedAction,
  toggleBlessingAction,
} from "@/app/admin/actions";
import { isAdminAuthed, isAdminConfigured } from "@/lib/admin-auth";
import { coupleNames, envelopeById } from "@/lib/config";
import { isDatabaseConfigured } from "@/lib/db";
import type { Gift } from "@/lib/db/schema";
import {
  giftTotals,
  listAllBlessings,
  listAllGifts,
  type GiftTotals,
} from "@/lib/gifts";
import { formatRupees } from "@/lib/upi";
import { listDreams } from "@/lib/wishlist";

export const metadata: Metadata = {
  title: "Gift register",
  robots: { index: false, follow: false },
};

/**
 * Everything here depends on the session cookie, so the whole view sits inside
 * a Suspense boundary and streams in at request time. Under Cache Components
 * that is the default for uncached reads — no route segment config required.
 */
export default function AdminPage({ searchParams }: PageProps<"/admin">) {
  return (
    <Suspense fallback={<RegisterSkeleton />}>
      <AdminView searchParams={searchParams} />
    </Suspense>
  );
}

async function AdminView({
  searchParams,
}: {
  searchParams: PageProps<"/admin">["searchParams"];
}) {
  if (!isAdminConfigured()) {
    return (
      <Shell>
        <h1 className="font-display text-2xl font-light">Register sealed</h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">
          Set{" "}
          <code className="rounded bg-paper-sunk px-1.5 py-0.5 text-xs">
            ADMIN_PASSWORD
          </code>{" "}
          to open the gift register. Without it this page stays shut, which is
          the safe default.
        </p>
      </Shell>
    );
  }

  if (!(await isAdminAuthed())) {
    const params = await searchParams;
    return (
      <Shell>
        <h1 className="font-display text-2xl font-light">Gift register</h1>
        <p className="mt-2 text-sm text-ink-soft">For {coupleNames()} only.</p>
        <form action={loginAction} className="mt-7 space-y-4">
          <input
            type="password"
            name="password"
            required
            autoComplete="current-password"
            placeholder="Password"
            aria-label="Admin password"
            className="w-full rounded-lg border border-gold-hairline bg-paper-raised px-3 py-3 text-base outline-none focus:ring-2 focus:ring-maroon"
          />
          {params?.error && (
            <p
              role="alert"
              className="rounded-lg bg-maroon/10 px-3 py-2 text-xs text-maroon"
            >
              That password doesn&apos;t match.
            </p>
          )}
          <button
            type="submit"
            className="w-full rounded-full bg-maroon-fill px-6 py-3 text-sm font-medium text-on-maroon transition hover:brightness-110"
          >
            Open the register
          </button>
        </form>
      </Shell>
    );
  }

  if (!isDatabaseConfigured()) {
    return (
      <Shell>
        <h1 className="font-display text-2xl font-light">No database yet</h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">
          Provision Neon Postgres and run the migration, then the register will
          have something to show.
        </p>
      </Shell>
    );
  }

  let gifts: Gift[];
  let totals: GiftTotals;
  let wall: Awaited<ReturnType<typeof listAllBlessings>>;
  let dreamTitles = new Map<string, string>();
  try {
    const [giftRows, totalRows, wallRows, dreams] = await Promise.all([
      listAllGifts(),
      giftTotals(),
      listAllBlessings(),
      listDreams({ includeArchived: true }),
    ]);
    gifts = giftRows;
    totals = totalRows;
    wall = wallRows;
    dreamTitles = new Map(dreams.map((d) => [d.item.id, d.item.title]));
  } catch (error) {
    console.error("Failed to load the gift register", error);
    return (
      <Shell>
        <h1 className="font-display text-2xl font-light">Couldn&apos;t load</h1>
        <p className="mt-3 text-sm text-ink-soft">
          The database is configured but didn&apos;t answer. Check that the
          migration has been applied.
        </p>
      </Shell>
    );
  }

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-light">Gift register</h1>
          <p className="mt-1 text-sm text-ink-soft">{coupleNames()} · private</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/admin/dreams"
            className="text-xs text-ink-faint hover:text-ink"
          >
            Dream list
          </Link>
          <Link href="/" className="text-xs text-ink-faint hover:text-ink">
            View site
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              className="rounded-full border border-gold-hairline px-4 py-2 text-xs text-ink-soft transition hover:bg-paper-sunk"
            >
              Lock
            </button>
          </form>
        </div>
      </div>

      <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Verified" value={formatRupees(totals.verifiedPaise)} emphasis />
        <Stat label="Awaiting check" value={formatRupees(totals.reportedPaise)} />
        <Stat label="Gifts verified" value={String(totals.verifiedCount)} />
        <Stat label="Guests who gave" value={String(totals.guestCount)} />
      </dl>

      <p className="mt-4 rounded-lg bg-paper-sunk/70 px-4 py-3 text-xs leading-relaxed text-ink-soft">
        Nothing here is proof of payment. Each UTR is what the guest typed in —
        match it against your bank statement before marking it verified.
      </p>

      {gifts.length === 0 ? (
        <p className="mt-12 text-center text-sm text-ink-soft">
          No gifts recorded yet.
        </p>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-xl border border-gold-hairline">
          <table className="w-full min-w-[54rem] text-left text-sm">
            <thead className="bg-paper-sunk/70 text-[11px] tracking-wide text-ink-soft uppercase">
              <tr>
                <th className="px-4 py-3 font-medium">Guest</th>
                <th className="px-4 py-3 font-medium">Amount</th>
                <th className="px-4 py-3 font-medium">Lifafa</th>
                <th className="px-4 py-3 font-medium">Toward</th>
                <th className="px-4 py-3 font-medium">Reference</th>
                <th className="px-4 py-3 font-medium">UTR</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {gifts.map((gift) => (
                <tr key={gift.id} className="border-t border-gold-hairline/60">
                  <td className="px-4 py-3">
                    <p className="font-medium text-ink">{gift.guestName}</p>
                    {gift.guestPhone && (
                      <p className="text-xs text-ink-faint">{gift.guestPhone}</p>
                    )}
                    {!gift.showName && (
                      <p className="text-[10px] tracking-wide text-ink-faint uppercase">
                        anonymous publicly
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3 font-medium tabular-nums">
                    {formatRupees(gift.amountPaise)}
                  </td>
                  <td className="px-4 py-3 text-ink-soft">
                    {envelopeById(gift.envelope).name}
                  </td>
                  <td className="px-4 py-3 text-xs text-ink-soft">
                    {gift.wishlistItemId ? (
                      (dreamTitles.get(gift.wishlistItemId) ?? "—")
                    ) : (
                      <span className="text-ink-faint">wherever needed</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-ink-soft tabular-nums">
                    {gift.ref}
                  </td>
                  <td className="px-4 py-3 text-xs tabular-nums">
                    {gift.utr ?? <span className="text-ink-faint">—</span>}
                  </td>
                  <td className="px-4 py-3">
                    <StatusPill status={gift.status} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1.5">
                      {gift.status !== "verified" && (
                        <form action={markVerifiedAction}>
                          <input type="hidden" name="id" value={gift.id} />
                          <button
                            type="submit"
                            className="rounded-md bg-mehndi/15 px-2.5 py-1.5 text-xs font-medium text-mehndi transition hover:bg-mehndi/25"
                          >
                            Verify
                          </button>
                        </form>
                      )}
                      {gift.status !== "rejected" && gift.status !== "initiated" && (
                        <form action={markRejectedAction}>
                          <input type="hidden" name="id" value={gift.id} />
                          <button
                            type="submit"
                            className="rounded-md bg-maroon/10 px-2.5 py-1.5 text-xs font-medium text-maroon transition hover:bg-maroon/20"
                          >
                            Reject
                          </button>
                        </form>
                      )}
                      {(gift.status === "verified" || gift.status === "rejected") && (
                        <form action={markPendingAction}>
                          <input type="hidden" name="id" value={gift.id} />
                          <button
                            type="submit"
                            className="rounded-md px-2.5 py-1.5 text-xs text-ink-faint transition hover:bg-paper-sunk"
                          >
                            Undo
                          </button>
                        </form>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ---- Blessings left without a gift ---- */}
      <section className="mt-14">
        <h2 className="font-display text-2xl font-light">Blessings only</h2>
        <p className="mt-1 text-sm text-ink-soft">
          Guests who wrote without sending shagun. Hide anything you&apos;d
          rather not have on the public wall — it stays here either way.
        </p>

        {wall.length === 0 ? (
          <p className="mt-6 text-sm text-ink-soft">Nothing yet.</p>
        ) : (
          <ul className="mt-6 space-y-3">
            {wall.map((entry) => (
              <li
                key={entry.id}
                className={`rounded-xl border px-5 py-4 ${
                  entry.hidden
                    ? "border-gold-hairline/60 bg-paper-sunk/40 opacity-60"
                    : "border-gold-hairline bg-paper-raised/70"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm leading-relaxed text-ink italic">
                      &ldquo;{entry.message}&rdquo;
                    </p>
                    <p className="mt-2 text-xs text-ink-faint">
                      <span className="font-medium text-ink-soft">
                        {entry.guestName}
                      </span>
                      {!entry.showName && " · anonymous publicly"}
                      {entry.hidden && " · hidden from the wall"}
                    </p>
                  </div>
                  <form action={toggleBlessingAction} className="shrink-0">
                    <input type="hidden" name="id" value={entry.id} />
                    <input
                      type="hidden"
                      name="hidden"
                      value={entry.hidden ? "0" : "1"}
                    />
                    <button
                      type="submit"
                      className="rounded-md border border-gold-hairline px-3 py-1.5 text-xs text-ink-soft transition hover:bg-paper-sunk"
                    >
                      {entry.hidden ? "Show" : "Hide"}
                    </button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-20">
      <div className="rounded-xl border border-gold-hairline bg-paper-raised/80 px-6 py-8">
        {children}
      </div>
    </main>
  );
}

function RegisterSkeleton() {
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-4 py-20" aria-hidden="true">
      <div className="animate-pulse rounded-xl border border-gold-hairline bg-paper-raised/50 px-6 py-8">
        <div className="h-6 w-40 rounded bg-paper-sunk" />
        <div className="mt-4 h-4 w-52 rounded bg-paper-sunk" />
        <div className="mt-7 h-12 w-full rounded-lg bg-paper-sunk" />
        <div className="mt-4 h-12 w-full rounded-full bg-paper-sunk" />
      </div>
    </main>
  );
}

function Stat({
  label,
  value,
  emphasis,
}: {
  label: string;
  value: string;
  emphasis?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border px-4 py-4 ${
        emphasis
          ? "border-mehndi/40 bg-mehndi/10"
          : "border-gold-hairline bg-paper-raised/70"
      }`}
    >
      <dt className="text-[11px] tracking-wide text-ink-soft uppercase">
        {label}
      </dt>
      <dd className="font-display mt-1.5 text-2xl font-light tabular-nums">
        {value}
      </dd>
    </div>
  );
}

function StatusPill({ status }: { status: Gift["status"] }) {
  const styles: Record<Gift["status"], string> = {
    initiated: "bg-paper-sunk text-ink-faint",
    reported: "bg-marigold/20 text-gold",
    verified: "bg-mehndi/20 text-mehndi",
    rejected: "bg-maroon/15 text-maroon",
  };
  const labels: Record<Gift["status"], string> = {
    initiated: "opened UPI",
    reported: "awaiting check",
    verified: "verified",
    rejected: "not found",
  };
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-1 text-[10px] font-medium tracking-wide uppercase ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}
