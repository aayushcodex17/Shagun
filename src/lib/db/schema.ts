import {
  boolean,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

/**
 * There is no payment gateway in this app, so a gift's status is a record of
 * what we were *told*, not what we verified:
 *
 *   initiated — guest opened their UPI app. Proves nothing.
 *   reported  — guest came back and gave us a UTR. Probably real.
 *   verified  — the couple matched that UTR to a credit on their statement.
 *   rejected  — no matching credit found.
 *
 * Only `verified` should ever be treated as money actually received.
 */
export const giftStatus = pgEnum("gift_status", [
  "initiated",
  "reported",
  "verified",
  "rejected",
]);

export const gifts = pgTable(
  "gifts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** Short human-readable code, also sent as the UPI `tr` reference. */
    ref: text("ref").notNull().unique(),

    guestName: text("guest_name").notNull(),
    /** Optional, so the couple can thank people properly. */
    guestPhone: text("guest_phone"),

    envelope: text("envelope").notNull(),
    amountPaise: integer("amount_paise").notNull(),
    blessing: text("blessing"),

    /** Guest's choice: show their name on the public wall, or stay anonymous. */
    showName: boolean("show_name").notNull().default(true),

    status: giftStatus("status").notNull().default("initiated"),
    /** The 12-digit UPI reference the guest reports back. */
    utr: text("utr"),

    /** Private to the couple — never rendered publicly. */
    adminNote: text("admin_note"),

    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    reportedAt: timestamp("reported_at", { withTimezone: true }),
    verifiedAt: timestamp("verified_at", { withTimezone: true }),
  },
  (table) => [
    index("gifts_status_idx").on(table.status),
    index("gifts_created_at_idx").on(table.createdAt),
  ],
);

/**
 * Guests who want to send a blessing without sending money. Kept separate from
 * `gifts` so that table always means "someone intended to send cash".
 */
export const blessings = pgTable(
  "blessings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    guestName: text("guest_name").notNull(),
    message: text("message").notNull(),
    showName: boolean("show_name").notNull().default(true),
    /** Lets the couple hide anything unpleasant from the wall. */
    hidden: boolean("hidden").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("blessings_created_at_idx").on(table.createdAt)],
);

export type Gift = typeof gifts.$inferSelect;
export type NewGift = typeof gifts.$inferInsert;
export type Blessing = typeof blessings.$inferSelect;
