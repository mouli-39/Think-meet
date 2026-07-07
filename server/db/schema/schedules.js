import { pgTable, uuid, varchar, text, timestamp, integer, boolean } from "drizzle-orm/pg-core"
import { users } from "./users.js"
import { meetingStatusEnum, platformEnum } from "./enums.js"

export const schedules = pgTable("schedules", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),

  title: varchar("title", 255).notNull(),
  description: text("description"),
  platform: platformEnum("platform").notNull().default("custom"),
  meetingLink: varchar("meeting_link", 500),

  scheduledDate: timestamp("scheduled_date").notNull(),
  timezone: varchar("timezone", 50).notNull().default("UTC"),
  duration: integer("duration").notNull().default(30),

  reminder: integer("reminder").notNull().default(5),
  reminderSent: boolean("reminder_sent").default(false),
  emailNotification: boolean("email_notification").default(true),
  autoRecording: boolean("auto_recording").default(false),

  status: meetingStatusEnum("status").notNull().default("scheduled"),

  meetingProviderId: varchar("meeting_provider_id", 255),
  recordingUrl: varchar("recording_url", 500),
  summaryId: uuid("summary_id"),

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
})
