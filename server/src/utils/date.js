import { format, formatDistanceToNow, parseISO, addMinutes, isBefore, differenceInMilliseconds } from "date-fns"

export function formatDate(date) {
  return format(new Date(date), "yyyy-MM-dd")
}

export function formatTime(date) {
  return format(new Date(date), "hh:mm a")
}

export function formatDateTime(date) {
  return format(new Date(date), "MMM d, yyyy hh:mm a")
}

export function timeAgo(date) {
  return formatDistanceToNow(new Date(date), { addSuffix: true })
}

export function combineDateAndTime(dateStr, timeStr, timezone = "UTC") {
  const [hours, minutes] = timeStr.split(":").map(Number)
  const date = new Date(dateStr)
  date.setUTCHours(hours, minutes, 0, 0)
  return date
}

export function getCountdownMs(scheduledAt) {
  const diff = differenceInMilliseconds(new Date(scheduledAt), new Date())
  return Math.max(0, diff)
}

export function isMeetingUpcoming(scheduledAt) {
  return isBefore(new Date(), new Date(scheduledAt))
}

export function addDurationMinutes(date, minutes) {
  return addMinutes(new Date(date), minutes)
}
