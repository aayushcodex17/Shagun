"use client";

import { useActionState } from "react";
import type { DreamFormState } from "@/app/admin/dreams/actions";
import type { WishlistItem } from "@/lib/db/schema";

type DreamAction = (
  state: DreamFormState,
  formData: FormData,
) => Promise<DreamFormState>;

interface DreamFormProps {
  action: DreamAction;
  /** Present when editing; absent when adding. */
  dream?: WishlistItem;
  submitLabel: string;
}

export function DreamForm({ action, dream, submitLabel }: DreamFormProps) {
  const [state, formAction, pending] = useActionState<DreamFormState, FormData>(
    action,
    {},
  );

  return (
    <form action={formAction} className="space-y-4">
      {dream && <input type="hidden" name="id" value={dream.id} />}

      <div>
        <label
          htmlFor={`title-${dream?.id ?? "new"}`}
          className="block text-xs font-medium tracking-wide text-ink-soft uppercase"
        >
          What are you saving for?
        </label>
        <input
          id={`title-${dream?.id ?? "new"}`}
          name="title"
          defaultValue={dream?.title}
          required
          maxLength={80}
          placeholder="A fortnight in Japan"
          className="mt-2 w-full rounded-lg border border-gold-hairline bg-paper px-3 py-2.5 text-base outline-none focus:ring-2 focus:ring-maroon"
        />
      </div>

      <div>
        <label
          htmlFor={`description-${dream?.id ?? "new"}`}
          className="block text-xs font-medium tracking-wide text-ink-soft uppercase"
        >
          A line about it{" "}
          <span className="font-normal normal-case opacity-70">— optional</span>
        </label>
        <textarea
          id={`description-${dream?.id ?? "new"}`}
          name="description"
          defaultValue={dream?.description ?? ""}
          maxLength={300}
          rows={2}
          placeholder="Cherry blossom season, and every ramen shop we can find."
          className="mt-2 w-full resize-y rounded-lg border border-gold-hairline bg-paper px-3 py-2.5 text-base leading-relaxed outline-none focus:ring-2 focus:ring-maroon"
        />
      </div>

      <div>
        <label
          htmlFor={`target-${dream?.id ?? "new"}`}
          className="block text-xs font-medium tracking-wide text-ink-soft uppercase"
        >
          What it costs
        </label>
        <div className="mt-2 flex items-center gap-2 rounded-lg border border-gold-hairline bg-paper px-3 focus-within:ring-2 focus-within:ring-maroon">
          <span className="font-display text-lg text-ink-faint">₹</span>
          <input
            id={`target-${dream?.id ?? "new"}`}
            name="target"
            type="number"
            inputMode="numeric"
            step={1}
            required
            defaultValue={dream ? dream.targetPaise / 100 : ""}
            placeholder="250000"
            className="w-full bg-transparent py-2.5 text-base tabular-nums outline-none"
          />
        </div>
      </div>

      {state.error && (
        <p
          role="alert"
          className="rounded-lg bg-maroon/10 px-3 py-2 text-xs text-maroon"
        >
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-maroon-fill px-6 py-2.5 text-sm font-medium text-on-maroon transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {pending ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
