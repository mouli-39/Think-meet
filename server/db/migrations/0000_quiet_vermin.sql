CREATE TYPE "public"."meeting_status" AS ENUM('scheduled', 'joining', 'recording', 'processing', 'generating_summary', 'sending_email', 'completed', 'failed', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."meeting_platform" AS ENUM('google_meet', 'zoom', 'teams', 'custom');--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "meetings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"schedule_id" uuid,
	"title" varchar NOT NULL,
	"platform" varchar,
	"meeting_link" varchar,
	"started_at" timestamp,
	"ended_at" timestamp,
	"duration" integer,
	"status" "meeting_status" DEFAULT 'scheduled' NOT NULL,
	"transcript_url" text,
	"summary" text,
	"action_items" jsonb,
	"recording_url" varchar,
	"participants" jsonb,
	"attendee_count" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "notifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"type" varchar DEFAULT 'info' NOT NULL,
	"title" varchar NOT NULL,
	"body" text,
	"read" boolean DEFAULT false,
	"metadata" text,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "schedules" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"title" varchar NOT NULL,
	"description" text,
	"platform" "meeting_platform" DEFAULT 'custom' NOT NULL,
	"meeting_link" varchar,
	"scheduled_date" timestamp NOT NULL,
	"timezone" varchar DEFAULT 'UTC' NOT NULL,
	"duration" integer DEFAULT 30 NOT NULL,
	"reminder" integer DEFAULT 5 NOT NULL,
	"email_notification" boolean DEFAULT true,
	"auto_recording" boolean DEFAULT false,
	"status" "meeting_status" DEFAULT 'scheduled' NOT NULL,
	"meeting_provider_id" varchar,
	"recording_url" varchar,
	"summary_id" uuid,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar NOT NULL,
	"email" varchar NOT NULL,
	"password_hash" varchar NOT NULL,
	"avatar" text,
	"role" varchar DEFAULT 'user' NOT NULL,
	"company" varchar,
	"email_verified" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "meetings" ADD CONSTRAINT "meetings_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "schedules" ADD CONSTRAINT "schedules_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
