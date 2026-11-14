import { and, desc, eq, inArray, isNotNull, ne, sql } from "drizzle-orm";
import { getDb } from "./db";
import { blessings, gifts, type Gift } from "./db/schema";

/** Unambiguous alphabet — no O/0, I/1, so refs survive being read aloud. */
const REF_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateRef(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  const code = Array.from(bytes, (b) => REF_ALPHABET[b % REF_ALPHABET.length])
    .join("")
    .slice(0, 6);
  return `SHG-${code}`;
}

export interface CreateGiftInput {
  guestName: string;
  guestPhone?: string | null;
  envelope: string;
  amountPaise: number;
  blessing?: string | null;
  showName: boolean;
  /** Which dream this goes toward, or null for "wherever it's needed most". */
  wishlistItemId?: string | null;
}

export async function createGift(input: CreateGiftInput): Promise<Gift> {
  const db = getDb();
  const [row] = await db
    .insert(gifts)
    .values({
      ref: generateRef(),
      guestName: input.guestName,
      guestPhone: input.guestPhone ?? null,
      envelope: input.envelope,
      amountPaise: input.amountPaise,
      blessing: input.blessing ?? null,
      showName: input.showName,
      wishlistItemId: input.wishlistItemId ?? null,
    })
    .returning();
  return row;
}

/**
 * The guest reports the UTR their UPI app gave them. This is a claim, not
 * proof — status moves to `reported` and waits for the couple to confirm it
 * against their bank statement.
 */
export async function reportUtr(
  ref: string,
  utr: string,
): Promise<Gift | null> {
  const db = getDb();
  const [row] = await db
    .update(gifts)
    .set({ utr, status: "reported", reportedAt: new Date() })
    .where(and(eq(gifts.ref, ref), eq(gifts.status, "initiated")))
    .returning();
  return row ?? null;
}

export async function getGiftByRef(ref: string): Promise<Gift | null> {
  const db = getDb();
  const [row] = await db.select().from(gifts).where(eq(gifts.ref, ref)).limit(1);
  return row ?? null;
}

export async function setGiftStatus(
  id: string,
  status: "verified" | "rejected" | "reported",
): Promise<void> {
  const db = getDb();
  await db
    .update(gifts)
    .set({ status, verifiedAt: status === "verified" ? new Date() : null })
    .where(eq(gifts.id, id));
}

export async function listAllGifts(): Promise<Gift[]> {
  const db = getDb();
  return db.select().from(gifts).orderBy(desc(gifts.createdAt));
}

export interface GiftTotals {
  verifiedPaise: number;
  reportedPaise: number;
  verifiedCount: number;
  reportedCount: number;
  guestCount: number;
}

export async function giftTotals(): Promise<GiftTotals> {
  const db = getDb();
  const [row] = await db
    .select({
      verifiedPaise: sql<number>`coalesce(sum(case when ${gifts.status} = 'verified' then ${gifts.amountPaise} else 0 end), 0)::int`,
      reportedPaise: sql<number>`coalesce(sum(case when ${gifts.status} = 'reported' then ${gifts.amountPaise} else 0 end), 0)::int`,
      verifiedCount: sql<number>`count(*) filter (where ${gifts.status} = 'verified')::int`,
      reportedCount: sql<number>`count(*) filter (where ${gifts.status} = 'reported')::int`,
      guestCount: sql<number>`count(*) filter (where ${gifts.status} <> 'initiated')::int`,
    })
    .from(gifts);
  return row;
}

export interface WallEntry {
  id: string;
  name: string;
  message: string;
  createdAt: Date;
  withGift: boolean;
}

/**
 * The public wall. Amounts are never selected here — only the couple sees what
 * anyone gave. Anonymous guests appear as "A well-wisher".
 */
export async function listWall(limit = 100): Promise<WallEntry[]> {
  const db = getDb();

  const [giftRows, blessingRows] = await Promise.all([
    db
      .select({
        id: gifts.id,
        name: gifts.guestName,
        showName: gifts.showName,
        message: gifts.blessing,
        createdAt: gifts.createdAt,
      })
      .from(gifts)
      .where(
        and(
          inArray(gifts.status, ["reported", "verified"]),
          isNotNull(gifts.blessing),
          ne(gifts.blessing, ""),
        ),
      )
      .orderBy(desc(gifts.createdAt))
      .limit(limit),
    db
      .select({
        id: blessings.id,
        name: blessings.guestName,
        showName: blessings.showName,
        message: blessings.message,
        createdAt: blessings.createdAt,
      })
      .from(blessings)
      .where(eq(blessings.hidden, false))
      .orderBy(desc(blessings.createdAt))
      .limit(limit),
  ]);

  const entries: WallEntry[] = [
    ...giftRows.map((r) => ({
      id: r.id,
      name: r.showName ? r.name : "A well-wisher",
      message: r.message ?? "",
      createdAt: r.createdAt,
      withGift: true,
    })),
    ...blessingRows.map((r) => ({
      id: r.id,
      name: r.showName ? r.name : "A well-wisher",
      message: r.message,
      createdAt: r.createdAt,
      withGift: false,
    })),
  ];

  return entries
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, limit);
}

export async function createBlessing(input: {
  guestName: string;
  message: string;
  showName: boolean;
}): Promise<void> {
  const db = getDb();
  await db.insert(blessings).values(input);
}

export async function listAllBlessings() {
  const db = getDb();
  return db.select().from(blessings).orderBy(desc(blessings.createdAt));
}

/** Lets the couple take something off the public wall without deleting it. */
export async function setBlessingHidden(
  id: string,
  hidden: boolean,
): Promise<void> {
  const db = getDb();
  await db.update(blessings).set({ hidden }).where(eq(blessings.id, id));
}
