import { and, asc, eq, sql } from "drizzle-orm";
import { getDb } from "./db";
import { gifts, wishlistItems, type WishlistItem } from "./db/schema";

export const MIN_TARGET = 500;
export const MAX_TARGET = 10_000_000;

export interface DreamProgress {
  item: WishlistItem;
  /** Gifts the couple has matched to their statement. Real money. */
  confirmedPaise: number;
  /** Reported by the guest but not yet verified. A claim, not a receipt. */
  promisedPaise: number;
  /** Guests who have pointed a gift at this dream. */
  contributors: number;
  /** Confirmed against target, 0–100. Only confirmed money moves this. */
  percent: number;
  /** Confirmed + promised against target, 0–100, for the lighter segment. */
  percentWithPromised: number;
  /** What is still to raise, counting confirmed money only. */
  remainingPaise: number;
  funded: boolean;
}

function toProgress(row: {
  item: WishlistItem;
  confirmedPaise: number;
  promisedPaise: number;
  contributors: number;
}): DreamProgress {
  const { item, confirmedPaise, promisedPaise, contributors } = row;
  const target = Math.max(item.targetPaise, 1);
  const clamp = (value: number) => Math.max(0, Math.min(100, value));

  return {
    item,
    confirmedPaise,
    promisedPaise,
    contributors,
    percent: clamp(Math.round((confirmedPaise / target) * 100)),
    percentWithPromised: clamp(
      Math.round(((confirmedPaise + promisedPaise) / target) * 100),
    ),
    remainingPaise: Math.max(0, item.targetPaise - confirmedPaise),
    funded: confirmedPaise >= item.targetPaise,
  };
}

/**
 * Every dream with what has been raised against it. One grouped query rather
 * than a query per item, so adding dreams never costs extra round trips.
 */
export async function listDreams(options?: {
  includeArchived?: boolean;
}): Promise<DreamProgress[]> {
  const db = getDb();

  const rows = await db
    .select({
      item: wishlistItems,
      confirmedPaise: sql<number>`coalesce(sum(case when ${gifts.status} = 'verified' then ${gifts.amountPaise} else 0 end), 0)::int`,
      promisedPaise: sql<number>`coalesce(sum(case when ${gifts.status} = 'reported' then ${gifts.amountPaise} else 0 end), 0)::int`,
      contributors: sql<number>`count(${gifts.id}) filter (where ${gifts.status} in ('verified', 'reported'))::int`,
    })
    .from(wishlistItems)
    .leftJoin(gifts, eq(gifts.wishlistItemId, wishlistItems.id))
    .where(
      options?.includeArchived ? undefined : eq(wishlistItems.archived, false),
    )
    .groupBy(wishlistItems.id)
    .orderBy(asc(wishlistItems.sortOrder), asc(wishlistItems.createdAt));

  return rows.map(toProgress);
}

/** The picker in the gift flow — titles only, cheap, never archived. */
export async function listDreamChoices(): Promise<
  Array<Pick<WishlistItem, "id" | "title">>
> {
  const db = getDb();
  return db
    .select({ id: wishlistItems.id, title: wishlistItems.title })
    .from(wishlistItems)
    .where(eq(wishlistItems.archived, false))
    .orderBy(asc(wishlistItems.sortOrder), asc(wishlistItems.createdAt));
}

export async function dreamExists(id: string): Promise<boolean> {
  const db = getDb();
  const [row] = await db
    .select({ id: wishlistItems.id })
    .from(wishlistItems)
    .where(and(eq(wishlistItems.id, id), eq(wishlistItems.archived, false)))
    .limit(1);
  return Boolean(row);
}

export async function createDream(input: {
  title: string;
  description?: string | null;
  targetPaise: number;
}): Promise<void> {
  const db = getDb();
  // New dreams go to the end of the list.
  const [last] = await db
    .select({ max: sql<number>`coalesce(max(${wishlistItems.sortOrder}), 0)::int` })
    .from(wishlistItems);

  await db.insert(wishlistItems).values({
    title: input.title,
    description: input.description ?? null,
    targetPaise: input.targetPaise,
    sortOrder: (last?.max ?? 0) + 10,
  });
}

export async function updateDream(
  id: string,
  input: { title: string; description?: string | null; targetPaise: number },
): Promise<void> {
  const db = getDb();
  await db
    .update(wishlistItems)
    .set({
      title: input.title,
      description: input.description ?? null,
      targetPaise: input.targetPaise,
    })
    .where(eq(wishlistItems.id, id));
}

export async function setDreamArchived(
  id: string,
  archived: boolean,
): Promise<void> {
  const db = getDb();
  await db.update(wishlistItems).set({ archived }).where(eq(wishlistItems.id, id));
}

/**
 * Swaps a dream with its neighbour. Deleting is deliberately not offered:
 * archiving keeps every gift's earmark intact.
 */
export async function moveDream(id: string, direction: -1 | 1): Promise<void> {
  const db = getDb();
  const ordered = await db
    .select({ id: wishlistItems.id, sortOrder: wishlistItems.sortOrder })
    .from(wishlistItems)
    .orderBy(asc(wishlistItems.sortOrder), asc(wishlistItems.createdAt));

  const index = ordered.findIndex((row) => row.id === id);
  const swapWith = ordered[index + direction];
  if (index === -1 || !swapWith) return;

  const current = ordered[index];
  await Promise.all([
    db
      .update(wishlistItems)
      .set({ sortOrder: swapWith.sortOrder })
      .where(eq(wishlistItems.id, current.id)),
    db
      .update(wishlistItems)
      .set({ sortOrder: current.sortOrder })
      .where(eq(wishlistItems.id, swapWith.id)),
  ]);
}

export interface DreamTotals {
  targetPaise: number;
  confirmedPaise: number;
  promisedPaise: number;
  percent: number;
}

/** The headline across every dream, for the landing page and the register. */
export function sumDreams(dreams: DreamProgress[]): DreamTotals {
  const targetPaise = dreams.reduce((sum, d) => sum + d.item.targetPaise, 0);
  const confirmedPaise = dreams.reduce((sum, d) => sum + d.confirmedPaise, 0);
  const promisedPaise = dreams.reduce((sum, d) => sum + d.promisedPaise, 0);
  return {
    targetPaise,
    confirmedPaise,
    promisedPaise,
    percent: targetPaise
      ? Math.max(0, Math.min(100, Math.round((confirmedPaise / targetPaise) * 100)))
      : 0,
  };
}

/**
 * What the gift flow needs: enough to show a guest the choice and how far
 * along each dream is, and nothing more. Kept small because it crosses the
 * server/client boundary as props.
 */
export interface DreamChoice {
  id: string;
  title: string;
  targetPaise: number;
  percent: number;
  remainingPaise: number;
  funded: boolean;
}

export async function listDreamOptions(): Promise<DreamChoice[]> {
  const dreams = await listDreams();
  return dreams.map((dream) => ({
    id: dream.item.id,
    title: dream.item.title,
    targetPaise: dream.item.targetPaise,
    percent: dream.percent,
    remainingPaise: dream.remainingPaise,
    funded: dream.funded,
  }));
}
