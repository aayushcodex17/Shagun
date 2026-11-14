import { MAX_AMOUNT, MIN_AMOUNT } from "./config";

/**
 * UPI deep links, built by hand.
 *
 * Deliberately not using URLSearchParams: it encodes spaces as "+", and several
 * UPI apps pass the raw "+" straight through to the payee-name and note fields,
 * so guests see "Aarav+and+Diya". encodeURIComponent gives %20, which every app
 * decodes correctly.
 */

/** A VPA looks like `name@bank`. */
const VPA_PATTERN = /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z][a-zA-Z0-9.\-]{1,64}$/;

export function isValidVpa(vpa: string): boolean {
  return VPA_PATTERN.test(vpa.trim());
}

/**
 * The UTR is the 12-digit reference a UPI app shows after a successful
 * transfer. It is the only thing that lets the couple match a gift in this app
 * to a credit on their bank statement.
 */
const UTR_PATTERN = /^\d{12}$/;

export function isValidUtr(utr: string): boolean {
  return UTR_PATTERN.test(utr.trim());
}

export function isValidAmount(paise: number): boolean {
  return (
    Number.isInteger(paise) &&
    paise >= MIN_AMOUNT * 100 &&
    paise <= MAX_AMOUNT * 100
  );
}

/** The note field is capped at 50 characters and rejects most punctuation. */
function sanitiseNote(note: string): string {
  return note
    .replace(/[^a-zA-Z0-9 .\-_]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 50);
}

export interface UpiLinkOptions {
  /** Payee VPA — where the money actually lands. */
  vpa: string;
  /** Name UPI apps display as the payee. */
  payeeName: string;
  /** Amount in paise, to avoid float drift. */
  amountPaise: number;
  /** Our own reference, so the couple can reconcile. */
  reference: string;
  /** Free text the guest sees in their UPI app. */
  note?: string;
}

export function buildUpiLink(options: UpiLinkOptions): string {
  const { vpa, payeeName, amountPaise, reference, note } = options;

  if (!isValidVpa(vpa)) {
    throw new Error(`Invalid UPI ID: ${vpa}`);
  }
  if (!isValidAmount(amountPaise)) {
    throw new Error(`Amount out of range: ${amountPaise} paise`);
  }

  // UPI wants rupees with exactly two decimals.
  const amount = (amountPaise / 100).toFixed(2);

  const params: Array<[string, string]> = [
    ["pa", vpa.trim()],
    ["pn", payeeName.trim().slice(0, 30)],
    ["am", amount],
    ["cu", "INR"],
    ["tr", reference],
  ];

  const cleanNote = sanitiseNote(note ?? "");
  if (cleanNote) {
    params.push(["tn", cleanNote]);
  }

  const query = params
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");

  return `upi://pay?${query}`;
}

/** Rupee formatting, Indian digit grouping (1,00,000 not 100,000). */
export function formatRupees(paise: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: paise % 100 === 0 ? 0 : 2,
  }).format(paise / 100);
}
