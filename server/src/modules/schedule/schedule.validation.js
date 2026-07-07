import { z } from "zod"

const platforms = ["google_meet", "zoom", "teams", "custom"]
const statuses = [
  "scheduled", "joining", "recording", "processing",
  "generating_summary", "sending_email", "completed", "failed", "cancelled",
]

export const createScheduleSchema = z.object({
  title: z.string().min(1, "Title is required").max(255),
  description: z.string().max(2000).optional().default(""),
  platform: z.enum(platforms).default("custom"),
  meetingLink: z.string().url("Invalid meeting link").optional().or(z.literal("")),
  scheduledDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
  scheduledTime: z.string().regex(/^\d{2}:\d{2}$/, "Time must be HH:MM"),
  timezone: z.string().default("UTC"),
  duration: z.number().int().min(5).max(480).default(30),
  reminder: z.number().int().default(5),
  emailNotification: z.boolean().default(true),
  autoRecording: z.boolean().default(false),
})

export const updateScheduleSchema = createScheduleSchema.partial()

export const statusUpdateSchema = z.object({
  status: z.enum(statuses),
})

export const scheduleQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(statuses).optional(),
  search: z.string().optional(),
})
