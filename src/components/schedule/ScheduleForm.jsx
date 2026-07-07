import { useState } from "react"
import { RotateCcw, Save } from "lucide-react"
import { Button } from "../ui/Button"
import { Input, Textarea, Select, Label } from "../ui/Input"
import { cn } from "../../utils/cn"

const PLATFORMS = [
  { value: "google_meet", label: "Google Meet", icon: "G" },
  { value: "zoom", label: "Zoom", icon: "Z" },
  { value: "teams", label: "Microsoft Teams", icon: "T" },
  { value: "custom", label: "Custom", icon: "•" },
]

const REMINDER_OPTIONS = [
  { value: 5, label: "5 minutes" },
  { value: 10, label: "10 minutes" },
  { value: 15, label: "15 minutes" },
  { value: 30, label: "30 minutes" },
]

function getDefaultDate() {
  const d = new Date()
  return d.toISOString().split("T")[0]
}

function getDefaultTime() {
  const d = new Date()
  const h = String(d.getHours()).padStart(2, "0")
  const m = String(d.getMinutes() + 30).padStart(2, "0")
  return `${h}:${m}`
}

export function ScheduleForm({ onSubmit, onClear, submitting, error, initialData, isEditing }) {
  const [title, setTitle] = useState(initialData?.title || "")
  const [platform, setPlatform] = useState(initialData?.platform || "google_meet")
  const [meetingLink, setMeetingLink] = useState(initialData?.meetingLink || "")
  const [description, setDescription] = useState(initialData?.description || "")
  const [scheduledDate, setScheduledDate] = useState(initialData?.scheduledDate || getDefaultDate())
  const [scheduledTime, setScheduledTime] = useState(initialData?.scheduledTime || getDefaultTime())
  const [duration, setDuration] = useState(initialData?.duration || 30)
  const [timezone, setTimezone] = useState(initialData?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone)
  const [reminder, setReminder] = useState(initialData?.reminder || 5)
  const [emailNotification, setEmailNotification] = useState(initialData?.emailNotification ?? true)
  const [autoRecording, setAutoRecording] = useState(initialData?.autoRecording ?? false)

  function handleClear() {
    setTitle("")
    setPlatform("google_meet")
    setMeetingLink("")
    setDescription("")
    setScheduledDate(getDefaultDate())
    setScheduledTime(getDefaultTime())
    setDuration(30)
    setTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone)
    setReminder(5)
    setEmailNotification(true)
    setAutoRecording(false)
    onClear?.()
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!title.trim()) return
    onSubmit({
      title: title.trim(),
      platform,
      meetingLink: meetingLink.trim() || undefined,
      description: description.trim(),
      scheduledDate,
      scheduledTime,
      duration,
      timezone,
      reminder,
      emailNotification,
      autoRecording,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label>Meeting Title</Label>
        <Input
          placeholder="e.g. Q3 Roadmap Review"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </div>

      <div className="space-y-1.5">
        <Label>Meeting Platform</Label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {PLATFORMS.map((p) => (
            <button
              key={p.value}
              type="button"
              onClick={() => setPlatform(p.value)}
              className={cn(
                "flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition-all",
                platform === p.value
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border-strong bg-secondary-bg text-text-secondary hover:border-primary/40 hover:text-text-primary",
              )}
            >
              <span className="flex h-5 w-5 items-center justify-center rounded text-[11px] font-bold bg-surface-2">
                {p.icon}
              </span>
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Meeting Link</Label>
        <Input
          placeholder="https://meet.google.com/..."
          value={meetingLink}
          onChange={(e) => setMeetingLink(e.target.value)}
          type="url"
        />
      </div>

      <div className="space-y-1.5">
        <Label>Description</Label>
        <Textarea
          placeholder="Agenda, topics, notes..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Date</Label>
          <Input
            type="date"
            value={scheduledDate}
            onChange={(e) => setScheduledDate(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Time</Label>
          <Input
            type="time"
            value={scheduledTime}
            onChange={(e) => setScheduledTime(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Duration (min)</Label>
          <Select value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
            {[15, 30, 45, 60, 90, 120, 180, 240].map((m) => (
              <option key={m} value={m}>{m} min</option>
            ))}
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Timezone</Label>
          <Select value={timezone} onChange={(e) => setTimezone(e.target.value)}>
            {Intl.supportedValuesOf?.("timeZone")?.map((tz) => (
              <option key={tz} value={tz}>{tz}</option>
            )) || <option value="UTC">UTC</option>}
          </Select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Reminder</Label>
        <div className="flex flex-wrap gap-2">
          {REMINDER_OPTIONS.map((r) => (
            <button
              key={r.value}
              type="button"
              onClick={() => setReminder(r.value)}
              className={cn(
                "rounded-lg border px-3 py-1.5 text-xs font-medium transition-all",
                reminder === r.value
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border-strong text-text-secondary hover:border-primary/40",
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3 rounded-lg border border-border bg-surface-2/30 p-3">
        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-sm font-medium text-text-primary">Email Notification</span>
          <button
            type="button"
            onClick={() => setEmailNotification(!emailNotification)}
            className={cn(
              "relative h-5 w-9 rounded-full transition-colors",
              emailNotification ? "bg-primary" : "bg-border-strong",
            )}
          >
            <span
              className={cn(
                "absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white transition-transform shadow-sm",
                emailNotification && "translate-x-4",
              )}
            />
          </button>
        </label>
        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-sm font-medium text-text-primary">Automatic Recording</span>
          <button
            type="button"
            onClick={() => setAutoRecording(!autoRecording)}
            className={cn(
              "relative h-5 w-9 rounded-full transition-colors",
              autoRecording ? "bg-primary" : "bg-border-strong",
            )}
          >
            <span
              className={cn(
                "absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white transition-transform shadow-sm",
                autoRecording && "translate-x-4",
              )}
            />
          </button>
        </label>
      </div>

      {error && (
        <p className="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>
      )}

      <div className="flex items-center gap-2 pt-1">
        <Button type="submit" size="md" className="flex-1 gap-2" disabled={submitting}>
          <Save className="h-4 w-4" />
          {submitting ? "Saving..." : isEditing ? "Update Schedule" : "Save Schedule"}
        </Button>
        <Button type="button" variant="ghost" size="md" onClick={handleClear} className="gap-2">
          <RotateCcw className="h-4 w-4" />
          Clear
        </Button>
      </div>
    </form>
  )
}
