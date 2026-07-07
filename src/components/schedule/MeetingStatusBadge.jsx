import { cn } from "../../utils/cn"

const STATUS_CONFIG = {
  scheduled: {
    label: "Scheduled",
    className: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    icon: "○",
  },
  joining: {
    label: "Joining",
    className: "bg-indigo-500/10 text-indigo-500 border-indigo-500/20",
    icon: "◷",
  },
  recording: {
    label: "Recording",
    className: "bg-red-500/10 text-red-500 border-red-500/20 animate-pulse",
    icon: "●",
  },
  processing: {
    label: "Processing",
    className: "bg-amber-500/10 text-amber-500 border-amber-500/20",
    icon: "◎",
  },
  generating_summary: {
    label: "Generating Summary",
    className: "bg-purple-500/10 text-purple-500 border-purple-500/20",
    icon: "✦",
  },
  sending_email: {
    label: "Sending Email",
    className: "bg-cyan-500/10 text-cyan-500 border-cyan-500/20",
    icon: "✉",
  },
  completed: {
    label: "Completed",
    className: "bg-success/10 text-success border-success/20",
    icon: "✓",
  },
  failed: {
    label: "Failed",
    className: "bg-danger/10 text-danger border-danger/20",
    icon: "✕",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-surface-2 text-text-secondary border-border",
    icon: "–",
  },
}

const STATUS_ORDER = [
  "scheduled", "joining", "recording", "processing",
  "generating_summary", "sending_email", "completed", "failed", "cancelled",
]

export function MeetingStatusBadge({ status, className, showIcon = true, size = "sm" }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.scheduled
  const sizeClasses = size === "lg" ? "px-3 py-1 text-sm" : "px-2.5 py-0.5 text-xs"

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap",
        sizeClasses,
        config.className,
        className,
      )}
    >
      {showIcon && <span className="text-[10px] leading-none">{config.icon}</span>}
      {config.label}
    </span>
  )
}

export function StatusTimeline({ currentStatus }) {
  const currentIdx = STATUS_ORDER.indexOf(currentStatus)

  return (
    <div className="flex items-center gap-1.5">
      {STATUS_ORDER.slice(0, 7).map((s, i) => {
        const isPast = i < currentIdx
        const isCurrent = i === currentIdx
        const isFuture = i > currentIdx
        const config = STATUS_CONFIG[s]

        return (
          <div key={s} className="flex items-center gap-1.5">
            <div
              className={cn(
                "h-2 w-2 rounded-full transition-colors",
                isPast && "bg-success",
                isCurrent && "bg-primary animate-pulse",
                isFuture && "bg-border-strong",
              )}
              title={config.label}
            />
            {i < STATUS_ORDER.length - 1 && (
              <div
                className={cn(
                  "h-px w-3 transition-colors",
                  isPast ? "bg-success" : "bg-border-strong",
                )}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
