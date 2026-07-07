import { getDb } from "../../config/db.js"
import { meetings, schedules } from "../../../db/schema/index.js"
import { eq, and, gte, count, desc } from "drizzle-orm"
import { AppError } from "../../middleware/errorHandler.js"
import { startOfWeek } from "date-fns"
import { logger } from "../../config/logger.js"

async function safeCount(queryFn, label) {
  try {
    const [result] = await queryFn()
    return Number(result?.count ?? 0)
  } catch (err) {
    logger.error({ err: err.message, query: label }, "Dashboard count query failed")
    return 0
  }
}

async function safeSelect(queryFn, label) {
  try {
    return await queryFn() ?? []
  } catch (err) {
    logger.error({ err: err.message, query: label }, "Dashboard select query failed")
    return []
  }
}

export async function getDashboardStats(userId) {
  const db = await getDb()
  if (!db) throw new AppError("Database not available", 503)

  const now = new Date()
  const weekStart = startOfWeek(now, { weekStartsOn: 1 })

  const total = await safeCount(
    () => db.select({ count: count() }).from(meetings).where(eq(meetings.userId, userId)),
    "totalMeetings",
  )

  const weekCount = await safeCount(
    () => db.select({ count: count() }).from(meetings)
      .where(and(eq(meetings.userId, userId), gte(meetings.createdAt, weekStart))),
    "weekMeetings",
  )

  const completed = await safeCount(
    () => db.select({ count: count() }).from(meetings)
      .where(and(eq(meetings.userId, userId), eq(meetings.status, "completed"))),
    "completedSummaries",
  )

  const upcoming = await safeCount(
    () => db.select({ count: count() }).from(schedules)
      .where(and(eq(schedules.userId, userId), eq(schedules.status, "scheduled"))),
    "upcomingSchedules",
  )

  const recentMeetings = await safeSelect(
    () => db.select({
      id: meetings.id,
      title: meetings.title,
      duration: meetings.duration,
      status: meetings.status,
      createdAt: meetings.createdAt,
    }).from(meetings)
      .where(eq(meetings.userId, userId))
      .orderBy(desc(meetings.createdAt))
      .limit(4),
    "recentMeetings",
  )

  const upcomingMeetings = await safeSelect(
    () => db.select({
      id: schedules.id,
      title: schedules.title,
      scheduledDate: schedules.scheduledDate,
      duration: schedules.duration,
      platform: schedules.platform,
      status: schedules.status,
    }).from(schedules)
      .where(and(eq(schedules.userId, userId), eq(schedules.status, "scheduled")))
      .orderBy(schedules.scheduledDate)
      .limit(4),
    "upcomingMeetingsList",
  )

  const weekActivity = await safeCount(
    () => db.select({ count: count() }).from(meetings)
      .where(and(eq(meetings.userId, userId), gte(meetings.createdAt, weekStart))),
    "weekActivity",
  )

  return {
    stats: {
      totalMeetings: total,
      weekMeetings: weekCount,
      completedSummaries: completed,
      upcomingMeetings: upcoming,
    },
    weekActivity,
    recentMeetings,
    upcomingMeetings,
  }
}
