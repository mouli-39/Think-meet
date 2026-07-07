import { getDb } from "../../config/db.js"
import { schedules } from "../../../db/schema/index.js"
import { eq, and, desc, like, count } from "drizzle-orm"
import { AppError } from "../../middleware/errorHandler.js"
import { combineDateAndTime, getCountdownMs } from "../../utils/date.js"

const VALID_TRANSITIONS = {
  scheduled: ["joining", "cancelled"],
  joining: ["recording", "failed", "cancelled"],
  recording: ["processing", "failed"],
  processing: ["generating_summary", "failed"],
  generating_summary: ["sending_email", "failed"],
  sending_email: ["completed", "failed"],
  completed: [],
  failed: [],
  cancelled: [],
}

export function isValidTransition(from, to) {
  return VALID_TRANSITIONS[from]?.includes(to) ?? false
}

function requireDb(db) {
  if (!db) throw new AppError("Database not available", 503)
  return db
}

export async function createSchedule(userId, data) {
  const db = requireDb(await getDb())
  const scheduledAt = combineDateAndTime(data.scheduledDate, data.scheduledTime, data.timezone)
  const [meeting] = await db.insert(schedules).values({
    userId,
    title: data.title,
    description: data.description || "",
    platform: data.platform,
    meetingLink: data.meetingLink || null,
    scheduledDate: scheduledAt,
    timezone: data.timezone,
    duration: data.duration,
    reminder: data.reminder,
    emailNotification: data.emailNotification ?? true,
    autoRecording: data.autoRecording ?? false,
    status: "scheduled",
  }).returning()
  return meeting
}

export async function getSchedules(userId, { page, limit, status, search }) {
  const db = requireDb(await getDb())
  const conditions = [eq(schedules.userId, userId)]
  if (status) conditions.push(eq(schedules.status, status))
  if (search) conditions.push(like(schedules.title, `%${search}%`))

  const where = and(...conditions)
  const [totalResult] = await db.select({ count: count() }).from(schedules).where(where)
  const total = Number(totalResult.count)
  const offset = (page - 1) * limit

  const items = await db.select()
    .from(schedules)
    .where(where)
    .orderBy(desc(schedules.scheduledDate))
    .limit(limit)
    .offset(offset)

  const enriched = items.map((s) => ({
    ...s,
    countdownMs: getCountdownMs(s.scheduledDate),
  }))

  return { data: enriched, total, page, limit }
}

export async function getScheduleById(userId, scheduleId) {
  const db = requireDb(await getDb())
  const [meeting] = await db.select()
    .from(schedules)
    .where(and(eq(schedules.id, scheduleId), eq(schedules.userId, userId)))
    .limit(1)
  if (!meeting) throw new AppError("Schedule not found", 404)
  return { ...meeting, countdownMs: getCountdownMs(meeting.scheduledDate) }
}

export async function updateSchedule(userId, scheduleId, data) {
  const db = requireDb(await getDb())
  await getScheduleById(userId, scheduleId)

  if (data.scheduledDate && data.scheduledTime) {
    data.scheduledDate = combineDateAndTime(data.scheduledDate, data.scheduledTime, data.timezone || "UTC")
  } else if (data.scheduledDate) {
    const existing = await getScheduleById(userId, scheduleId)
    const time = existing.scheduledTime || "00:00"
    data.scheduledDate = combineDateAndTime(data.scheduledDate, time, data.timezone || "UTC")
  }

  delete data.scheduledTime

  const [updated] = await db.update(schedules)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(schedules.id, scheduleId), eq(schedules.userId, userId)))
    .returning()

  return updated
}

export async function deleteSchedule(userId, scheduleId) {
  const db = requireDb(await getDb())
  await getScheduleById(userId, scheduleId)
  await db.delete(schedules)
    .where(and(eq(schedules.id, scheduleId), eq(schedules.userId, userId)))
}

export async function duplicateSchedule(userId, scheduleId) {
  const db = requireDb(await getDb())
  const original = await getScheduleById(userId, scheduleId)
  const { id, createdAt, updatedAt, status, meetingProviderId, recordingUrl, summaryId, countdownMs, ...rest } = original
  const [duplicate] = await db.insert(schedules).values({
    ...rest,
    userId,
    title: `${original.title} (Copy)`,
    status: "scheduled",
  }).returning()
  return duplicate
}

export async function updateStatus(userId, scheduleId, newStatus) {
  const db = requireDb(await getDb())
  const meeting = await getScheduleById(userId, scheduleId)
  if (!isValidTransition(meeting.status, newStatus)) {
    throw new AppError(
      `Invalid status transition: ${meeting.status} → ${newStatus}`,
      400,
    )
  }
  const [updated] = await db.update(schedules)
    .set({ status: newStatus, updatedAt: new Date() })
    .where(and(eq(schedules.id, scheduleId), eq(schedules.userId, userId)))
    .returning()
  return updated
}
