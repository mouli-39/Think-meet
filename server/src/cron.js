import { logger } from "./config/logger.js"
import { checkReminders, autoJoinMeetings, cleanupStale } from "./modules/schedule/schedule.jobs.js"

export function startCronJobs(io) {
  logger.info("Starting cron jobs...")

  let reminderCount = 0
  let autoJoinCount = 0
  let staleCount = 0

  const reminderInterval = setInterval(async () => {
    try {
      await checkReminders(io)
      reminderCount = 0
    } catch (err) {
      reminderCount++
      if (reminderCount > 5) {
        logger.warn("Reminder check failed 5+ times — stopping")
        clearInterval(reminderInterval)
      }
    }
  }, 30_000)

  const autoJoinInterval = setInterval(async () => {
    try {
      await autoJoinMeetings(io)
      autoJoinCount = 0
    } catch (err) {
      autoJoinCount++
      if (autoJoinCount > 5) {
        logger.warn("Auto-join check failed 5+ times — stopping")
        clearInterval(autoJoinInterval)
      }
    }
  }, 60_000)

  const staleInterval = setInterval(async () => {
    try {
      await cleanupStale()
      staleCount = 0
    } catch (err) {
      staleCount++
      if (staleCount > 5) {
        logger.warn("Stale cleanup failed 5+ times — stopping")
        clearInterval(staleInterval)
      }
    }
  }, 3600_000)

  logger.info({ jobs: ["reminders (30s)", "auto-join (60s)", "stale-cleanup (1h)"] }, "Cron jobs started")
}
