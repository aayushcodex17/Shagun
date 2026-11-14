CREATE TABLE "wishlist_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"target_paise" integer NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"archived" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "gifts" ADD COLUMN "wishlist_item_id" uuid;--> statement-breakpoint
CREATE INDEX "wishlist_sort_idx" ON "wishlist_items" USING btree ("sort_order");--> statement-breakpoint
ALTER TABLE "gifts" ADD CONSTRAINT "gifts_wishlist_item_id_wishlist_items_id_fk" FOREIGN KEY ("wishlist_item_id") REFERENCES "public"."wishlist_items"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "gifts_wishlist_idx" ON "gifts" USING btree ("wishlist_item_id");