import { getDb } from "../../config/db.js"
import { notifications } from "../../../db/schema/index.js"
import { eq, and, desc, count } from "drizzle-orm"
import { AppError } from "../../middleware/errorHandler.js"

export async function getNotifications(userId) {
  const db = await getDb()
  if (!db) throw new AppError("Database not available", 503)
  const items = await db.select()
    .from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt))
    .limit(50)

  const [unreadResult] = await db.select({ count: count() })
    .from(notifications)
    .where(and(eq(notifications.userId, userId), eq(notifications.read, false)))
  const unread = Number(unreadResult.count)

  return { items, unread }
}

export async function markAsRead(userId, notificationId) {
  const db = await getDb()
  if (!db) throw new AppError("Database not available", 503)
  const [updated] = await db.update(notifications)
    .set({ read: true })
    .where(and(eq(notifications.id, notificationId), eq(notifications.userId, userId)))
    .returning()
  if (!updated) throw new AppError("Notification not found", 404)
  return updated
}

export async function markAllAsRead(userId) {
  const db = await getDb()
  if (!db) throw new AppError("Database not available", 503)
  await db.update(notifications)
    .set({ read: true })
    .where(and(eq(notifications.userId, userId), eq(notifications.read, false)))
}
