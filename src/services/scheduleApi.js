import { useAuthStore } from "../store/authStore"

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api/v1"

function getToken() {
  try {
    const raw = localStorage.getItem("thinkmeet-auth")
    if (!raw) return null
    const user = JSON.parse(raw)
    return user?.accessToken
  } catch {
    return null
  }
}

function clearAuth() {
  useAuthStore.getState().logout()
}

async function request(path, options = {}) {
  const token = getToken()
  const headers = { "Content-Type": "application/json", ...options.headers }
  if (token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers })
  const json = await res.json()

  if (!res.ok) {
    if (res.status === 401) clearAuth()
    const err = new Error(json.message || "Request failed")
    err.status = res.status
    err.details = json.details
    throw err
  }

  return json
}

export async function getSchedules(params = {}) {
  const query = new URLSearchParams()
  if (params.page) query.set("page", params.page)
  if (params.limit) query.set("limit", params.limit)
  if (params.status) query.set("status", params.status)
  if (params.search) query.set("search", params.search)
  const qs = query.toString()
  return request(`/schedules${qs ? `?${qs}` : ""}`)
}

export async function getSchedule(id) {
  return request(`/schedules/${id}`)
}

export async function createSchedule(data) {
  return request("/schedules", { method: "POST", body: JSON.stringify(data) })
}

export async function updateSchedule(id, data) {
  return request(`/schedules/${id}`, { method: "PUT", body: JSON.stringify(data) })
}

export async function deleteSchedule(id) {
  return request(`/schedules/${id}`, { method: "DELETE" })
}

export async function duplicateSchedule(id) {
  return request(`/schedules/${id}/duplicate`, { method: "POST" })
}

export async function updateScheduleStatus(id, status) {
  return request(`/schedules/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) })
}

export async function login(email, password) {
  return request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) })
}

export async function register(name, email, password) {
  return request("/auth/register", { method: "POST", body: JSON.stringify({ name, email, password }) })
}

export async function getProfile() {
  return request("/me")
}

export async function updateProfile(data) {
  return request("/me", { method: "PUT", body: JSON.stringify(data) })
}

export async function getMeetings(params = {}) {
  const query = new URLSearchParams()
  if (params.page) query.set("page", params.page)
  if (params.limit) query.set("limit", params.limit)
  if (params.search) query.set("search", params.search)
  const qs = query.toString()
  return request(`/meetings${qs ? `?${qs}` : ""}`)
}

export async function getMeeting(id) {
  return request(`/meetings/${id}`)
}

export async function getNotifications() {
  return request("/notifications")
}

export async function markNotificationRead(id) {
  return request(`/notifications/${id}/read`, { method: "PATCH" })
}

export async function markAllNotificationsRead() {
  return request("/notifications/read-all", { method: "PATCH" })
}

export async function getDashboardStats() {
  return request("/dashboard/stats")
}
