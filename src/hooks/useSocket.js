import { useEffect, useRef, useCallback } from "react"
import { io } from "socket.io-client"
import { useAuthStore } from "../store/authStore"

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:4000"

let socket = null

export function getSocket() {
  return socket
}

export function useSocket(handlers = {}) {
  const user = useAuthStore((s) => s.user)
  const handlersRef = useRef(handlers)
  handlersRef.current = handlers

  const connect = useCallback(() => {
    const token = user?.accessToken
    if (!token) return

    if (socket?.connected) {
      if (socket.auth?.token !== token) {
        socket.disconnect()
        socket = null
      } else {
        return
      }
    }

    socket = io(SOCKET_URL, {
      auth: { token },
      transports: ["websocket", "polling"],
    })

    socket.on("connect", () => {
      // socket connected
    })

    socket.on("schedule:status-update", (data) => {
      handlersRef.current.onStatusUpdate?.(data)
    })

    socket.on("schedule:reminder", (data) => {
      handlersRef.current.onReminder?.(data)
    })

    socket.on("schedule:countdown", (data) => {
      handlersRef.current.onCountdown?.(data)
    })

    socket.on("disconnect", () => {
      // socket disconnected
    })

    socket.on("connect_error", (err) => {
      console.warn("Socket connection error:", err.message)
    })
  }, [user])

  const joinScheduleRoom = useCallback((scheduleId) => {
    if (socket?.connected) {
      socket.emit("schedule:join-room", scheduleId)
    }
  }, [])

  const leaveScheduleRoom = useCallback((scheduleId) => {
    if (socket?.connected) {
      socket.emit("schedule:leave-room", scheduleId)
    }
  }, [])

  useEffect(() => {
    connect()
    return () => {
      // do NOT disconnect globally on unmount — other components may use the socket
    }
  }, [connect])

  return { joinScheduleRoom, leaveScheduleRoom, socket }
}
