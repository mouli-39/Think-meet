import { pgTable, uuid, varchar, timestamp, text } from "drizzle-orm/pg-core"

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", 255).notNull(),
  email: varchar("email", 255).notNull().unique(),
  passwordHash: varchar("password_hash", 255).notNull(),
  avatar: text("avatar"),
  role: varchar("role", 50).notNull().default("user"),
  company: varchar("company", 255),
  emailVerified: timestamp("email_verified"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
})
