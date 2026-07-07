import { pgTable, uuid, varchar, timestamp, integer, jsonb, doublePrecision } from "drizzle-orm/pg-core"

export const analytics = pgTable("analytics", {
  id: uuid("id").defaultRandom().primaryKey(),
  meetingId: varchar("meeting_id", 255).notNull().unique(),

  processingDuration: doublePrecision("processing_duration").default(0),
  recordingDuration: doublePrecision("recording_duration").default(0),
  transcriptLength: integer("transcript_length").default(0),
  summaryLength: integer("summary_length").default(0),
  speakerCount: integer("speaker_count").default(0),
  averageConfidence: doublePrecision("average_confidence").default(0),

  uploadDate: timestamp("upload_date", { withTimezone: true }).defaultNow(),
  completionDate: timestamp("completion_date", { withTimezone: true }),
})
