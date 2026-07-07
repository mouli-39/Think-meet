import { getDb } from "../../config/db.js"
import { schedules, users, meetings, notifications } from "../../../db/schema/index.js"
import { eq, and } from "drizzle-orm"
import { AppError } from "../../middleware/errorHandler.js"
import { logger } from "../../config/logger.js"
import { launchBot, stopBot, getBotStatus as getBotStatusService } from "../../services/meeting-bot.js"

export async function startMeeting(scheduleId) {
  const db = await getDb()
  if (!db) throw new AppError("Database not available", 503)

  const [schedule] = await db.select()
    .from(schedules)
    .where(eq(schedules.id, scheduleId))
    .limit(1)

  if (!schedule) throw new AppError("Schedule not found", 404)
  if (schedule.status !== "scheduled") {
    throw new AppError(`Cannot start meeting with status: ${schedule.status}`, 400)
  }

  await db.update(schedules)
    .set({ status: "joining", updatedAt: new Date() })
    .where(eq(schedules.id, scheduleId))

  launchBot({
    scheduleId,
    meetingLink: schedule.meetingLink,
    platform: schedule.platform,
    duration: schedule.duration,
  }).then(result => {
    logger.info({ scheduleId, meetingId: result.meetingId }, "Playwright bot joined meeting")
    db.update(schedules)
      .set({ status: "recording", updatedAt: new Date() })
      .where(eq(schedules.id, scheduleId))
      .catch(err => logger.error({ scheduleId, err: err.message }, "Failed to update status to recording"))
  }).catch(err => {
    logger.error({ scheduleId, err: err.message }, "Playwright bot failed to join meeting")
    db.update(schedules)
      .set({ status: "failed", updatedAt: new Date() })
      .where(eq(schedules.id, scheduleId))
      .catch(err2 => logger.error({ scheduleId, err: err2.message }, "Failed to update status to failed"))
  })

  logger.info({ scheduleId, platform: schedule.platform }, "Meeting start initiated — Playwright join dispatched")

  return { scheduleId, status: "joining" }
}

export async function finishMeeting(scheduleId) {
  const result = await stopBot(scheduleId)
  if (!result.stopped) {
    throw new AppError("No active meeting bot found for this schedule", 404)
  }

  const db = await getDb()
  if (db) {
    await db.update(schedules)
      .set({ status: "completed", updatedAt: new Date() })
      .where(eq(schedules.id, scheduleId))
  }

  return result
}

export function getBotStatus(scheduleId) {
  return getBotStatusService(scheduleId)
}

export async function createNotification({ userId, type, title, body, meetingId }) {
  const db = await getDb()
  if (!db) throw new AppError("Database not available", 503)

  const [notification] = await db.insert(notifications).values({
    userId: userId || null,
    type: type || "info",
    title,
    body: body || "",
    meetingId: meetingId || null,
    read: false,
  }).returning()

  return notification
}

export async function getMeetingData(scheduleId) {
  const db = await getDb()
  if (!db) throw new AppError("Database not available", 503)

  const [schedule] = await db.select()
    .from(schedules)
    .where(eq(schedules.id, scheduleId))
    .limit(1)

  if (!schedule) throw new AppError("Schedule not found", 404)

  const [user] = await db.select()
    .from(users)
    .where(eq(users.id, schedule.userId))
    .limit(1)

  const [meeting] = await db.select()
    .from(meetings)
    .where(eq(meetings.scheduleId, scheduleId))
    .limit(1)

  return {
    schedule,
    user: user ? { id: user.id, name: user.name, email: user.email } : null,
    meeting: meeting || null,
  }
}
