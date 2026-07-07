import { useCallback, useRef, useState } from "react"
import { MotionPage, PageHeader } from "../../components/ui/PageHeader"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../../components/ui/Card"
import { Button } from "../../components/ui/Button"
import { Badge } from "../../components/ui/Badge"
import { useSocket } from "../../hooks/useSocket"
import {
  CheckCircle2,
  Clock,
  CloudUpload,
  FileAudio,
  FileVideo,
  Loader2,
  Trash2,
  Upload,
  X,
  Mic,
  Code,
  Users,
  GraduationCap,
  Briefcase,
  Gavel,
  MessageSquare,
} from "lucide-react"

const API_BASE = import.meta.env.VITE_AI_API_URL || "http://localhost:5001/api/v1"

const MEETING_TYPES = [
  { value: "general", label: "General", icon: MessageSquare, desc: "Default meeting summary" },
  { value: "technical", label: "Technical", icon: Code, desc: "Architecture & engineering" },
  { value: "standup", label: "Standup", icon: Users, desc: "Daily team updates" },
  { value: "interview", label: "Interview", icon: Mic, desc: "Candidate conversations" },
  { value: "lecture", label: "Lecture", icon: GraduationCap, desc: "Educational content" },
  { value: "sales", label: "Sales", icon: Briefcase, desc: "Sales & discovery calls" },
  { value: "legal", label: "Legal", icon: Gavel, desc: "Legal consultations" },
]

