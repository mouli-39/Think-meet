import { pgEnum } from "drizzle-orm/pg-core"

export const meetingStatusEnum = pgEnum("meeting_status", [
  "scheduled",
  "joining",
  "recording",
  "processing",
  "generating_summary",
  "sending_email",
  "completed",
  "failed",
  "cancelled",
])

export const platformEnum = pgEnum("meeting_platform", [
  "google_meet",
  "zoom",
  "teams",
  "custom",
])
