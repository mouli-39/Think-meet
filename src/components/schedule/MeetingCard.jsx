import { useState, useEffect, useCallback } from "react"
import { motion } from "framer-motion"
import { Clock, Calendar, Eye, Pencil, Trash2, Copy, Video, ExternalLink } from "lucide-react"
import { Button } from "../ui/Button"
import { Card, CardContent } from "../ui/Card"
import { MeetingStatusBadge, StatusTimeline } from "./MeetingStatusBadge"
import { cn } from "../../utils/cn"

const PLATFORM_META = {
  google_meet: { label: "Google Meet", color: "bg-green-500/10 text-green-500", logo: "Gm" },
  zoom: { label: "Zoom", color: "bg-blue-500/10 text-blue-500", logo: "Zm" },
  teams: { label: "Teams", color: "bg-purple-500/10 text-purple-500", logo: "Tm" },
  custom: { label: "Custom", color: "bg-surface-2 text-text-secondary", logo: "•" },
}

function CountdownTimer({ targetDate }) {
  const calcRemaining = useCallback(() => {
    const diff = new Date(targetDate).getTime() - Date.now()
    if (diff <= 0) return { expired: true, text: "Starting now" }
    const d = Math.floor(diff / 86_400_000)
    const h = Math.floor((diff % 86_400_000) / 3_600_000)
    const m = Math.floor((diff % 3_600_000) / 60_000)
    const s = Math.floor((diff % 60_000) / 1000)
    if (d > 0) return { expired: false, text: `${d}d ${h}h ${m}m` }
    if (h > 0) return { expired: false, text: `${h}h ${m}m ${s}s` }
    return { expired: false, text: `${m}m ${s}s` }
  }, [targetDate])

  const [remaining, setRemaining] = useState(calcRemaining)

  useEffect(() => {
    const interval = setInterval(() => setRemaining(calcRemaining()), 1000)
    return () => clearInterval(interval)
  }, [calcRemaining])

  return (
    <span
      className={cn(
        "tabular-nums font-mono text-sm font-medium",
        remaining.expired ? "text-danger" : "text-text-primary",
      )}
    >
      {remaining.text}
    </span>
  )
}

function formatDateTime(dateStr) {
  const d = new Date(dateStr)
  return d.toLocaleDateString("en-US", {
    weekday: "short", month: "short", day: "numeric",
    hour: "numeric", minute: "2-digit",
  })
}

function formatDuration(min) {
  if (min < 60) return `${min}m`
  const h = Math.floor(min / 60)
  const m = min % 60
  return m ? `${h}h ${m}m` : `${h}h`
}

export function MeetingCard({ meeting, onView, onEdit, onDelete, onDuplicate, index = 0 }) {
  const meta = PLATFORM_META[meeting.platform] || PLATFORM_META.custom
  const isUpcoming = meeting.status === "scheduled" || meeting.status === "joining"

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
    >
      <Card className="group relative overflow-hidden transition-all hover:border-primary/40 hover:shadow-md">
        <CardContent className="p-0">
          <div className="p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0 flex-1">
                <div
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-xs font-bold",
                    meta.color,
                  )}
                >
                  {meta.logo}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-base font-semibold text-text-primary">
                    {meeting.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-text-secondary">{meta.label}</p>
                </div>
              </div>
              <MeetingStatusBadge status={meeting.status} />
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-text-secondary">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                {formatDateTime(meeting.scheduledDate)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                {formatDuration(meeting.duration)}
              </span>
              {isUpcoming && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                  <CountdownTimer targetDate={meeting.scheduledDate} />
                </span>
              )}
            </div>

            {isUpcoming && (
              <div className="mt-3">
                <StatusTimeline currentStatus={meeting.status} />
              </div>
            )}

            {meeting.meetingLink && (
              <a
                href={meeting.meetingLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                <ExternalLink className="h-3 w-3" />
                Join meeting
              </a>
            )}
          </div>

          <div className="flex items-center gap-1 border-t border-border px-4 py-2.5">
            <Button variant="ghost" size="sm" onClick={() => onView?.(meeting)} className="gap-1.5">
              <Eye className="h-3.5 w-3.5" /> View
            </Button>
            <Button variant="ghost" size="sm" onClick={() => onEdit?.(meeting)} className="gap-1.5">
              <Pencil className="h-3.5 w-3.5" /> Edit
            </Button>
            <Button variant="ghost" size="sm" onClick={() => onDelete?.(meeting)} className="gap-1.5 text-danger hover:text-danger">
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </Button>
            <Button variant="ghost" size="sm" onClick={() => onDuplicate?.(meeting)} className="gap-1.5 ml-auto">
              <Copy className="h-3.5 w-3.5" /> Duplicate
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

export function MeetingCardSkeleton() {
  return (
    <Card>
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 shrink-0 rounded-lg bg-surface-2 animate-pulse" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-48 rounded bg-surface-2 animate-pulse" />
            <div className="h-3 w-24 rounded bg-surface-2 animate-pulse" />
          </div>
          <div className="h-5 w-20 rounded-full bg-surface-2 animate-pulse" />
        </div>
        <div className="mt-3 flex gap-4">
          <div className="h-3 w-32 rounded bg-surface-2 animate-pulse" />
          <div className="h-3 w-16 rounded bg-surface-2 animate-pulse" />
          <div className="h-3 w-24 rounded bg-surface-2 animate-pulse" />
        </div>
        <div className="mt-4 flex gap-2 border-t border-border pt-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-8 w-16 rounded-lg bg-surface-2 animate-pulse" />
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
