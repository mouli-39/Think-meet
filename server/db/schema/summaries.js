import { pgTable, uuid, varchar, text, timestamp, integer, jsonb, doublePrecision } from "drizzle-orm/pg-core"

export const summaries = pgTable("summaries", {
  id: uuid("id").defaultRandom().primaryKey(),
  meetingId: varchar("meeting_id", 255).notNull().unique(),

  meetingType: varchar("meeting_type", 50).default("general"),
  executiveSummary: text("executive_summary").default(""),
  keyDiscussionPoints: jsonb("key_discussion_points").default([]),
  actionItems: jsonb("action_items").default([]),
  decisions: jsonb("decisions").default([]),
  risks: jsonb("risks").default([]),
  questions: jsonb("questions").default([]),
  nextSteps: jsonb("next_steps").default([]),
  topics: jsonb("topics").default([]),
  keywords: jsonb("keywords").default([]),
  sentiment: varchar("sentiment", 20).default("neutral"),
  aiConfidenceScore: doublePrecision("ai_confidence_score").default(0),
  processingTime: doublePrecision("processing_time").default(0),
  wordCount: integer("word_count").default(0),
  speakerCount: integer("speaker_count").default(0),
  typeSpecificData: jsonb("type_specific_data").default({}),

  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
})
