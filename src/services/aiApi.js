const AI_BASE = import.meta.env.VITE_AI_API_URL || "http://localhost:5001/api/v1"

export async function uploadMeeting(file, title = "", meetingType = "general") {
  const form = new FormData()
  form.append("file", file)
  form.append("title", title)
  form.append("meeting_type", meetingType)
  const res = await fetch(`${AI_BASE}/upload`, { method: "POST", body: form })
  const json = await res.json()
  if (!res.ok || !json.success) throw new Error(json.detail || "Upload failed")
  return json.data
}

export async function getMeetingStatus(meetingId, userId = "anonymous") {
  const res = await fetch(`${AI_BASE}/status/${meetingId}?user_id=${userId}`)
  const json = await res.json()
  if (!json.success) throw new Error("Failed to get status")
  return json.data
}

export async function getMeetings(userId = "anonymous", page = 1, limit = 20, search = "") {
  let u = userId
  let pg = page
  let lm = limit
  let sh = search

  if (typeof userId === "object" && userId !== null) {
    u = userId.userId || userId.user_id || "anonymous"
    pg = userId.page || 1
    lm = userId.limit || 20
    sh = userId.search || ""
  }

  const params = new URLSearchParams({ user_id: u, page: pg, limit: lm })
  if (sh) params.set("search", sh)
  const res = await fetch(`${AI_BASE}/meetings?${params}`)
  const json = await res.json()
  if (!json.success) throw new Error("Failed to get meetings")
  return json
}

export async function getMeeting(meetingId, userId = "anonymous") {
  const res = await fetch(`${AI_BASE}/meetings/${meetingId}?user_id=${userId}`)
  const json = await res.json()
  if (!json.success) throw new Error("Meeting not found")
  return json.data
}

export async function getTranscript(meetingId, userId = "anonymous") {
  const res = await fetch(`${AI_BASE}/transcripts/${meetingId}?user_id=${userId}`)
  const json = await res.json()
  if (!json.success) throw new Error("Transcript not found")
  return json.data
}

export async function getSummary(meetingId, userId = "anonymous") {
  const res = await fetch(`${AI_BASE}/summaries/${meetingId}?user_id=${userId}`)
  const json = await res.json()
  if (!json.success) throw new Error("Summary not found")
  return json.data
}

export async function getAnalytics(meetingId, userId = "anonymous") {
  const res = await fetch(`${AI_BASE}/analytics/${meetingId}?user_id=${userId}`)
  const json = await res.json()
  if (!json.success) throw new Error("Analytics not found")
  return json.data
}

export function getDownloadUrl(meetingId, fileType, userId = "anonymous") {
  return `${AI_BASE}/downloads/${meetingId}/${fileType}?user_id=${userId}`
}

export async function sendSummaryEmail(meetingId, userId = "anonymous") {
  const res = await fetch(`${AI_BASE}/downloads/${meetingId}/email?user_id=${userId}`, { method: "POST" })
  const json = await res.json()
  if (!res.ok || !json.success) throw new Error(json.detail || "Failed to send email")
  return json.data
}
