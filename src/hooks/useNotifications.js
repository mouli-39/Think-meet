import { useState, useEffect, useCallback } from "react"
import * as api from "../services/scheduleApi"

export function useNotifications() {
  const [notifications, setNotifications] = useState([])
  const [unread, setUnread] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetch = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.getNotifications()
      setNotifications(res.data.items || [])
      setUnread(res.data.unread || 0)
    } catch (err) {
      setError(err.message)
      setNotifications([])
      setUnread(0)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetch() }, [fetch])

  const markRead = useCallback(async (id) => {
    try {
      await api.markNotificationRead(id)
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
      setUnread((prev) => Math.max(0, prev - 1))
    } catch {
    }
  }, [])

  const markAllRead = useCallback(async () => {
    try {
      await api.markAllNotificationsRead()
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
      setUnread(0)
    } catch {
    }
  }, [])

  return { notifications, unread, loading, error, refetch: fetch, markRead, markAllRead }
}
