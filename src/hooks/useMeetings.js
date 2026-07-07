import { useState, useEffect, useCallback } from "react"
import * as api from "../services/aiApi"

export function useMeetings(initialParams = {}) {
  const [meetings, setMeetings] = useState([])
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 20, totalPages: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [params, setParams] = useState(initialParams)

  const fetch = useCallback(async (p) => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.getMeetings(p || params)
      setMeetings(res.data || [])
      const total = res.pagination?.total ?? res.total ?? 0
      const pg = res.pagination?.page ?? res.page ?? 1
      const lm = res.pagination?.limit ?? res.limit ?? 20
      const totalPages = res.pagination?.totalPages ?? Math.ceil(total / lm)
      setPagination({ total, page: pg, limit: lm, totalPages })
    } catch (err) {
      setError(err.message)
      setMeetings([])
    } finally {
      setLoading(false)
    }
  }, [params])

  useEffect(() => { fetch() }, [fetch])

  const refetch = useCallback((newParams) => {
    if (newParams) setParams(newParams)
    else fetch()
  }, [fetch])

  return { meetings, pagination, loading, error, refetch }
}
