import { useState, useEffect, useCallback } from "react"
import * as api from "../services/scheduleApi"
import { useAuthStore } from "../store/authStore"

export function useProfile() {
  const storeUser = useAuthStore((s) => s.user)
  const updateUser = useAuthStore((s) => s.updateUser)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetch = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.getProfile()
      setProfile(res.data)
      updateUser(res.data)
    } catch (err) {
      setError(err.message)
      setProfile(storeUser)
    } finally {
      setLoading(false)
    }
  }, [storeUser, updateUser])

  useEffect(() => { fetch() }, [fetch])

  const save = useCallback(async (data) => {
    setError(null)
    try {
      const res = await api.updateProfile(data)
      setProfile(res.data)
      updateUser(res.data)
      return true
    } catch (err) {
      setError(err.message)
      return false
    }
  }, [updateUser])

  return { profile: profile || storeUser, loading, error, refetch: fetch, save }
}
