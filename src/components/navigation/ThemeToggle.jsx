import { motion } from "framer-motion"
import { Moon, Sun } from "lucide-react"
import { useThemeStore } from "../../store/themeStore"
import { cn } from "../../utils/cn"

export function ThemeToggle({ className }) {
  const { theme, toggleTheme } = useThemeStore()
  const isDark = theme === "dark"
  return (
    <button
      onClick={toggleTheme}
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      className={cn(
        "relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-strong bg-surface text-text-secondary transition-colors hover:text-text-primary hover:bg-surface-2",
        className,
      )}
    >
      <motion.span
        key={theme}
        initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
        animate={{ rotate: 0, opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="flex items-center justify-center"
      >
        {isDark ? <Moon size={18} /> : <Sun size={18} />}
      </motion.span>
    </button>
  )
}

export function ThemeSwitch() {
  const { theme, setTheme } = useThemeStore()
  return (
    <div className="inline-flex rounded-xl border border-border-strong bg-surface-2 p-1">
      {[
        { key: "light", label: "Light", icon: Sun },
        { key: "dark", label: "Dark", icon: Moon },
      ].map(({ key, label, icon: Icon }) => (
        <button
          key={key}
          onClick={() => setTheme(key)}
          className={cn(
            "relative flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors",
            theme === key ? "text-text-primary" : "text-text-secondary hover:text-text-primary",
          )}
        >
          {theme === key && (
            <motion.span
              layoutId="theme-switch-active"
              className="absolute inset-0 rounded-lg bg-surface border border-border card-shadow"
              transition={{ type: "spring", duration: 0.4, bounce: 0.15 }}
            />
          )}
          <Icon size={16} className="relative z-10" />
          <span className="relative z-10">{label}</span>
        </button>
      ))}
    </div>
  )
}
