CREATE TABLE IF NOT EXISTS "ai_meetings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"meeting_id" varchar(255) NOT NULL,
	"user_id" uuid,
	"title" varchar(255) DEFAULT 'Untitled' NOT NULL,
	"original_filename" varchar(255) NOT NULL,
	"stored_filename" varchar(255) NOT NULL,
	"local_file_path" text NOT NULL,
	"file_extension" varchar(20) NOT NULL,
	"file_size" bigint DEFAULT 0,
	"duration" double precision,
	"language" varchar(10) DEFAULT '',
	"meeting_type" varchar(50) DEFAULT 'general',
	"processing_status" varchar(50) DEFAULT 'uploaded',
	"summary_status" varchar(50) DEFAULT 'pending',
	"transcript_status" varchar(50) DEFAULT 'pending',
	"email_status" varchar(50) DEFAULT 'pending',
	"retention_policy" varchar(50) DEFAULT 'keep',
	"stage_timestamps" jsonb DEFAULT '{}',
	"created_at" timestamptz DEFAULT now(),
	"updated_at" timestamptz DEFAULT now(),
	CONSTRAINT "ai_meetings_meeting_id_unique" UNIQUE("meeting_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "transcripts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"meeting_id" varchar(255) NOT NULL,
	"full_text" text DEFAULT '' NOT NULL,
	"segments" jsonb DEFAULT '[]',
	"speakers" jsonb DEFAULT '[]',
	"word_count" integer DEFAULT 0,
	"language" varchar(10) DEFAULT 'en',
	"created_at" timestamptz DEFAULT now(),
	CONSTRAINT "transcripts_meeting_id_unique" UNIQUE("meeting_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "summaries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"meeting_id" varchar(255) NOT NULL,
	"meeting_type" varchar(50) DEFAULT 'general',
	"executive_summary" text DEFAULT '',
	"key_discussion_points" jsonb DEFAULT '[]',
	"action_items" jsonb DEFAULT '[]',
	"decisions" jsonb DEFAULT '[]',
	"risks" jsonb DEFAULT '[]',
	"questions" jsonb DEFAULT '[]',
	"next_steps" jsonb DEFAULT '[]',
	"topics" jsonb DEFAULT '[]',
	"keywords" jsonb DEFAULT '[]',
	"sentiment" varchar(20) DEFAULT 'neutral',
	"ai_confidence_score" double precision DEFAULT 0,
	"processing_time" double precision DEFAULT 0,
	"word_count" integer DEFAULT 0,
	"speaker_count" integer DEFAULT 0,
	"type_specific_data" jsonb DEFAULT '{}',
	"created_at" timestamptz DEFAULT now(),
	CONSTRAINT "summaries_meeting_id_unique" UNIQUE("meeting_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "analytics" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"meeting_id" varchar(255) NOT NULL,
	"processing_duration" double precision DEFAULT 0,
	"recording_duration" double precision DEFAULT 0,
	"transcript_length" integer DEFAULT 0,
	"summary_length" integer DEFAULT 0,
	"speaker_count" integer DEFAULT 0,
	"average_confidence" double precision DEFAULT 0,
	"upload_date" timestamptz DEFAULT now(),
	"completion_date" timestamptz,
	CONSTRAINT "analytics_meeting_id_unique" UNIQUE("meeting_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "uploaded_files" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"meeting_id" varchar(255) NOT NULL,
	"file_name" varchar(255) NOT NULL,
	"file_path" text NOT NULL,
	"file_type" varchar(50) NOT NULL,
	"file_size" bigint DEFAULT 0,
	"uploaded_at" timestamptz DEFAULT now()
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "ai_meetings" ADD CONSTRAINT "ai_meetings_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_ai_meetings_user_id" ON "ai_meetings" ("user_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_ai_meetings_processing_status" ON "ai_meetings" ("processing_status");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_ai_meetings_created_at" ON "ai_meetings" ("created_at");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_transcripts_meeting_id" ON "transcripts" ("meeting_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_summaries_meeting_id" ON "summaries" ("meeting_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_analytics_meeting_id" ON "analytics" ("meeting_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_uploaded_files_meeting_id" ON "uploaded_files" ("meeting_id");
--> statement-breakpoint
ALTER TABLE "notifications" ADD COLUMN IF NOT EXISTS "meeting_id" varchar(255);
--> statement-breakpoint
ALTER TABLE "notifications" ALTER COLUMN "created_at" TYPE timestamptz USING "created_at" AT TIME ZONE 'UTC';
--> statement-breakpoint
ALTER TABLE "notifications" ALTER COLUMN "user_id" DROP NOT NULL;
