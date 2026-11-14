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
  /** The Devanagari name, shown as a subtitle. */
  script: string;
  /** What the motif means — a line of context for the guest. */
  note: string;
  /** Body gradient, [top, bottom]. */
  body: [string, string];
  /** The sealed top flap, [top, bottom]. Slightly lifted off the body. */
  flap: [string, string];
  /** The side and bottom flaps — a touch darker, so the folds read. */
  fold: string;
  /** Hairline along each fold. */
  crease: string;
  /** The paper inside the flap, seen once it turns past upright. */
  lining: string;
  /** Wax seal, and the glyph stamped into it. */
  seal: string;
  sealInk: string;
  /** Text written on the envelope. */
  ink: string;
  inkSoft: string;
  /** Motif stroke. */
  motif: string;
}

export const envelopes: EnvelopeDesign[] = [
  {
    id: "marigold",
    name: "Marigold",
    script: "गेंदा",
    note: "Strung across every doorway for good fortune.",
    body: ["#F0A227", "#DC6410"],
    flap: ["#FFBE42", "#EE8A1B"],
    fold: "#C9560C",
    crease: "#FFD98A",
    lining: "#FFEBC8",
    seal: "#6E2608",
    sealInk: "#FFE3B8",
    ink: "#4A1B04",
    inkSoft: "#7A3508",
    motif: "#A94409",
  },
  {
    id: "kumkum",
    name: "Kumkum",
    script: "कुमकुम",
    note: "The deep red of vermilion and new beginnings.",
    body: ["#A1101A", "#5F0710"],
    flap: ["#BD1823", "#860D16"],
    fold: "#700A12",
    crease: "#E8A24C",
    lining: "#F7DCA0",
    seal: "#EFBE4E",
    sealInk: "#5F0710",
    ink: "#FFE6D2",
    inkSoft: "#F0B98E",
    motif: "#E8A24C",
  },
  {
    id: "mor",
    name: "Peacock",
    script: "मोर",
    note: "Krishna's bird — devotion, rain, and dance.",
    body: ["#0F7A6C", "#07424C"],
    flap: ["#149184", "#0A5A60"],
    fold: "#0A4F55",
    crease: "#6FCDB8",
    lining: "#E8F3E2",
    seal: "#EFBE4E",
    sealInk: "#07424C",
    ink: "#E4F5EE",
    inkSoft: "#9BD6C6",
    motif: "#7FD4C1",
  },
  {
    id: "ambi",
    name: "Paisley",
    script: "अम्बी",
    note: "The mango bud, woven into every wedding silk.",
    body: ["#BC1468", "#7E0C44"],
    flap: ["#D61E78", "#99104F"],
    fold: "#8A1049",
    crease: "#F7A8C8",
    lining: "#FBE3A0",
    seal: "#FADFA0",
    sealInk: "#7E0C44",
    ink: "#FFE2EF",
    inkSoft: "#F3A6C6",
    motif: "#F7A8C8",
  },
  {
    id: "mandala",
    name: "Mandala",
    script: "मंडल",
    note: "Quiet gold on ivory, drawn at the threshold.",
    body: ["#F6E8C6", "#E3CB95",],
    flap: ["#FDF5E3", "#EEDFB0"],
    fold: "#DCC185",
    crease: "#FFFBEF",
    lining: "#E4CB92",
    seal: "#9E5F0A",
    sealInk: "#FFF4DF",
    ink: "#58370A",
    inkSoft: "#8A5F17",
    motif: "#B4790F",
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

export function weddingWeekday(): string {
  return new Date(`${wedding.date}T00:00:00Z`).toLocaleDateString("en-IN", {
    weekday: "long",
    timeZone: "UTC",
  });
}

export function weddingDateParts(): { day: string; month: string; year: string } {
  const date = new Date(`${wedding.date}T00:00:00Z`);
  const part = (option: Intl.DateTimeFormatOptions) =>
    date.toLocaleDateString("en-IN", { ...option, timeZone: "UTC" });
  return {
    day: part({ day: "numeric" }),
    month: part({ month: "long" }),
    year: part({ year: "numeric" }),
  };
}

export function weddingDateLong(): string {
  return new Date(`${wedding.date}T00:00:00Z`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
