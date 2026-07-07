import { pgTable, uuid, varchar, text, timestamp, integer, jsonb, doublePrecision, bigint } from "drizzle-orm/pg-core"
import { users } from "./users.js"

export const aiMeetings = pgTable("ai_meetings", {
  id: uuid("id").defaultRandom().primaryKey(),
  meetingId: varchar("meeting_id", 255).notNull().unique(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),

  title: varchar("title", 255).notNull().default("Untitled"),
  originalFilename: varchar("original_filename", 255).notNull(),
  storedFilename: varchar("stored_filename", 255).notNull(),
  localFilePath: text("local_file_path").notNull(),
  fileExtension: varchar("file_extension", 20).notNull(),
  fileSize: bigint("file_size", { mode: "number" }).default(0),
  duration: doublePrecision("duration"),
  language: varchar("language", 10).default(""),
  meetingType: varchar("meeting_type", 50).default("general"),

  processingStatus: varchar("processing_status", 50).default("uploaded"),
  summaryStatus: varchar("summary_status", 50).default("pending"),
  transcriptStatus: varchar("transcript_status", 50).default("pending"),
  emailStatus: varchar("email_status", 50).default("pending"),
  retentionPolicy: varchar("retention_policy", 50).default("keep"),
  stageTimestamps: jsonb("stage_timestamps").default({}),

  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
})
