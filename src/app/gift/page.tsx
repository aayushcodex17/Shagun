import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { GiftFlow } from "@/components/GiftFlow";
import { coupleNames, wedding } from "@/lib/config";
import { isDatabaseConfigured } from "@/lib/db";
import { isValidVpa } from "@/lib/upi";
import { listDreamOptions, type DreamChoice } from "@/lib/wishlist";

export const metadata: Metadata = {
  title: `Send shagun · ${coupleNames()}`,
};

export default function GiftPage() {
  // Better to say so plainly than to walk a guest through the whole flow and
  // have it fail at the UPI handoff.
  if (!isValidVpa(wedding.vpa)) {
    return (
      <main className="mx-auto flex max-w-md flex-1 flex-col justify-center px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-light">Almost ready</h1>
        <p className="mt-4 text-sm leading-relaxed text-ink-soft">
          This page is waiting on one thing: the couple&apos;s UPI ID. Set{" "}
          <code className="rounded bg-paper-sunk px-1.5 py-0.5 text-xs">
            UPI_VPA
          </code>{" "}
          to a valid address like{" "}
          <code className="rounded bg-paper-sunk px-1.5 py-0.5 text-xs">
            name@okaxis
          </code>
          , or edit{" "}
          <code className="rounded bg-paper-sunk px-1.5 py-0.5 text-xs">
            src/lib/config.ts
          </code>
          .
        </p>
        <Link href="/" className="mt-8 text-sm text-maroon underline">
          Back to the invitation
        </Link>
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col px-4 py-12 sm:py-16">
      <div className="mx-auto w-full max-w-xl">
        <Link
          href="/"
          className="mb-10 inline-block text-xs tracking-wide text-ink-faint transition hover:text-ink"
        >
          ← {coupleNames()}
        </Link>
        <Suspense fallback={<FlowSkeleton />}>
          <FlowWithDreams />
        </Suspense>
      </div>
    </main>
  );
}

async function FlowWithDreams() {
  // The dream list is a nicety, not a dependency. If it can't be read the
  // guest should still be able to send their shagun.
  let dreams: DreamChoice[] = [];
  if (isDatabaseConfigured()) {
    try {
      dreams = await listDreamOptions();
    } catch (error) {
      console.error("Couldn't load the dream list for the gift flow", error);
    }
  }

  return <GiftFlow dreams={dreams} />;
}

function FlowSkeleton() {
  return (
    <div className="animate-pulse" aria-hidden="true">
      <div className="mx-auto mb-10 h-6 w-64 rounded bg-paper-sunk" />
      <div className="mx-auto h-9 w-52 rounded bg-paper-sunk" />
      <div className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-3">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="aspect-[7/5] rounded-xl bg-paper-sunk" />
        ))}
      </div>
    </div>
  );
}
