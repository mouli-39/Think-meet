import { useEffect, useRef, useState, useCallback } from "react"
import { MotionPage, PageHeader } from "../../components/ui/PageHeader"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../../components/ui/Card"
import { Button } from "../../components/ui/Button"
import {
  Circle,
  Copy,
  Mic,
  MicOff,
  Pause,
  Play,
  Square,
  Sparkles,
  Users,
  AlertCircle,
} from "lucide-react"
import { getSocket, useSocket } from "../../hooks/useSocket"
import { useAuthStore } from "../../store/authStore"

const AI_BASE = import.meta.env.VITE_AI_API_URL || "http://localhost:5001/api/v1"

let meetingCounter = 0
function generateMeetingId() {
  meetingCounter++
  return `live-${Date.now()}-${meetingCounter}`
}

function fmt(s) {
  const m = Math.floor(s / 60).toString().padStart(2, "0")
  const sec = (s % 60).toString().padStart(2, "0")
  return `${m}:${sec}`
}

export default function LiveMeetingPage() {
  const [recording, setRecording] = useState(false)
  const [paused, setPaused] = useState(false)
  const [muted, setMuted] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [lines, setLines] = useState([])
  const [error, setError] = useState(null)
  const [meetingId, setMeetingId] = useState(null)
  const [processing, setProcessing] = useState(false)
  const [processedMeetingId, setProcessedMeetingId] = useState(null)
  const [processingStatus, setProcessingStatus] = useState("queued")
  const [summaryStatus, setSummaryStatus] = useState(null)
  const endRef = useRef(null)
  const mediaRecorderRef = useRef(null)
  const streamRef = useRef(null)
  const user = useAuthStore((s) => s.user)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)

  useSocket()

  const addLine = useCallback((speaker, text) => {
    const t = new Date().toLocaleTimeString()
    setLines((prev) => [...prev, { speaker, text, t }])
  }, [])

  useEffect(() => {
    if (!recording || paused) return
    const t = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(t)
  }, [recording, paused])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [lines.length])

  useEffect(() => {
    const socket = getSocket()
    if (!socket) return

    const handler = (data) => {
      const speakerName = user?.name || "Speaker"
      data.segments?.forEach((seg) => {
        if (seg.text) addLine(speakerName, seg.text)
      })
      if (!data.segments?.length && data.text) {
        addLine(speakerName, data.text)
      }
    }

    socket.on("live:transcription", handler)
    return () => socket.off("live:transcription", handler)
  }, [addLine, user])

  // Poll processing status after recording is submitted
  useEffect(() => {
    if (!processedMeetingId) return
    const timer = setInterval(async () => {
      try {
        const res = await fetch(`${AI_BASE}/status/${processedMeetingId}?user_id=${user?.id || "anonymous"}`)
        if (!res.ok) return
        const json = await res.json()
        if (!json.success) return
        const { processing_status, summary_status } = json.data
        setProcessingStatus(processing_status)
        if (summary_status) setSummaryStatus(summary_status)
        if (processing_status === "completed" || processing_status === "failed") {
          clearInterval(timer)
          setProcessing(false)
        }
      } catch {
        clearInterval(timer)
        setProcessing(false)
      }
    }, 2000)
    return () => clearInterval(timer)
  }, [processedMeetingId, user])

  async function startRecording() {
    try {
      if (!isAuthenticated) {
        setError("You must be logged in to use live transcription.")
        return
      }

      const hasToken = !!(user?.accessToken)
      console.log("LiveMeeting: isAuthenticated=%s hasToken=%s", isAuthenticated, hasToken)

      let socket = getSocket()

      // Wait for socket to connect (auto-reconnect handles backend restarts)
      if (!socket || !socket.connected) {
        if (socket && !socket.connected) {
          socket.connect()
        }
        for (let i = 0; i < 30; i++) {
          await new Promise((r) => setTimeout(r, 300))
          socket = getSocket()
          if (socket?.connected) break
        }
      }

      if (!socket) {
        setError("Socket not initialized. Try refreshing the page.")
        return
      }

      if (!socket.connected) {
        setError("Server is restarting. Please wait a moment and try again.")
        return
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream

      const mid = generateMeetingId()
      setMeetingId(mid)

      socket.emit("live:start", mid)

      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm")
          ? "audio/webm"
          : MediaRecorder.isTypeSupported("audio/ogg;codecs=opus")
            ? "audio/ogg;codecs=opus"
            : "audio/webm"
      const recorder = new MediaRecorder(stream, { mimeType })
      mediaRecorderRef.current = recorder

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          e.data.arrayBuffer().then((buf) => {
            const s = getSocket()
            s?.emit("live:audio-chunk", { meetingId: mid, audio: buf })
          })
        }
      }

      recorder.start(2000)
      setRecording(true)
      setPaused(false)
      setSeconds(0)
      setLines([])
      setError(null)
    } catch (err) {
      console.error("Failed to start recording:", err)
      setError("Failed to access microphone. Please check permissions.")
    }
  }

  function stopRecording() {
    const recorder = mediaRecorderRef.current
    if (recorder && recorder.state !== "inactive") recorder.stop()
    mediaRecorderRef.current = null

    const stream = streamRef.current
    if (stream) stream.getTracks().forEach((t) => t.stop())
    streamRef.current = null

    const socket = getSocket()
    if (socket?.connected && meetingId) {
      socket.emit("live:stop", meetingId, user?.id || "anonymous")
    }

    setRecording(false)
    setPaused(false)
    setProcessing(true)
    setProcessingStatus("queued")
    setError(null)
  }

  // Listen for the assembled recording result
  useEffect(() => {
    const socket = getSocket()
    if (!socket) return
    const handler = (data) => {
      if (data.success && data.meeting_id) {
        setProcessedMeetingId(data.meeting_id)
      } else {
        setError(data.error || "Failed to process recording")
        setProcessing(false)
      }
    }
    socket.on("live:processed", handler)
    return () => socket.off("live:processed", handler)
  }, [])

  function togglePause() {
    const recorder = mediaRecorderRef.current
    if (!recorder) return

    if (recorder.state === "recording") {
      recorder.stop()
      setPaused(true)
    } else {
      const stream = streamRef.current
      if (stream) {
        const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
          ? "audio/webm;codecs=opus"
          : MediaRecorder.isTypeSupported("audio/webm")
            ? "audio/webm"
            : MediaRecorder.isTypeSupported("audio/ogg;codecs=opus")
              ? "audio/ogg;codecs=opus"
              : ""
        const r = new MediaRecorder(stream, mimeType ? { mimeType } : undefined)
        mediaRecorderRef.current = r
        r.ondataavailable = recorder.ondataavailable
        r.start(2000)
        setPaused(false)
      }
    }
  }

  return (
    <MotionPage>
      <PageHeader
        title="Live meeting"
        description="Real-time transcription with speaker detection and AI highlights."
        actions={
          <>
            <Button variant="ghost" onClick={() => setMuted((m) => !m)} disabled={!recording}>
              {muted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              {muted ? "Unmute" : "Mute"}
            </Button>
            {!recording ? (
              <Button onClick={startRecording}>
                <Circle className="h-3 w-3 fill-current" /> Start recording
              </Button>
            ) : (
              <>
                <Button variant="secondary" onClick={togglePause}>
                  {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                  {paused ? "Resume" : "Pause"}
                </Button>
                <Button variant="danger" onClick={stopRecording}>
                  <Square className="h-4 w-4" /> Stop
                </Button>
              </>
            )}
          </>
        }
      />

      {error && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
          <button className="ml-auto text-danger/70 hover:text-danger" onClick={() => setError(null)}>×</button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle className="inline-flex items-center gap-2">
                Live transcript
                {recording && !paused && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-danger">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-danger" /> REC
                  </span>
                )}
              </CardTitle>
              <CardDescription>Auto-saved · {fmt(seconds)}</CardDescription>
            </div>
            <Button variant="ghost" size="sm">
              <Copy className="h-4 w-4" /> Copy
            </Button>
          </CardHeader>
          <CardContent>
            <div className="max-h-[480px] space-y-3 overflow-y-auto pr-2">
              {lines.length === 0 && (
                <p className="py-12 text-center text-sm text-text-muted">
                  Press &quot;Start recording&quot; to begin transcription.
                </p>
              )}
              {lines.map((l, i) => (
                <div key={i} className="rounded-lg border border-border bg-surface-2/40 p-3">
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-sm font-semibold text-text-primary">{l.speaker}</span>
                    <span className="text-xs text-text-muted">{l.t}</span>
                  </div>
                  <p className="text-sm text-text-secondary">{l.text}</p>
                </div>
              ))}
              <div ref={endRef} />
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="inline-flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" /> Participants
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-text-muted">Connect a microphone to detect participants.</p>
            </CardContent>
          </Card>

          {processing ? (
            <Card className="relative overflow-hidden">
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand-purple via-purple-400 to-brand-purple bg-[length:200%_100%] animate-gradient" />
              <CardHeader>
                <CardTitle className="inline-flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-brand-purple animate-pulse" /> Processing
                  <span className="inline-flex">
                    <span className="animate-bounce [animation-delay:0ms]">.</span>
                    <span className="animate-bounce [animation-delay:200ms]">.</span>
                    <span className="animate-bounce [animation-delay:400ms]">.</span>
                  </span>
                </CardTitle>
                <CardDescription>Generating transcript and summary...</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <div className="relative flex h-6 w-6 items-center justify-center">
                    <div className="absolute h-full w-full animate-ping rounded-full bg-brand-purple/30" />
                    <div className="absolute h-4 w-4 animate-spin rounded-full border-2 border-brand-purple border-t-transparent" />
                  </div>
                  <span className="text-sm capitalize text-text-secondary">{processingStatus}</span>
                </div>
                {processedMeetingId && processingStatus === "completed" && (
                  <p className="mt-3 text-sm text-success">
                    Recording processed successfully. View it in the History page.
                  </p>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="inline-flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-brand-purple" /> AI highlights
                </CardTitle>
                <CardDescription>
                  {processedMeetingId && summaryStatus === "completed"
                    ? "Summary is complete."
                    : processedMeetingId && summaryStatus
                      ? `Summary: ${summaryStatus.replace("_", " ")}`
                      : "Generated as the meeting progresses."}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {processedMeetingId && summaryStatus === "completed" ? (
                  <p className="text-sm text-success">AI summary and insights are ready.</p>
                ) : processedMeetingId && summaryStatus ? (
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-brand-purple" />
                    <span className="text-sm capitalize text-text-secondary">{summaryStatus.replace("_", " ")}</span>
                  </div>
                ) : (
                  <p className="text-sm text-text-muted">Highlights will appear during recording.</p>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </MotionPage>
  )
}
