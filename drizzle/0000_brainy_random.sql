CREATE TYPE "public"."gift_status" AS ENUM('initiated', 'reported', 'verified', 'rejected');--> statement-breakpoint
CREATE TABLE "blessings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"guest_name" text NOT NULL,
	"message" text NOT NULL,
	"show_name" boolean DEFAULT true NOT NULL,
	"hidden" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "gifts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"ref" text NOT NULL,
	"guest_name" text NOT NULL,
	"guest_phone" text,
	"envelope" text NOT NULL,
	"amount_paise" integer NOT NULL,
	"blessing" text,
	"show_name" boolean DEFAULT true NOT NULL,
	"status" "gift_status" DEFAULT 'initiated' NOT NULL,
	"utr" text,
	"admin_note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"reported_at" timestamp with time zone,
	"verified_at" timestamp with time zone,
	CONSTRAINT "gifts_ref_unique" UNIQUE("ref")
);
--> statement-breakpoint
CREATE INDEX "blessings_created_at_idx" ON "blessings" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "gifts_status_idx" ON "gifts" USING btree ("status");--> statement-breakpoint
CREATE INDEX "gifts_created_at_idx" ON "gifts" USING btree ("created_at");