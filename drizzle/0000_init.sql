CREATE TYPE "public"."design_status" AS ENUM('awaiting_approval', 'approved', 'changes_requested', 'not_required');--> statement-breakpoint
CREATE TYPE "public"."engraving_font" AS ENUM('classic', 'modern', 'elegant');--> statement-breakpoint
CREATE TYPE "public"."engraving_mode" AS ENUM('message', 'wedding', 'recipe', 'none');--> statement-breakpoint
CREATE TYPE "public"."fulfillment_status" AS ENUM('pending', 'confirmed', 'engraving', 'packed', 'dispatched', 'delivered', 'cancelled', 'returned');--> statement-breakpoint
CREATE TYPE "public"."serviceability" AS ENUM('unverified', 'serviceable', 'unserviceable');--> statement-breakpoint
CREATE TABLE "orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"ref" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"customer_name" text NOT NULL,
	"customer_mobile" text NOT NULL,
	"address_house" text NOT NULL,
	"address_area" text NOT NULL,
	"address_landmark" text DEFAULT '' NOT NULL,
	"address_city" text NOT NULL,
	"address_state" text NOT NULL,
	"address_pincode" text NOT NULL,
	"engraving_mode" "engraving_mode" NOT NULL,
	"engraving_font" "engraving_font" NOT NULL,
	"engraving" jsonb NOT NULL,
	"spelling_confirmed" boolean NOT NULL,
	"amount_inr" integer NOT NULL,
	"payment_method" text DEFAULT 'cod' NOT NULL,
	"status" "fulfillment_status" DEFAULT 'pending' NOT NULL,
	"design_status" "design_status" DEFAULT 'awaiting_approval' NOT NULL,
	"serviceability" "serviceability" DEFAULT 'unverified' NOT NULL,
	"confirmed_at" timestamp with time zone,
	"dispatched_at" timestamp with time zone,
	"delivered_at" timestamp with time zone,
	"cancelled_at" timestamp with time zone,
	"internal_note" text,
	CONSTRAINT "orders_ref_unique" UNIQUE("ref")
);
--> statement-breakpoint
CREATE INDEX "orders_status_created_idx" ON "orders" USING btree ("status","created_at");