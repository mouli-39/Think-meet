import { pgTable, uuid, varchar, text, timestamp, integer, bigint } from "drizzle-orm/pg-core"

export const uploadedFiles = pgTable("uploaded_files", {
  id: uuid("id").defaultRandom().primaryKey(),
  meetingId: varchar("meeting_id", 255).notNull(),

  fileName: varchar("file_name", 255).notNull(),
  filePath: text("file_path").notNull(),
  fileType: varchar("file_type", 50).notNull(),
  fileSize: bigint("file_size", { mode: "number" }).default(0),

  uploadedAt: timestamp("uploaded_at", { withTimezone: true }).defaultNow(),
})
