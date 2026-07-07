import { useState, useEffect, useMemo } from "react"
import { createPortal } from "react-dom"
import { useNavigate } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import { Search, CornerDownLeft } from "lucide-react"
import { useUIStore } from "../../store/uiStore"
import { navItems } from "../../constants/navigation"
import { cn } from "../../utils/cn"

export function CommandPalette() {
  const { commandOpen, setCommandOpen } = useUIStore()
  const navigate = useNavigate()
  const [query, setQuery] = useState("")
  const [active, setActive] = useState(0)

  const results = useMemo(() => {
    const q = query.toLowerCase().trim()
    const pages = navItems.map((n) => ({ type: "Page", label: n.label, icon: n.icon, path: n.path }))
    if (!q) return pages.slice(0, 7)
    return pages.filter((r) => r.label.toLowerCase().includes(q)).slice(0, 8)
  }, [query])

  useEffect(() => {
    function onKey(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setCommandOpen(!commandOpen)
      }
      if (e.key === "Escape") setCommandOpen(false)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [commandOpen, setCommandOpen])

  useEffect(() => {
    if (!commandOpen) {
      setQuery("")
      setActive(0)
    }
  }, [commandOpen])

  useEffect(() => setActive(0), [query])

  function handleKeyDown(e) {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setActive((a) => Math.min(a + 1, results.length - 1))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setActive((a) => Math.max(a - 1, 0))
    } else if (e.key === "Enter" && results[active]) {
      select(results[active])
    }
  }

  function select(r) {
    navigate(r.path)
    setCommandOpen(false)
  }

  return createPortal(
    <AnimatePresence>
      {commandOpen && (
        <div className="fixed inset-0 z-[110] flex items-start justify-center p-4 pt-[12vh]">
          <motion.div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCommandOpen(false)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -10 }}
            transition={{ duration: 0.18 }}
            className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-border bg-surface elevated-shadow"
          >
            <div className="flex items-center gap-3 border-b border-border px-4">
              <Search size={18} className="text-text-secondary" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Search pages..."
                className="h-14 flex-1 bg-transparent text-sm text-text-primary outline-none placeholder:text-text-muted"
              />
              <kbd className="rounded border border-border bg-surface-2 px-1.5 py-0.5 text-[10px] text-text-secondary">
                ESC
              </kbd>
            </div>
            <div className="max-h-80 overflow-y-auto p-2">
              {results.length === 0 ? (
                <p className="py-8 text-center text-sm text-text-secondary">No results found.</p>
              ) : (
                results.map((r, i) => (
                  <button
                    key={`${r.type}-${r.label}-${i}`}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => select(r)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors",
                      active === i ? "bg-surface-2" : "hover:bg-surface-2/60",
                    )}
                  >
                    {r.icon ? (
                      <r.icon size={17} className="text-text-secondary" />
                    ) : (
                      <Search size={17} className="text-text-secondary" />
                    )}
                    <span className="flex-1 text-sm text-text-primary">{r.label}</span>
                    <span className="rounded border border-border bg-surface-2 px-1.5 py-0.5 text-[10px] text-text-secondary">
                      {r.type}
                    </span>
                    {active === i && <CornerDownLeft size={14} className="text-text-muted" />}
                  </button>
                ))
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
