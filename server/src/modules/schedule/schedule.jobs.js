import { getDb } from "../../config/db.js"
import { schedules } from "../../../db/schema/index.js"
import { eq, and, lte, gte } from "drizzle-orm"
import { logger } from "../../config/logger.js"
import { addMinutes } from "date-fns"

async function withDb(fn) {
  const db = await getDb()
  if (!db) return
  await fn(db)
}

export async function checkReminders(io) {
  await withDb(async (db) => {
    const now = new Date()
    const windowEnd = addMinutes(now, 30)

    const upcoming = await db.select()
      .from(schedules)
      .where(and(
        eq(schedules.status, "scheduled"),
        gte(schedules.scheduledDate, now),
        lte(schedules.scheduledDate, windowEnd),
      ))

    for (const meeting of upcoming) {
      const diffMs = new Date(meeting.scheduledDate).getTime() - now.getTime()
      const diffMin = Math.round(diffMs / 60_000)

      if (diffMin <= meeting.reminder && diffMin > 0) {
        io?.to(`schedule:${meeting.id}`).emit("schedule:reminder", {
          scheduleId: meeting.id,
          title: meeting.title,
          startsInMin: diffMin,
        })
        logger.info({ scheduleId: meeting.id, diffMin }, "Reminder sent")
      }
    }
  })
}

export async function autoJoinMeetings(io) {
  await withDb(async (db) => {
    const now = new Date()

    const due = await db.select()
      .from(schedules)
      .where(and(
        eq(schedules.status, "scheduled"),
        lte(schedules.scheduledDate, now),
      ))

    for (const meeting of due) {
      await db.update(schedules)
        .set({ status: "joining", updatedAt: new Date() })
        .where(eq(schedules.id, meeting.id))

      io?.to(`schedule:${meeting.id}`).emit("schedule:status-update", {
        scheduleId: meeting.id,
        status: "joining",
      })
      logger.info({ scheduleId: meeting.id }, "Auto-joining meeting")
    }
  })
}

export async function cleanupStale() {
  await withDb(async (db) => {
    const weekAgo = addMinutes(new Date(), -7 * 24 * 60)
    const stale = await db.select()
      .from(schedules)
      .where(and(
        eq(schedules.status, "scheduled"),
        lte(schedules.scheduledDate, weekAgo),
      ))

    for (const meeting of stale) {
      await db.update(schedules)
        .set({ status: "cancelled", updatedAt: new Date() })
        .where(eq(schedules.id, meeting.id))
      logger.info({ scheduleId: meeting.id }, "Stale schedule cancelled")
    }
  })
}
