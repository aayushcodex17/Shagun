"use client";

import Link from "next/link";
import { useState } from "react";
import { Envelope } from "@/components/Envelope";
import { EnvelopeTilt } from "@/components/EnvelopeTilt";
import {
  type EnvelopeDesign,
  MAX_AMOUNT,
  MIN_AMOUNT,
  coupleNames,
  envelopes,
  presetAmounts,
} from "@/lib/config";
import { formatRupees } from "@/lib/upi";
import type { DreamChoice } from "@/lib/wishlist";

type Step = "envelope" | "amount" | "details" | "pay" | "done";

const STEP_LABELS: Record<Exclude<Step, "done">, string> = {
  envelope: "Envelope",
  amount: "Amount",
  details: "Your note",
  pay: "Send",
};

interface Handoff {
  ref: string;
  upiLink: string;
  qrDataUrl: string;
}

export function GiftFlow({ dreams }: { dreams: DreamChoice[] }) {
  const [step, setStep] = useState<Step>("envelope");
  const [design, setDesign] = useState<EnvelopeDesign>(envelopes[0]);
  const [amountPaise, setAmountPaise] = useState<number | null>(null);
  const [customRupees, setCustomRupees] = useState("");
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [blessing, setBlessing] = useState("");
  const [showName, setShowName] = useState(true);
  const [handoff, setHandoff] = useState<Handoff | null>(null);
  const [utr, setUtr] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showQr, setShowQr] = useState(false);
  // null means "wherever it's needed most".
  const [dreamId, setDreamId] = useState<string | null>(null);

  const chosenDream = dreams.find((dream) => dream.id === dreamId) ?? null;
  // What share of the whole dream this gift covers. Rounds up to 1% so a
  // small gift never reads as contributing nothing.
  const dreamShare =
    chosenDream && amountPaise
      ? Math.max(1, Math.round((amountPaise / chosenDream.targetPaise) * 100))
      : null;

  const customValue = Number(customRupees);
  const customIsRound =
    customRupees !== "" &&
    Number.isInteger(customValue) &&
    customValue >= MIN_AMOUNT &&
    customValue % 10 === 0;

  function chooseCustom(rupees: string) {
    setCustomRupees(rupees);
    const value = Number(rupees);
    if (Number.isInteger(value) && value >= MIN_AMOUNT && value <= MAX_AMOUNT) {
      setAmountPaise(value * 100);
    } else {
      setAmountPaise(null);
    }
  }

  async function submitGift() {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/gifts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          envelope: design.id,
          amountPaise,
          guestName,
          guestPhone,
          blessing,
          showName,
          wishlistItemId: dreamId,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Something went wrong.");
        return;
      }
      setHandoff(data as Handoff);
      setStep("pay");
    } catch {
      setError("We couldn't reach the server. Check your connection.");
    } finally {
      setBusy(false);
    }
  }

  async function submitUtr() {
    if (!handoff) return;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/gifts/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ref: handoff.ref, utr }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Something went wrong.");
        return;
      }
      setStep("done");
    } catch {
      setError("We couldn't reach the server. Check your connection.");
    } finally {
      setBusy(false);
    }
  }

  // ---- Confirmation -------------------------------------------------------
  if (step === "done") {
    return (
      <div className="mx-auto max-w-md text-center">
        <div className="seal-press mx-auto mb-7 w-48">
          <Envelope
            design={design}
            amountPaise={amountPaise}
            toLine={showName ? guestName : "a well-wisher"}
            open
          />
        </div>
        <p className="font-deva text-sm text-maroon">धन्यवाद</p>
        <h1 className="font-display mt-3 text-4xl font-light">Thank you</h1>
        <p className="mt-4 text-sm leading-relaxed text-ink-soft">
          Your shagun is noted against{" "}
          <span className="font-medium text-ink">{handoff?.ref}</span>.{" "}
          {coupleNames()} will confirm it once it shows on their statement — and
          your blessing is on the wall.
        </p>
        {chosenDream && (
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">
            It goes toward{" "}
            <span className="font-medium text-ink">{chosenDream.title}</span>.
          </p>
        )}
        <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/blessings"
            className="rounded-full bg-maroon-fill px-7 py-3 text-sm font-medium text-on-maroon transition hover:brightness-110"
          >
            See the blessings
          </Link>
          <Link
            href="/"
            className="rounded-full border border-gold-hairline px-7 py-3 text-sm font-medium text-ink-soft transition hover:bg-paper-sunk"
          >
            Back to the invitation
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      {/* ---- Progress ---- */}
      <ol className="mb-10 flex items-center justify-center gap-2 text-[11px] tracking-wide">
        {(Object.keys(STEP_LABELS) as Array<keyof typeof STEP_LABELS>).map(
          (key, index) => {
            const order: Step[] = ["envelope", "amount", "details", "pay"];
            const current = order.indexOf(step);
            const state =
              index < current ? "done" : index === current ? "now" : "todo";
            return (
              <li key={key} className="flex items-center gap-2">
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full border text-[11px] tabular-nums transition ${
                    state === "now"
                      ? "border-maroon bg-maroon-fill text-on-maroon"
                      : state === "done"
                        ? "border-gold bg-paper-sunk text-gold-ink"
                        : "border-gold-hairline text-ink-faint"
                  }`}
                >
                  {state === "done" ? "✓" : index + 1}
                </span>
                <span
                  className={
                    state === "now"
                      ? "font-medium text-ink"
                      : "hidden text-ink-faint sm:inline"
                  }
                >
                  {STEP_LABELS[key]}
                </span>
                {index < 3 && (
                  <span className="hidden h-px w-5 bg-gold-hairline sm:block" />
                )}
              </li>
            );
          },
        )}
      </ol>

      {/* ---- Step 1: envelope ---- */}
      {step === "envelope" && (
        <section>
          <h1 className="font-display text-center text-3xl font-light">
            Pick your lifafa
          </h1>
          <p className="mt-2 text-center text-sm text-ink-soft">
            The envelope is yours to choose. The blessing inside is what counts.
          </p>

          <ul className="mt-20 grid grid-cols-2 gap-4 gap-y-9 sm:grid-cols-3 sm:gap-y-12">
            {envelopes.map((option) => {
              const selected = option.id === design.id;
              return (
                <li key={option.id}>
                  <button
                    type="button"
                    onClick={() => setDesign(option)}
                    aria-pressed={selected}
                    className={`group relative w-full rounded-xl p-1.5 text-left transition hover:z-20 focus-visible:ring-2 focus-visible:ring-maroon focus-visible:outline-none ${
                      selected
                        ? "bg-maroon/10 ring-2 ring-maroon"
                        : "ring-1 ring-transparent hover:bg-paper-sunk"
                    }`}
                  >
                    <EnvelopeTilt>
                      <Envelope design={option} />
                    </EnvelopeTilt>
                    <p className="mt-2 text-xs font-medium text-ink">
                      {option.name}
                    </p>
                    <p className="font-deva text-[11px] text-ink-faint">
                      {option.script}
                    </p>
                  </button>
                </li>
              );
            })}
          </ul>

          <p className="mt-6 rounded-lg bg-paper-sunk/70 px-4 py-3 text-center text-xs leading-relaxed text-ink-soft">
            {design.note}
          </p>

          <StepNav onNext={() => setStep("amount")} nextLabel="Choose amount" />
        </section>
      )}

      {/* ---- Step 2: amount ---- */}
      {step === "amount" && (
        <section>
          <h1 className="font-display text-center text-3xl font-light">
            How much shagun?
          </h1>
          <p className="mt-2 text-center text-sm text-ink-soft">
            Amounts traditionally end in one — the extra rupee is the part that
            can&apos;t be spent.
          </p>

          {dreams.length > 0 && (
            <fieldset className="mt-8">
              <legend className="text-xs font-medium tracking-wide text-ink-soft uppercase">
                Put it toward
              </legend>

              <div className="mt-3 space-y-2">
                {dreams.map((dream) => {
                  const selected = dreamId === dream.id;
                  return (
                    <label
                      key={dream.id}
                      className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 transition ${
                        selected
                          ? "border-maroon bg-maroon/5"
                          : "border-gold-hairline bg-paper-raised hover:bg-paper-sunk"
                      }`}
                    >
                      <input
                        type="radio"
                        name="dream"
                        className="sr-only"
                        checked={selected}
                        onChange={() => setDreamId(dream.id)}
                      />
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 h-3.5 w-3.5 shrink-0 rounded-full border transition ${
                          selected
                            ? "border-[5px] border-maroon"
                            : "border border-gold-hairline"
                        }`}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                          <span className="text-sm font-medium text-ink">
                            {dream.title}
                          </span>
                          <span className="text-[11px] text-ink-faint tabular-nums">
                            {dream.funded ? "fully funded" : `${dream.percent}% there`}
                          </span>
                        </span>
                        <span className="mt-1.5 block h-1.5 w-full overflow-hidden rounded-full bg-paper-sunk">
                          <span
                            className="block h-full rounded-full bg-mehndi"
                            style={{ width: `${dream.percent}%` }}
                          />
                        </span>
                      </span>
                    </label>
                  );
                })}

                <label
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 transition ${
                    dreamId === null
                      ? "border-maroon bg-maroon/5"
                      : "border-gold-hairline bg-paper-raised hover:bg-paper-sunk"
                  }`}
                >
                  <input
                    type="radio"
                    name="dream"
                    className="sr-only"
                    checked={dreamId === null}
                    onChange={() => setDreamId(null)}
                  />
                  <span
                    aria-hidden="true"
                    className={`h-3.5 w-3.5 shrink-0 rounded-full transition ${
                      dreamId === null
                        ? "border-[5px] border-maroon"
                        : "border border-gold-hairline"
                    }`}
                  />
                  <span className="text-sm text-ink">
                    Wherever it&apos;s needed most
                  </span>
                </label>
              </div>
            </fieldset>
          )}

          <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {presetAmounts.map((rupees) => {
              const paise = rupees * 100;
              const selected = amountPaise === paise && customRupees === "";
              return (
                <li key={rupees}>
                  <button
                    type="button"
                    onClick={() => {
                      setAmountPaise(paise);
                      setCustomRupees("");
                    }}
                    aria-pressed={selected}
                    className={`w-full rounded-lg border py-3 text-sm font-medium tabular-nums transition focus-visible:ring-2 focus-visible:ring-maroon focus-visible:outline-none ${
                      selected
                        ? "border-maroon bg-maroon-fill text-on-maroon"
                        : "border-gold-hairline bg-paper-raised text-ink hover:bg-paper-sunk"
                    }`}
                  >
                    {formatRupees(paise)}
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="mt-6">
            <label
              htmlFor="custom-amount"
              className="block text-xs font-medium tracking-wide text-ink-soft uppercase"
            >
              Or your own amount
            </label>
            <div className="mt-2 flex items-center gap-2 rounded-lg border border-gold-hairline bg-paper-raised px-3 focus-within:ring-2 focus-within:ring-maroon">
              <span className="font-display text-lg text-ink-faint">₹</span>
              <input
                id="custom-amount"
                type="number"
                inputMode="numeric"
                min={MIN_AMOUNT}
                max={MAX_AMOUNT}
                step={1}
                value={customRupees}
                onChange={(event) => chooseCustom(event.target.value)}
                placeholder="Enter an amount"
                className="w-full bg-transparent py-3 text-base tabular-nums outline-none"
              />
            </div>

            {customIsRound && (
              <button
                type="button"
                onClick={() => chooseCustom(String(customValue + 1))}
                className="mt-2 w-full rounded-lg bg-marigold/15 px-3 py-2 text-left text-xs text-ink-soft transition hover:bg-marigold/25"
              >
                <span className="font-medium text-ink">
                  Make it {formatRupees((customValue + 1) * 100)}?
                </span>{" "}
                A round number is for paying bills, not for shagun.
              </button>
            )}
          </div>

          <div className="mt-8 flex flex-col items-center">
            <div className="w-56">
              <Envelope design={design} amountPaise={amountPaise} />
            </div>
            {chosenDream && dreamShare !== null && (
              <p className="mt-4 max-w-xs text-center text-xs leading-relaxed text-ink-soft">
                That covers{" "}
                <span className="font-medium text-ink tabular-nums">
                  {dreamShare}%
                </span>{" "}
                of {chosenDream.title}.
              </p>
            )}
          </div>

          <StepNav
            onBack={() => setStep("envelope")}
            onNext={() => setStep("details")}
            nextDisabled={amountPaise == null}
            nextLabel="Add your note"
          />
        </section>
      )}

      {/* ---- Step 3: details ---- */}
      {step === "details" && (
        <section>
          <h1 className="font-display text-center text-3xl font-light">
            Write them a line
          </h1>
          <p className="mt-2 text-center text-sm text-ink-soft">
            This appears on the blessings wall. Your amount never does.
          </p>

          <div className="mt-8 space-y-5">
            <Field label="Your name" htmlFor="guest-name">
              <input
                id="guest-name"
                value={guestName}
                onChange={(event) => setGuestName(event.target.value)}
                maxLength={60}
                autoComplete="name"
                placeholder="Ananya Sharma"
                className="w-full rounded-lg border border-gold-hairline bg-paper-raised px-3 py-3 text-base outline-none focus:ring-2 focus:ring-maroon"
              />
            </Field>

            <Field
              label="Phone"
              htmlFor="guest-phone"
              hint="Optional — so they can thank you properly."
            >
              <input
                id="guest-phone"
                value={guestPhone}
                onChange={(event) => setGuestPhone(event.target.value)}
                inputMode="tel"
                autoComplete="tel"
                placeholder="+91 98765 43210"
                className="w-full rounded-lg border border-gold-hairline bg-paper-raised px-3 py-3 text-base outline-none focus:ring-2 focus:ring-maroon"
              />
            </Field>

            <Field
              label="Your blessing"
              htmlFor="blessing"
              hint={`${blessing.length}/500`}
            >
              <textarea
                id="blessing"
                value={blessing}
                onChange={(event) => setBlessing(event.target.value)}
                maxLength={500}
                rows={4}
                placeholder="Khush raho. May your home always be this full of laughter."
                className="w-full resize-y rounded-lg border border-gold-hairline bg-paper-raised px-3 py-3 text-base leading-relaxed outline-none focus:ring-2 focus:ring-maroon"
              />
            </Field>

            <label className="flex cursor-pointer items-start gap-3 rounded-lg bg-paper-sunk/60 px-4 py-3">
              <input
                type="checkbox"
                checked={showName}
                onChange={(event) => setShowName(event.target.checked)}
                className="mt-0.5 h-4 w-4 accent-maroon"
              />
              <span className="text-xs leading-relaxed text-ink-soft">
                Show my name on the blessings wall. Untick to appear as{" "}
                <span className="italic">a well-wisher</span> — the couple will
                still know it was you.
              </span>
            </label>
          </div>

          {error && <ErrorNote>{error}</ErrorNote>}

          <StepNav
            onBack={() => setStep("amount")}
            onNext={submitGift}
            nextDisabled={guestName.trim().length < 2 || busy}
            nextLabel={busy ? "One moment…" : "Continue to UPI"}
          />
        </section>
      )}

      {/* ---- Step 4: UPI handoff ---- */}
      {step === "pay" && handoff && (
        <section>
          <h1 className="font-display text-center text-3xl font-light">
            Send {formatRupees(amountPaise ?? 0)}
          </h1>
          <p className="mx-auto mt-2 max-w-sm text-center text-sm leading-relaxed text-ink-soft">
            This opens your own UPI app with everything filled in. The money
            goes directly to {coupleNames()}.
          </p>

          <a
            href={handoff.upiLink}
            className="mt-8 block w-full rounded-full bg-maroon-fill px-8 py-4 text-center text-sm font-medium tracking-wide text-on-maroon shadow-md transition hover:brightness-110"
          >
            Open my UPI app
          </a>

          <button
            type="button"
            onClick={() => setShowQr((value) => !value)}
            className="mt-3 w-full text-center text-xs text-ink-soft underline decoration-gold-hairline underline-offset-4 transition hover:text-ink"
          >
            {showQr ? "Hide the QR code" : "On a laptop? Scan a QR instead"}
          </button>

          {showQr && (
            <figure className="mt-5 flex flex-col items-center rounded-xl border border-gold-hairline bg-paper-raised p-5">
              {/* eslint-disable-next-line @next/next/no-img-element -- a generated data URL, not an optimisable asset */}
              <img
                src={handoff.qrDataUrl}
                alt={`UPI QR code to send ${formatRupees(amountPaise ?? 0)} to ${coupleNames()}`}
                width={320}
                height={320}
                className="h-auto w-full max-w-[260px]"
              />
              <figcaption className="mt-3 text-center text-xs text-ink-faint">
                Scan with GPay, PhonePe, Paytm, or your banking app.
              </figcaption>
            </figure>
          )}

          <div className="mt-10 rounded-xl border border-gold-hairline bg-paper-sunk/60 p-5">
            <h2 className="text-sm font-medium text-ink">Once you&apos;ve sent it</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">
              Your UPI app shows a 12-digit reference — a UTR. Paste it here so
              the couple can match your gift to their statement. Reference{" "}
              <span className="font-medium text-ink">{handoff.ref}</span>.
            </p>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <input
                value={utr}
                onChange={(event) =>
                  setUtr(event.target.value.replace(/\D/g, "").slice(0, 12))
                }
                inputMode="numeric"
                placeholder="123456789012"
                aria-label="12-digit UPI reference number"
                className="w-full rounded-lg border border-gold-hairline bg-paper-raised px-3 py-3 text-base tracking-wider tabular-nums outline-none focus:ring-2 focus:ring-maroon"
              />
              <button
                type="button"
                onClick={submitUtr}
                disabled={utr.length !== 12 || busy}
                className="shrink-0 rounded-lg bg-maroon-fill px-6 py-3 text-sm font-medium text-on-maroon transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {busy ? "Saving…" : "Done"}
              </button>
            </div>

            {error && <ErrorNote>{error}</ErrorNote>}
          </div>

          <p className="mt-6 text-center text-xs text-ink-faint">
            Nothing here can move your money. The transfer happens entirely
            inside your own UPI app.
          </p>
        </section>
      )}
    </div>
  );
}

// ---- Small shared bits ----------------------------------------------------

function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <label
          htmlFor={htmlFor}
          className="text-xs font-medium tracking-wide text-ink-soft uppercase"
        >
          {label}
        </label>
        {hint && <span className="text-[11px] text-ink-faint">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

function ErrorNote({ children }: { children: React.ReactNode }) {
  return (
    <p
      role="alert"
      className="mt-4 rounded-lg bg-maroon/10 px-4 py-3 text-xs leading-relaxed text-maroon"
    >
      {children}
    </p>
  );
}

function StepNav({
  onBack,
  onNext,
  nextLabel,
  nextDisabled,
}: {
  onBack?: () => void;
  onNext: () => void;
  nextLabel: string;
  nextDisabled?: boolean;
}) {
  return (
    <div className="mt-10 flex items-center gap-3">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="rounded-full border border-gold-hairline px-6 py-3 text-sm text-ink-soft transition hover:bg-paper-sunk"
        >
          Back
        </button>
      )}
      <button
        type="button"
        onClick={onNext}
        disabled={nextDisabled}
        className="flex-1 rounded-full bg-maroon-fill px-8 py-3.5 text-sm font-medium tracking-wide text-on-maroon shadow-md transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {nextLabel}
      </button>
    </div>
  );
}
