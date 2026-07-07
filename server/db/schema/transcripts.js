import { pgTable, uuid, varchar, text, timestamp, integer, jsonb } from "drizzle-orm/pg-core"

export const transcripts = pgTable("transcripts", {
  id: uuid("id").defaultRandom().primaryKey(),
  meetingId: varchar("meeting_id", 255).notNull().unique(),

  fullText: text("full_text").notNull().default(""),
  segments: jsonb("segments").default([]),
  speakers: jsonb("speakers").default([]),
  wordCount: integer("word_count").default(0),
  language: varchar("language", 10).default("en"),

  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
})
