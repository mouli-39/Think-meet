import { getDb } from "../../config/db.js"
import { users } from "../../../db/schema/index.js"
import { eq } from "drizzle-orm"
import { AppError } from "../../middleware/errorHandler.js"

export async function getProfile(userId) {
  const db = await getDb()
  if (!db) throw new AppError("Database not available", 503)
  const [user] = await db.select({
    id: users.id,
    name: users.name,
    email: users.email,
    avatar: users.avatar,
    role: users.role,
    company: users.company,
    createdAt: users.createdAt,
  }).from(users).where(eq(users.id, userId)).limit(1)
  if (!user) throw new AppError("User not found", 404)
  return user
}

export async function updateProfile(userId, data) {
  const db = await getDb()
  if (!db) throw new AppError("Database not available", 503)
  const [updated] = await db.update(users)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(users.id, userId))
    .returning({
      id: users.id,
      name: users.name,
      email: users.email,
      avatar: users.avatar,
      role: users.role,
      company: users.company,
    })
  if (!updated) throw new AppError("User not found", 404)
  return updated
}
