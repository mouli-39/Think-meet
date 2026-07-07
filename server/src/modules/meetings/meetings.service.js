import { getDb } from "../../config/db.js"
import { meetings } from "../../../db/schema/index.js"
import { eq, and, desc, like, count } from "drizzle-orm"
import { AppError } from "../../middleware/errorHandler.js"

export async function getMeetings(userId, { page, limit, search }) {
  const db = await getDb()
  if (!db) throw new AppError("Database not available", 503)
  const conditions = [eq(meetings.userId, userId)]
  if (search) conditions.push(like(meetings.title, `%${search}%`))

  const where = and(...conditions)
  const [totalResult] = await db.select({ count: count() }).from(meetings).where(where)
  const total = Number(totalResult.count)
  const offset = (page - 1) * limit

  const items = await db.select()
    .from(meetings)
    .where(where)
    .orderBy(desc(meetings.createdAt))
    .limit(limit)
    .offset(offset)

  return { data: items, total, page, limit }
}

export async function getMeetingById(userId, meetingId) {
  const db = await getDb()
  if (!db) throw new AppError("Database not available", 503)
  const [meeting] = await db.select()
    .from(meetings)
    .where(and(eq(meetings.id, meetingId), eq(meetings.userId, userId)))
    .limit(1)
  if (!meeting) throw new AppError("Meeting not found", 404)
  return meeting
}