function humanSize(bytes) {
  if (!bytes) return "0 B"
  const u = ["B", "KB", "MB", "GB"]
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${u[i]}`
}

export default function UploadPage() {
  const [files, setFiles] = useState([])
  const [dragOver, setDragOver] = useState(false)
  const [meetingType, setMeetingType] = useState("general")
  const inputRef = useRef(null)

  useSocket()

  const updateFile = useCallback((id, patch) => {
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)))
  }, [])

  const addFiles = useCallback((list) => {
    const incoming = Array.from(list).map((f) => ({
      id: crypto.randomUUID(),
      name: f.name,
      size: f.size,
      type: f.type,
      raw: f,
      progress: 0,
      status: "pending",
      meetingId: null,
    }))
    setFiles((prev) => [...incoming, ...prev])
    incoming.forEach((file) => uploadFile(file))
  }, [meetingType])

  async function uploadFile(file) {
    updateFile(file.id, { status: "uploading", progress: 0 })

    try {
      const form = new FormData()
      form.append("file", file.raw)
      form.append("title", file.name.replace(/\.[^/.]+$/, ""))
      form.append("meeting_type", meetingType)

      const res = await fetch(`${API_BASE}/upload`, { method: "POST", body: form })
      const json = await res.json()

      if (!res.ok || !json.success) {
        throw new Error(json.detail || "Upload failed")
      }

      updateFile(file.id, {
        status: "queued",
        progress: 10,
        meetingId: json.data.meeting_id,
      })

      pollStatus(file.id, json.data.meeting_id)
    } catch (err) {
      updateFile(file.id, { status: "error", error: err.message })
    }
  }

  function pollStatus(fileId, meetingId) {
    const timer = setInterval(async () => {
      try {
        const res = await fetch(`${API_BASE}/status/${meetingId}?user_id=anonymous`)
        if (!res.ok) { clearInterval(timer); return }
        const json = await res.json()
        if (!json.success) { clearInterval(timer); return }

        const data = json.data
        const status = data.processing_status
        const progressMap = {
          uploaded: 5, queued: 10, transcribing: 30,
          speaker_identification: 50, generating_summary: 70,
          generating_report: 85, completed: 100, failed: -1,
        }

        updateFile(fileId, {
          status: status === "completed" ? "done" : status === "failed" ? "error" : status,
          progress: data.progress || progressMap[status] || 10,
        })

        if (status === "completed" || status === "failed") {
          clearInterval(timer)
        }
      } catch {
        clearInterval(timer)
      }
    }, 2000)
  }

  function onDrop(e) {
    e.preventDefault()
    setDragOver(false)
    if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files)
  }

  return (
    <MotionPage>
      <PageHeader
        title="Upload recordings"
        description="Drop audio or video files to transcribe and summarize."
        actions={
          <Button onClick={() => inputRef.current?.click()}>
            <Upload className="h-4 w-4" /> Select files
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardContent className="p-5">
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              onDrop={onDrop}
              onClick={() => inputRef.current?.click()}
              className={`grid cursor-pointer place-items-center rounded-xl border-2 border-dashed p-12 text-center transition ${
                dragOver
                  ? "border-primary bg-primary/5"
                  : "border-border-strong/60 hover:border-primary/60 hover:bg-surface-2/40"
              }`}
            >
              <input
                ref={inputRef}
                type="file"
                multiple
                accept="audio/*,video/*"
                className="hidden"
                onChange={(e) => e.target.files && addFiles(e.target.files)}
              />
              <div className="rounded-full bg-primary/10 p-4">
                <CloudUpload className="h-7 w-7 text-primary" />
              </div>
              <p className="mt-4 text-base font-medium text-text-primary">
                Drag & drop files here, or click to browse
              </p>
              <p className="mt-1 text-sm text-text-muted">
                MP3, WAV, M4A, MP4, MOV up to 2 GB each
              </p>
            </div>

            {files.length > 0 && (
              <div className="mt-6 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-text-primary">
                    {files.length} file{files.length > 1 ? "s" : ""}
                  </p>
                  <div className="flex items-center gap-2">
                    <Badge variant="primary">{MEETING_TYPES.find(t => t.value === meetingType)?.label || "General"}</Badge>
                    <Button variant="ghost" size="sm" onClick={() => setFiles([])}>
                      <Trash2 className="h-4 w-4" /> Clear all
                    </Button>
                  </div>
                </div>
                {files.map((f) => (
                  <FileRow
                    key={f.id}
                    file={f}
                    onRemove={() => setFiles((p) => p.filter((x) => x.id !== f.id))}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Meeting type</CardTitle>
              <CardDescription>Select the type of content to get the best summary.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {MEETING_TYPES.map((t) => (
                <button
                  key={t.value}
                  onClick={() => setMeetingType(t.value)}
                  className={`flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition ${
                    meetingType === t.value
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-surface-2/40 text-text-primary hover:border-border-strong hover:bg-surface-2"
                  }`}
                >
                  <t.icon className="h-4 w-4 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{t.label}</p>
                    <p className="text-xs text-text-muted">{t.desc}</p>
                  </div>
                  {meetingType === t.value && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                  )}
                </button>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Supported formats</CardTitle>
              <CardDescription>Audio & video files accepted.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <BadgeRow icon={FileAudio} label="Audio" value="MP3, WAV, M4A, FLAC, OGG" />
              <BadgeRow icon={FileVideo} label="Video" value="MP4, MOV, AVI, WebM" />
              <div className="pt-2">
                <Badge variant="primary">12 min</Badge>
                <span className="ml-2 text-xs text-text-muted">
                  avg processing time per hour of audio
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </MotionPage>
  )
}

function BadgeRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-border bg-surface-2/40 px-3 py-2.5 text-sm">
      <span className="inline-flex items-center gap-2 text-text-primary">
        <Icon className="h-4 w-4 text-primary" /> {label}
      </span>
      <span className="text-xs text-text-muted">{value}</span>
    </div>
  )
}

function FileRow({ file, onRemove }) {
  const Icon = file.type?.startsWith("video") ? FileVideo : FileAudio
  const statusConfig = {
    pending: { label: "Waiting", icon: Clock, variant: "secondary" },
    uploading: { label: `${file.progress || 0}%`, icon: Loader2, variant: "secondary" },
    queued: { label: "Queued", icon: Clock, variant: "secondary" },
    transcribing: { label: "Transcribing", icon: Loader2, variant: "primary" },
    speaker_identification: { label: "Identifying speakers", icon: Loader2, variant: "primary" },
    generating_summary: { label: "Summarizing", icon: Loader2, variant: "primary" },
    generating_report: { label: "Generating report", icon: Loader2, variant: "primary" },
    done: { label: "Ready", icon: CheckCircle2, variant: "success" },
    error: { label: file.error || "Failed", icon: X, variant: "danger" },
  }

  const cfg = statusConfig[file.status] || statusConfig.pending
  const IconStatus = cfg.icon

  return (
    <div className="rounded-lg border border-border bg-surface-2/40 p-3">
      <div className="flex items-center gap-3">
        <div className="rounded-md bg-surface p-2">
          <Icon className="h-4 w-4 text-primary" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-text-primary">{file.name}</p>
          <p className="text-xs text-text-muted">{humanSize(file.size)}</p>
        </div>
        <Badge variant={cfg.variant}>
          <IconStatus className={`h-3 w-3 ${file.status === "uploading" ? "animate-spin" : ""}`} />
          {cfg.label}
        </Badge>
        <button
          onClick={onRemove}
          className="rounded-md p-1 text-text-muted hover:bg-surface hover:text-text-primary"
          aria-label="Remove"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
