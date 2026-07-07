import { useState, useRef, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import { Search, Menu, ChevronDown, User, Settings, LogOut, Command } from "lucide-react"
import { useUIStore } from "../../store/uiStore"
import { useAuthStore } from "../../store/authStore"
import { ThemeToggle } from "./ThemeToggle"
import { NotificationCenter } from "./NotificationCenter"
import { Avatar } from "../ui/Avatar"
import { cn } from "../../utils/cn"

function ProfileDropdown() {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()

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
        className="flex items-center gap-2 rounded-lg p-1 pr-2 hover:bg-surface-2 transition-colors"
      >
        <Avatar name={user?.name} size="sm" color="linear-gradient(135deg,#8b5cf6,#06b6d4)" />
        <ChevronDown size={15} className="hidden text-text-secondary sm:block" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-xl border border-border bg-surface elevated-shadow"
          >
            <div className="border-b border-border p-3">
              <p className="text-sm font-semibold text-text-primary">{user?.name}</p>
              <p className="truncate text-xs text-text-secondary">{user?.email}</p>
            </div>
            <div className="p-1.5">
              {[
                { label: "Profile", icon: User, action: () => navigate("/settings") },
                { label: "Settings", icon: Settings, action: () => navigate("/settings") },
              ].map((item) => (
                <button
                  key={item.label}
                  onClick={() => {
                    item.action()
                    setOpen(false)
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-text-secondary hover:bg-surface-2 hover:text-text-primary transition-colors"
                >
                  <item.icon size={16} />
                  {item.label}
                </button>
              ))}
            </div>
            <div className="border-t border-border p-1.5">
              <button
                onClick={() => {
                  logout()
                  navigate("/login")
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-danger hover:bg-danger/10 transition-colors"
              >
                <LogOut size={16} />
                Log out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function TopNavbar() {
  const { setMobileSidebar, setCommandOpen } = useUIStore()

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      <button
        onClick={() => setMobileSidebar(true)}
        aria-label="Open menu"
        className="rounded-lg p-2 text-text-secondary hover:bg-surface-2 hover:text-text-primary lg:hidden"
      >
        <Menu size={20} />
      </button>

      <button
        onClick={() => setCommandOpen(true)}
        className="flex h-9 flex-1 items-center gap-2.5 rounded-lg border border-border-strong bg-surface px-3 text-sm text-text-muted transition-colors hover:border-primary/40 sm:max-w-md"
      >
        <Search size={16} />
        <span className="flex-1 text-left">Search meetings, summaries...</span>
        <kbd className="hidden items-center gap-0.5 rounded border border-border bg-surface-2 px-1.5 py-0.5 text-[10px] font-medium text-text-secondary sm:inline-flex">
          <Command size={10} />K
        </kbd>
      </button>

      <div className="flex items-center gap-2">
        <ThemeToggle />
        <NotificationCenter />
        <div className="mx-1 hidden h-6 w-px bg-border sm:block" />
        <ProfileDropdown />
      </div>
    </header>
  )
}
