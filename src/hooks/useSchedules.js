import { useState, useEffect, useCallback } from "react"
import * as scheduleApi from "../services/scheduleApi"

export function useSchedules(initialParams = {}) {
  const [schedules, setSchedules] = useState([])
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 20, totalPages: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [params, setParams] = useState(initialParams)

  const fetch = useCallback(async (p) => {
    setLoading(true)
    setError(null)
    try {
      const res = await scheduleApi.getSchedules(p || params)
      setSchedules(res.data || [])
      setPagination(res.pagination || { total: 0, page: 1, limit: 20, totalPages: 0 })
    } catch (err) {
      setError(err.message)
      setSchedules([])
    } finally {
      setLoading(false)
    }
  }, [params])

  useEffect(() => { fetch() }, [fetch])

  const refetch = useCallback((newParams) => {
    if (newParams) setParams(newParams)
    else fetch()
  }, [fetch])

  return { schedules, pagination, loading, error, refetch }
}

export function useScheduleForm(onSuccess) {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  const create = useCallback(async (data) => {
    setSubmitting(true)
    setError(null)
    try {
      await scheduleApi.createSchedule(data)
      onSuccess?.()
      return true
    } catch (err) {
      setError(err.message)
      return false
    } finally {
      setSubmitting(false)
    }
  }, [onSuccess])

  const update = useCallback(async (id, data) => {
    setSubmitting(true)
    setError(null)
    try {
      await scheduleApi.updateSchedule(id, data)
      onSuccess?.()
      return true
    } catch (err) {
      setError(err.message)
      return false
    } finally {
      setSubmitting(false)
    }
  }, [onSuccess])

  return { create, update, submitting, error }
}
