import { pgTable, uuid, varchar, text, timestamp, boolean } from "drizzle-orm/pg-core"
import { users } from "./users.js"

export const notifications = pgTable("notifications", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }),

  meetingId: varchar("meeting_id", 255),

  type: varchar("type", 50).notNull().default("info"),
  title: varchar("title", 255).notNull(),
  body: text("body"),
  read: boolean("read").default(false),

  metadata: text("metadata"),

  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
})
