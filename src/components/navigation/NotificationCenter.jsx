import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Bell, FileText, CheckSquare, Clock, MessageSquare, Mail, Check } from "lucide-react"
import { useNotifications } from "../../hooks/useNotifications"
import { cn } from "../../utils/cn"

const iconMap = {
  summary: FileText,
  action: CheckSquare,
  reminder: Clock,
  comment: MessageSquare,
  digest: Mail,
}

export function NotificationCenter() {
  const [open, setOpen] = useState(false)
  const { notifications, unread, markRead, markAllRead } = useNotifications()
  const ref = useRef(null)

  useEffect(() => {
    function onClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener("mousedown", onClick)
    return () => document.removeEventListener("mousedown", onClick)
  }, [])

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Notifications"
        className="relative rounded-lg border border-border-strong bg-surface p-2 text-text-secondary transition-colors hover:bg-surface-2 hover:text-text-primary"
      >
        <Bell size={17} />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white">
            {unread}
          </span>
        )}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-xl border border-border bg-surface elevated-shadow"
          >
            <div className="flex items-center justify-between border-b border-border p-3.5">
              <p className="text-sm font-semibold text-text-primary">Notifications</p>
              {unread > 0 && (
                <button
                  onClick={markAllRead}
                  className="flex items-center gap-1 text-xs font-medium text-primary hover:opacity-80"
                >
                  <Check size={13} /> Mark all read
                </button>
              )}
            </div>
            <div className="max-h-96 overflow-y-auto">
              {notifications.length === 0 && (
                <p className="py-8 text-center text-sm text-text-muted">No notifications yet.</p>
              )}
              {notifications.map((n) => {
                const Icon = iconMap[n.type] || Bell
                return (
                  <div
                    key={n.id}
                    onClick={() => !n.read && markRead(n.id)}
                    className={cn(
                      "flex gap-3 border-b border-border/60 p-3.5 transition-colors hover:bg-surface-2 cursor-pointer",
                      !n.read && "bg-primary/[0.04]",
                    )}
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-primary">
                      <Icon size={16} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-text-primary">{n.title}</p>
                      <p className="text-xs text-text-secondary line-clamp-2">{n.body}</p>
                      <p className="mt-1 text-[11px] text-text-muted">
                        {n.createdAt ? new Date(n.createdAt).toLocaleDateString() : ""}
                      </p>
                    </div>
                    {!n.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />}
                  </div>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
