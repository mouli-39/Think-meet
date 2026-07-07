import { pgTable, uuid, varchar, text, timestamp, integer, jsonb } from "drizzle-orm/pg-core"
import { users } from "./users.js"
import { meetingStatusEnum } from "./enums.js"

export const meetings = pgTable("meetings", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  scheduleId: uuid("schedule_id"),

  title: varchar("title", 255).notNull(),
  platform: varchar("platform", 50),
  meetingLink: varchar("meeting_link", 500),

  startedAt: timestamp("started_at"),
  endedAt: timestamp("ended_at"),
  duration: integer("duration"),

  status: meetingStatusEnum("status").notNull().default("scheduled"),

  transcriptUrl: text("transcript_url"),
  summary: text("summary"),
  actionItems: jsonb("action_items"),
  recordingUrl: varchar("recording_url", 500),

  participants: jsonb("participants"),
  attendeeCount: integer("attendee_count").default(0),

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
})
