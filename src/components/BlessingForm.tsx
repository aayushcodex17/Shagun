"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function BlessingForm() {
  const router = useRouter();
  const [guestName, setGuestName] = useState("");
  const [message, setMessage] = useState("");
  const [showName, setShowName] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/blessings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guestName, message, showName }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Something went wrong.");
        return;
      }
      setSent(true);
      setGuestName("");
      setMessage("");
      router.refresh();
    } catch {
      setError("We couldn't reach the server. Check your connection.");
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="rounded-xl border border-gold-hairline bg-paper-sunk/60 px-6 py-8 text-center">
        <p className="font-deva text-sm text-maroon">धन्यवाद</p>
        <p className="mt-2 text-sm text-ink-soft">
          Your blessing is on the wall.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="mt-4 text-xs text-maroon underline underline-offset-4"
        >
          Write another
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-xl border border-gold-hairline bg-paper-raised/80 px-5 py-6 sm:px-7"
    >
      <h2 className="font-display text-xl font-light">Add your blessing</h2>
      <p className="mt-1 text-xs text-ink-soft">
        No gift needed — a line of good wishes is shagun enough.
      </p>

      <div className="mt-5 space-y-4">
        <input
          value={guestName}
          onChange={(event) => setGuestName(event.target.value)}
          maxLength={60}
          required
          autoComplete="name"
          placeholder="Your name"
          aria-label="Your name"
          className="w-full rounded-lg border border-gold-hairline bg-paper px-3 py-3 text-base outline-none focus:ring-2 focus:ring-maroon"
        />
        <textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          maxLength={500}
          required
          rows={3}
          placeholder="Khush raho — may the two of you always be this happy."
          aria-label="Your blessing"
          className="w-full resize-y rounded-lg border border-gold-hairline bg-paper px-3 py-3 text-base leading-relaxed outline-none focus:ring-2 focus:ring-maroon"
        />
        <label className="flex cursor-pointer items-center gap-2.5">
          <input
            type="checkbox"
            checked={showName}
            onChange={(event) => setShowName(event.target.checked)}
            className="h-4 w-4 accent-maroon"
          />
          <span className="text-xs text-ink-soft">Show my name</span>
        </label>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-maroon/10 px-3 py-2 text-xs text-maroon">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={busy || guestName.trim().length < 2 || message.trim().length < 2}
        className="mt-5 w-full rounded-full bg-maroon-fill px-6 py-3 text-sm font-medium text-on-maroon transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {busy ? "Sending…" : "Send blessing"}
      </button>
    </form>
  );
}
