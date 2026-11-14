/**
 * Single-wedding configuration.
 *
 * Everything that makes this *your* wedding lives here. Change these values and
 * the whole app follows — landing page, envelopes, UPI handoff, blessings wall.
 */

export type EnvelopeId = "marigold" | "kumkum" | "mor" | "ambi" | "mandala";

export interface EnvelopeDesign {
  id: EnvelopeId;
  /** Shown to the guest. */
  name: string;
  /** The Devanagari/regional name, shown as a subtitle. */
  script: string;
  /** What the motif means — a line of context for the guest. */
  note: string;
  /** Tailwind gradient classes for the envelope face. */
  face: string;
  /** Ink colour used for text sitting on the face. */
  ink: string;
  /** Accent used for the seal and motif strokes. */
  seal: string;
  /** Ink for the glyph stamped on the seal. Paired with `seal` for contrast. */
  sealInk: string;
}

export const envelopes: EnvelopeDesign[] = [
  {
    id: "marigold",
    name: "Marigold",
    script: "गेंदा",
    note: "Strung across every doorway for good fortune.",
    face: "from-amber-400 via-orange-500 to-orange-600",
    ink: "text-orange-950",
    seal: "#7c2d12",
    sealInk: "#fff7ed",
  },
  {
    id: "kumkum",
    name: "Kumkum",
    script: "कुमकुम",
    note: "The deep red of vermilion and new beginnings.",
    face: "from-rose-700 via-red-700 to-red-900",
    ink: "text-rose-50",
    seal: "#fcd34d",
    sealInk: "#7f1d1d",
  },
  {
    id: "mor",
    name: "Peacock",
    script: "मोर",
    note: "Krishna's bird — devotion, rain, and dance.",
    face: "from-teal-600 via-emerald-700 to-cyan-800",
    ink: "text-emerald-50",
    seal: "#fcd34d",
    sealInk: "#064e3b",
  },
  {
    id: "ambi",
    name: "Paisley",
    script: "अम्बी",
    note: "The mango bud, woven into every wedding silk.",
    face: "from-fuchsia-600 via-pink-600 to-rose-700",
    ink: "text-pink-50",
    seal: "#fde68a",
    sealInk: "#831843",
  },
  {
    id: "mandala",
    name: "Mandala",
    script: "मंडल",
    note: "Quiet gold on ivory, drawn at the threshold.",
    face: "from-amber-50 via-yellow-100 to-amber-200",
    ink: "text-amber-900",
    seal: "#b45309",
    sealInk: "#fffbeb",
  },
];

export function envelopeById(id: string): EnvelopeDesign {
  return envelopes.find((e) => e.id === id) ?? envelopes[0];
}

/**
 * Shagun amounts traditionally end in 1 — the extra rupee is the blessing,
 * the part that can't be divided or spent. Never offer a round number.
 */
export const presetAmounts = [101, 251, 501, 1001, 2101, 5101, 11001, 21001];

export const MIN_AMOUNT = 11;
export const MAX_AMOUNT = 100000;

export const wedding = {
  /** Shown everywhere. Keep them short. */
  bride: "Diya",
  groom: "Aarav",
  /** ISO date of the wedding day. */
  date: "2027-02-14",
  venue: "Jaipur",
  hashtag: "#AaravWedsDiya",
  /** A line for the landing page. */
  invitation:
    "We would be glad of your blessings, and of your company in Jaipur.",

  /**
   * The couple's UPI ID (VPA). Gift money goes here directly — it never
   * touches this app or any merchant account. Set UPI_VPA to override.
   */
  vpa: process.env.UPI_VPA ?? "aarav.diya@okaxis",
  /** The name UPI apps will display as the payee. Keep under 30 chars. */
  payeeName: process.env.UPI_PAYEE_NAME ?? "Aarav and Diya",
} as const;

export function coupleNames(): string {
  return `${wedding.groom} & ${wedding.bride}`;
}

export function weddingDateLong(): string {
  return new Date(`${wedding.date}T00:00:00Z`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
